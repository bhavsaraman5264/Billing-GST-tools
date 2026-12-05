import { describe, expect, it } from "vitest";
import {
  buildReport,
  deviceOf,
  LOGS_MAX,
  screenOf,
  similarTools,
  validateFeedback,
  type FeedbackContext,
  type FeedbackInput,
} from "../src/lib/feedback";

const bug: FeedbackInput = {
  type: "bug",
  toolName: "",
  message: "  The total is wrong when discount is 100%.  ",
  toolId: "gst-calculator",
  botcheck: "",
};
const request: FeedbackInput = {
  ...bug,
  type: "tool",
  toolName: "TDS calculator",
  toolId: "",
  message: "",
};
const ctx: FeedbackContext = {
  toolName: "GST Calculator",
  page: "https://example.in/gst-calculator",
  locale: "en",
  userAgent: "Mozilla/5.0",
  source: "web",
  version: "web",
};

describe("validateFeedback", () => {
  it("bug needs a message; tool request needs only a name", () => {
    expect(validateFeedback(bug)).toEqual([]);
    expect(validateFeedback({ ...bug, message: "  hi  " })).toEqual(["messageShort"]);
    expect(validateFeedback(request)).toEqual([]);
    expect(validateFeedback({ ...request, toolName: " a " })).toEqual(["toolName"]);
  });

  it("rejects long messages", () => {
    expect(validateFeedback({ ...bug, message: "x".repeat(3001) })).toEqual(["messageLong"]);
  });
});

describe("buildReport", () => {
  it("bug: first line names the tool, message trimmed, only the fixed keys", () => {
    const r = buildReport(bug, ctx);
    expect(Object.keys(r)).toEqual(["k", "s", "v", "b"]);
    expect(r).toMatchObject({ k: "bug", s: "web", v: "web" });
    expect(r.b.split("\n").slice(0, 3)).toEqual([
      "Billing Tools problem: GST Calculator",
      "",
      "Message: The total is wrong when discount is 100%.",
    ]);
    expect(r.b).toContain("\nWebsite · English\n");
    expect(r.b).toContain("\nScreen: /gst-calculator\n");
    expect(r.b).not.toContain("Recent warnings");
  });

  it("tool request: first line uses the typed name, empty message allowed, no logs", () => {
    const r = buildReport(request, { ...ctx, toolName: "", logs: "error x" });
    expect(r.b.split("\n")[0]).toBe("Billing Tools new tool request: TDS calculator");
    expect(r.b).toContain("\nNo message from the user.\n");
    expect(r.b).not.toContain("error x");
  });

  it("bug from the app: version cleaned, logs attached and cut", () => {
    const r = buildReport(bug, {
      ...ctx,
      source: "app",
      version: "1.0 (3)",
      logs: "e".repeat(5000),
    });
    expect(r).toMatchObject({ s: "app", v: "1.03" });
    expect(r.b).toContain("\nVersion 1.03 · English\n");
    const details = r.b.split("Recent warnings and errors in the app:\n")[1]!;
    expect(details.length).toBe(LOGS_MAX);
  });

  it("app bug mail: phone, screen and time in English, not the raw user agent or file URL", () => {
    const ua =
      "Mozilla/5.0 (Linux; Android 16; 24095PCADI Build/BP2A.250605.031.A3; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/157.0.0.0 Mobile Safari/537.36";
    const r = buildReport(
      { ...bug, toolId: "" },
      {
        ...ctx,
        toolName: "",
        source: "app",
        version: "1.0",
        locale: "hi",
        userAgent: ua,
        page: "https://localhost/hi/gst-invoice.html",
      },
      Date.parse("2026-12-05T13:10:00Z"),
    );
    expect(r.b.split("\n")[0]).toBe("Billing Tools problem: the app in general");
    expect(r.b).toContain(
      "\nVersion 1.0 · Hindi\n24095PCADI · Android 16\nScreen: /hi/gst-invoice\nSent 5 Dec 2026, 6:40 pm IST",
    );
    expect(r.b).not.toContain("Mozilla");
  });
});

describe("deviceOf / screenOf", () => {
  it("reads Android version and model; hides Chrome's reduced 'K' model", () => {
    expect(deviceOf("Mozilla/5.0 (Linux; Android 14; SM-A146B) AppleWebKit")).toBe(
      "SM-A146B · Android 14",
    );
    expect(deviceOf("Mozilla/5.0 (Linux; Android 10; K) AppleWebKit")).toBe("Android 10");
    expect(deviceOf("Mozilla/5.0 (Linux; Android 15; wv) AppleWebKit")).toBe("Android 15");
    expect(deviceOf("")).toBe("—");
  });

  it("keeps only the path, without .html or index", () => {
    expect(screenOf("https://localhost/index.html")).toBe("/");
    expect(screenOf("https://localhost/hi/quotation.html?x=1")).toBe("/hi/quotation");
    expect(screenOf("not a url")).toBe("not a url");
    expect(screenOf("")).toBe("—");
  });
});

describe("similarTools", () => {
  const tools = [
    { id: "gst-calculator", name: "GST Calculator", haystack: "gst calculator 18% add remove gst" },
    { id: "salary-slip", name: "Salary Slip", haystack: "salary slip payslip vetan" },
  ];
  it("finds existing tools by meaningful words only", () => {
    expect(similarTools("payslip maker", tools).map((t) => t.id)).toEqual(["salary-slip"]);
    expect(similarTools("calculator", tools)).toEqual([]); // generic word ignored
    expect(similarTools("ab", tools)).toEqual([]);
  });
});
