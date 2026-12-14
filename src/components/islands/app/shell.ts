/**
 * Phone app only. AppLayout starts this once per app start; screens then change without page
 * loads, so these listeners serve every screen:
 *   - the theme stays applied when a screen changes (each screen's HTML starts as "light"),
 *     and the status bar icons follow it
 *   - the main screen's swipe tabs (./pager.ts)
 *   - Android back button: close an open sheet; on the main screen go to Home, and from Home
 *     send the app to the background (it stays open, so it comes back at once); elsewhere go
 *     back a screen
 *   - the app bar's back arrow goes back in history when there is an earlier screen
 *   - "?" opens the help sheet; a tap on the dimmed area closes it
 *   - More tab: the language links remember the choice, the dark mode switch, the app version
 *   - once per start, a few seconds in: the anonymous daily usage count (ui/usage-ping.ts)
 */
import { App } from "@capacitor/app";
import { SystemBars, SystemBarsStyle } from "@capacitor/core";
import { navigate } from "astro:transitions/client";
import { activePager, startPager } from "./pager";

const root = document.documentElement;

function savedTheme(): "light" | "dark" {
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // storage blocked: follow the phone
  }
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Android WebView before 140 is laid out below the status bar (Capacitor pads it, see
 * capacitor.config.json), so the bar shows the phone's own background, not the app bar.
 */
const chromium = Number(/Chrome\/(\d+)/.exec(navigator.userAgent)?.[1] ?? 0);
const drawsBehindBars = !/Android/.test(navigator.userAgent) || chromium >= 140;

function showTheme(): void {
  const dark = root.dataset.theme === "dark";
  // Icons that stand out on whatever is behind the status bar.
  const style = !drawsBehindBars
    ? SystemBarsStyle.Default
    : dark
      ? SystemBarsStyle.Dark
      : SystemBarsStyle.Light;
  SystemBars.setStyle({ style }).catch(() => {});
  for (const el of document.querySelectorAll("[data-theme-toggle]"))
    el.setAttribute("aria-checked", String(dark));
}

/** Screen number Astro's router keeps in history.state: 0 is the first screen of this start. */
function depth(): number {
  return (history.state as { index?: number } | null)?.index ?? 0;
}

function onBack(): void {
  const sheet = document.querySelector<HTMLDialogElement>("dialog[open]");
  const pager = activePager();
  if (sheet) sheet.close();
  else if (pager && pager.index > 0) pager.go(0);
  else if (pager) void App.minimizeApp().catch(() => {});
  else if (depth() > 0) history.back();
  else void navigate(root.lang.startsWith("hi") ? "/hi.html" : "/", { history: "replace" });
}

let version = "";

function showVersion(): void {
  if (version)
    for (const el of document.querySelectorAll("[data-app-version]")) el.textContent = version;
}

function onClick(e: MouseEvent): void {
  const target = e.target as Element;
  if (target.closest("[data-app-back]") && depth() > 0) {
    e.preventDefault();
    history.back();
  } else if (target.closest("[data-open-help]")) {
    document.querySelector<HTMLDialogElement>("dialog#help")?.showModal();
  } else if (target instanceof HTMLDialogElement) {
    target.close(); // the dimmed area around a sheet
  } else if (target.closest("[data-theme-toggle]")) {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // the theme still changes for this visit
    }
    showTheme();
  } else {
    const lang = target.closest<HTMLElement>("[data-lang]")?.dataset.lang;
    if (lang) {
      try {
        localStorage.setItem("lang", lang); // read by AppLayout when the app starts
      } catch {
        // the app then starts in the phone's language
      }
    }
  }
}

/** A tool screen opened: one point for Home's "Your bills" / "Your tools" (src/lib/usage.ts). */
function countToolOpen(): void {
  const id = document.querySelector<HTMLElement>("[data-tool-id]")?.dataset.toolId;
  if (id) void import("../../../lib/storage").then((s) => s.recordUse(id, "open"));
}

export function startAppShell(): void {
  // Before the new screen is painted, so it never flashes light in dark mode.
  document.addEventListener("astro:after-swap", () => {
    root.dataset.theme = savedTheme();
  });
  // After every screen change, and once at start.
  document.addEventListener("astro:page-load", () => {
    startPager();
    showTheme();
    showVersion();
    countToolOpen();
  });
  document.addEventListener("click", onClick);
  void App.addListener("backButton", onBack);
  App.getInfo()
    .then((info) => {
      version = info.version;
      showVersion();
      sendUsageCount(info.version);
    })
    .catch(() => {});
}

/** The anonymous daily usage count (src/lib/usage-report.ts), a few seconds after start. */
function sendUsageCount(appVersion: string): void {
  setTimeout(() => {
    void import("../ui/usage-ping")
      .then((m) => m.sendUsageOnce("app", appVersion, root.lang.startsWith("hi") ? "hi" : "en"))
      .catch(() => {});
  }, 4000);
}
