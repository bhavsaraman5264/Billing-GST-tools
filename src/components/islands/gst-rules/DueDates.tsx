import { useState } from "preact/hooks";
import { todayIso } from "../../../lib/basics";
import { dueDateCalendar, toIcs, type FilingScheme } from "../../../lib/gst/compliance";
import { daysBetween } from "../../../lib/gst/dates";
import { SELECTABLE_STATES } from "../../../lib/gst/states";
import type { CalcProps } from "../calc/layout";
import { Field, Select } from "../document/fields";
import { Icon } from "../Icon";
import * as I from "../../icons";

/** GST due-date calendar with .ics download. Labels come from data/pages/compliance.ts. */
export default function DueDates({ ui, locale }: CalcProps) {
  const today = todayIso();
  const ty = Number(today.slice(0, 4));
  const currentFy = Number(today.slice(5, 7)) >= 4 ? ty : ty - 1;
  const [fy, setFy] = useState(currentFy);
  const [scheme, setScheme] = useState<FilingScheme>("monthly");
  const [state, setState] = useState("27");
  const events = dueDateCalendar(fy, scheme, state);
  const nextIdx = events.findIndex((e) => e.date >= today);

  function download() {
    const ics = toIcs(events, (e) => `${e.form} due (${e.period})`);
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `gst-due-dates-${fy}-${scheme}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  return (
    <div class="space-y-5">
      <div class="card grid gap-3 p-4 sm:grid-cols-3 sm:p-6">
        <Field label={ui.fy!}>
          {(id) => (
            <Select
              id={id}
              value={fy}
              onValue={(v) => setFy(v)}
              options={[currentFy - 1, currentFy, currentFy + 1].map((y) => ({
                value: y,
                label: `${y}-${String((y + 1) % 100).padStart(2, "0")}`,
              }))}
            />
          )}
        </Field>
        <Field label={ui.scheme!}>
          {(id) => (
            <Select
              id={id}
              value={scheme}
              onValue={(v) => setScheme(v)}
              options={(["monthly", "qrmp", "composition"] as const).map((s) => ({
                value: s,
                label: ui[s]!,
              }))}
            />
          )}
        </Field>
        <Field label={ui.state!}>
          {(id) => (
            <Select
              id={id}
              value={state}
              onValue={(v) => setState(v)}
              options={SELECTABLE_STATES.map((s) => ({
                value: s.code as string,
                label: s[locale],
              }))}
            />
          )}
        </Field>
        <button type="button" class="btn-primary sm:col-span-3 sm:w-fit" onClick={download}>
          <Icon d={I.calendar} class="size-4" />
          {ui.add}
        </button>
      </div>
      <ol class="card divide-line divide-y overflow-hidden">
        {events.map((e, i) => {
          const past = e.date < today;
          const next = i === nextIdx;
          return (
            <li
              key={`${e.form}-${e.period}`}
              class={`flex items-center gap-3 px-4 py-3 ${next ? "bg-accent-soft" : ""} ${past ? "opacity-55" : ""}`}
            >
              <span class="bg-surface-2 w-14 shrink-0 rounded-lg py-1 text-center">
                <span class="block text-lg leading-none font-bold">{Number(e.date.slice(8))}</span>
                <span class="text-muted text-[11px] uppercase">
                  {new Date(`${e.date}T00:00`).toLocaleDateString(
                    locale === "hi" ? "hi-IN" : "en-IN",
                    { month: "short" },
                  )}
                </span>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block font-semibold">{e.form}</span>
                <span class="text-muted text-sm">
                  {ui.for} {e.period}
                </span>
              </span>
              {next && <span class="chip bg-accent text-on-accent">{ui.upcoming}</span>}
              {past && <span class="chip">{ui.past}</span>}
              {!past && !next && (
                <span class="text-muted text-xs tabular-nums">
                  {daysBetween(today, e.date)} {ui.days}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
