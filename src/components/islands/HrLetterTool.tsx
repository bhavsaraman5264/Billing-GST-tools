/** One island for all HR letters: form on the left, live letter preview and download on the right. */
import { useComputed, useSignal } from "@preact/signals";
import { useEffect, useRef } from "preact/hooks";
import { newId, todayIso } from "../../lib/basics";
import { userMessage } from "../../lib/errors";
import {
  calcPay,
  hrLetterIssues,
  letterContent,
  formatLetterDate,
  type HrLetterKind,
  type LetterBlock,
} from "../../lib/hr-letters";
import { formatBp, formatInr } from "../../lib/money";
import type { PayLine } from "../../lib/payroll";
import { loadHrLetter, saveHrLetter, type HrLetterDraft } from "../../lib/storage";
import type { Locale } from "../../lib/words";
import { fileToDataUrl } from "./document/image";
import {
  Field,
  MoneyInput,
  NumberInput,
  Section,
  TextArea,
  TextInput,
  Toggle,
} from "./document/fields";
import { downloadBlob, loadFonts } from "./document/pdf-actions";
import { DownloadButton } from "./DownloadButton";
import { Icon } from "./Icon";
import * as I from "../icons";
import type { SaveUi } from "./ui/save-keys";
import { SaveFailedBanner, SaveStatus } from "./ui/SaveStatus";
import { tidySoon, useAutosave } from "./ui/use-autosave";

interface Props {
  ui: Record<string, string>;
  locale: Locale;
  kind: HrLetterKind;
  saveUi: SaveUi;
  /** The "Your data" page (backup, restore, free up space). */
  dataHref: string;
}

function initialDraft(ui: Props["ui"]): HrLetterDraft {
  return {
    company: { name: "", address: "" },
    signatory: { name: "", title: "" },
    refNo: "",
    letterDate: todayIso(),
    employee: { name: "", code: "", address: "", designation: "", department: "" },
    location: "",
    joiningDate: "",
    lastWorkingDay: "",
    resignationDate: "",
    offerValidUntil: "",
    probationMonths: 6,
    noticeDays: 30,
    workingHours: "",
    earnings: [
      { id: newId(), label: ui.defBasic!, amount: 2_500_000, wage: true },
      { id: newId(), label: ui.defHra!, amount: 1_000_000 },
      { id: newId(), label: ui.defSpecial!, amount: 1_000_000 },
    ],
    deductions: [
      { id: newId(), label: ui.defPf!, amount: 180_000 },
      { id: newId(), label: ui.defPt!, amount: 20_000 },
    ],
    goodConduct: true,
    duesCleared: true,
    purpose: "",
    extra: "",
  };
}

const wholeNumber = (max: number) => (t: string) =>
  /^\d{1,3}$/.test(t.trim()) && Number(t) <= max ? Number(t) : null;

function PreviewBlock({ block }: { block: LetterBlock }) {
  if (block.type === "p") return <p>{block.text}</p>;
  if (block.type === "numbered") {
    return (
      <ol class="list-decimal space-y-1 pl-5">
        {block.items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ol>
    );
  }
  return (
    <table class="w-full">
      <tbody>
        {block.rows.map((row, i) => (
          <tr key={i} class={`border-b border-black/10 ${row.total ? "font-semibold" : ""}`}>
            <td class="py-1 pr-2">{row.label || "—"}</td>
            <td class="py-1 text-right tabular-nums">{formatInr(row.monthly)}</td>
            {block.annual && (
              <td class="py-1 pl-2 text-right tabular-nums">{formatInr(row.annual ?? 0)}</td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function HrLetterTool({ ui, locale, kind, saveUi, dataHref }: Props) {
  const data = useSignal<HrLetterDraft>(initialDraft(ui));
  const loaded = useSignal(false);
  // The letter as loaded from the device: not saved again until the user changes something.
  const loadedValue = useRef<HrLetterDraft | null>(null);
  const saveState = useAutosave(
    data,
    saveHrLetter,
    (v) => !loaded.value || v === loadedValue.current,
  );
  useEffect(() => {
    const saved = loadHrLetter();
    // Always set: hydration keeps the build-time value in date inputs until the next render.
    data.value = saved
      ? { ...saved, letterDate: saved.letterDate || todayIso() }
      : { ...data.value, letterDate: todayIso() };
    loadedValue.current = data.value;
    loaded.value = true;
    tidySoon();
  }, []);

  const set = (p: Partial<HrLetterDraft>) => (data.value = { ...data.value, ...p });
  const d = data.value;
  const setEmployee = (p: Partial<HrLetterDraft["employee"]>) =>
    set({ employee: { ...d.employee, ...p } });
  const issues = useComputed(() => hrLetterIssues(kind, data.value));
  const content = useComputed(() => letterContent(kind, data.value, locale));
  const pay = useComputed(() => calcPay(data.value.earnings, data.value.deductions));

  const hiring = kind === "offer" || kind === "appointment";
  const leaving = kind === "experience" || kind === "relieving";
  const certificate = kind === "salary_certificate";
  const hasError = (code: (typeof issues.value.errors)[number]) =>
    issues.value.errors.includes(code);

  async function download() {
    const [{ renderHrLetter }, fonts] = await Promise.all([
      import("../../lib/pdf/hr-letters"),
      loadFonts(),
    ]);
    const bytes = await renderHrLetter(kind, data.value, locale, fonts, {
      logo: data.value.logo,
      signature: data.value.signature,
    });
    const who = (d.employee.name || "employee").replace(/[^\w]+/g, "-");
    downloadBlob(
      new Blob([bytes as BlobPart], { type: "application/pdf" }),
      `${kind.replace("_", "-")}-${who}.pdf`,
    );
  }

  const image = (key: "logo" | "signature", label: string, width: number) => (
    <div class="flex flex-wrap items-center gap-3">
      <label class="btn-secondary w-fit cursor-pointer">
        <Icon d={I.image} class="size-4" />
        {label}
        <input
          type="file"
          accept="image/png,image/jpeg"
          class="sr-only"
          onChange={async (e) => {
            const f = e.currentTarget.files?.[0];
            if (f) set({ [key]: await fileToDataUrl(f, width) });
          }}
        />
      </label>
      {d[key] && <img src={d[key]} alt="" class="bg-paper h-10 rounded object-contain p-1" />}
    </div>
  );

  const payLines = (key: "earnings" | "deductions") => (
    <div class="space-y-2">
      {d[key].map((l: PayLine, i: number) => (
        <div key={l.id} class="flex gap-2">
          <TextInput
            aria-label={ui.label}
            value={l.label}
            class="min-w-0 flex-1"
            onValue={(v) =>
              set({ [key]: d[key].map((x, j) => (j === i ? { ...x, label: v } : x)) })
            }
          />
          <MoneyInput
            aria-label={ui.amount}
            value={l.amount}
            class="w-28 text-right sm:w-32"
            onValue={(v) =>
              set({ [key]: d[key].map((x, j) => (j === i ? { ...x, amount: v } : x)) })
            }
          />
          <button
            type="button"
            class="btn-ghost size-11 shrink-0 px-0"
            aria-label={ui.remove}
            onClick={() => set({ [key]: d[key].filter((_, j) => j !== i) })}
          >
            <Icon d={I.trash} class="size-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        class="btn-secondary w-full border-dashed"
        onClick={() => set({ [key]: [...d[key], { id: newId(), label: "", amount: 0 }] })}
      >
        <Icon d={I.plus} class="size-4" />
        {ui.addLine}
      </button>
    </div>
  );

  const c = content.value;
  return (
    <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
      <div class="min-w-0 space-y-4">
        <Section title={ui.company!} icon={<Icon d={I.home} class="text-accent-text size-5" />}>
          <div class="grid gap-3 sm:grid-cols-2">
            <Field label={ui.companyName!} class="sm:col-span-2">
              {(id) => (
                <TextInput
                  id={id}
                  value={d.company.name}
                  onValue={(v) => set({ company: { ...d.company, name: v } })}
                />
              )}
            </Field>
            <Field label={ui.companyAddress!} class="sm:col-span-2">
              {(id) => (
                <TextArea
                  id={id}
                  value={d.company.address}
                  onValue={(v) => set({ company: { ...d.company, address: v } })}
                />
              )}
            </Field>
            <Field label={ui.refNo!}>
              {(id) => <TextInput id={id} value={d.refNo} onValue={(v) => set({ refNo: v })} />}
            </Field>
            <Field label={ui.letterDate!}>
              {(id) => (
                <TextInput
                  id={id}
                  type="date"
                  value={d.letterDate}
                  onValue={(v) => set({ letterDate: v })}
                />
              )}
            </Field>
            {image("logo", ui.logo!, 360)}
          </div>
        </Section>

        <Section title={ui.employee!} icon={<Icon d={I.idCard} class="text-accent-text size-5" />}>
          <div class="grid gap-3 sm:grid-cols-2">
            <Field label={ui.empName!}>
              {(id) => (
                <TextInput
                  id={id}
                  value={d.employee.name}
                  onValue={(v) => setEmployee({ name: v })}
                />
              )}
            </Field>
            <Field label={ui.empCode!}>
              {(id) => (
                <TextInput
                  id={id}
                  value={d.employee.code}
                  onValue={(v) => setEmployee({ code: v })}
                />
              )}
            </Field>
            <Field label={ui.designation!}>
              {(id) => (
                <TextInput
                  id={id}
                  value={d.employee.designation}
                  onValue={(v) => setEmployee({ designation: v })}
                />
              )}
            </Field>
            <Field label={ui.department!}>
              {(id) => (
                <TextInput
                  id={id}
                  value={d.employee.department}
                  onValue={(v) => setEmployee({ department: v })}
                />
              )}
            </Field>
            {(hiring || kind === "relieving") && (
              <Field label={ui.empAddress!} class="sm:col-span-2">
                {(id) => (
                  <TextArea
                    id={id}
                    value={d.employee.address}
                    onValue={(v) => setEmployee({ address: v })}
                  />
                )}
              </Field>
            )}
          </div>
        </Section>

        <Section title={ui.job!} icon={<Icon d={I.calendar} class="text-accent-text size-5" />}>
          <div class="grid gap-3 sm:grid-cols-2">
            <Field label={ui.joiningDate!}>
              {(id) => (
                <TextInput
                  id={id}
                  type="date"
                  value={d.joiningDate}
                  onValue={(v) => set({ joiningDate: v })}
                />
              )}
            </Field>
            {leaving && (
              <Field
                label={ui.lastWorkingDay!}
                error={hasError("lastBeforeJoining") ? ui.err_lastBeforeJoining : undefined}
              >
                {(id, db) => (
                  <TextInput
                    id={id}
                    type="date"
                    aria-describedby={db}
                    value={d.lastWorkingDay}
                    invalid={hasError("lastBeforeJoining")}
                    onValue={(v) => set({ lastWorkingDay: v })}
                  />
                )}
              </Field>
            )}
            {kind === "relieving" && (
              <Field label={ui.resignationDate!}>
                {(id) => (
                  <TextInput
                    id={id}
                    type="date"
                    value={d.resignationDate}
                    onValue={(v) => set({ resignationDate: v })}
                  />
                )}
              </Field>
            )}
            {kind === "offer" && (
              <Field label={ui.offerValidUntil!}>
                {(id) => (
                  <TextInput
                    id={id}
                    type="date"
                    value={d.offerValidUntil}
                    onValue={(v) => set({ offerValidUntil: v })}
                  />
                )}
              </Field>
            )}
            {hiring && (
              <>
                <Field label={ui.location!}>
                  {(id) => (
                    <TextInput id={id} value={d.location} onValue={(v) => set({ location: v })} />
                  )}
                </Field>
                <Field label={ui.probationMonths!}>
                  {(id) => (
                    <NumberInput
                      id={id}
                      value={d.probationMonths}
                      format={(v) => String(v)}
                      parse={wholeNumber(36)}
                      onValue={(v) => set({ probationMonths: v })}
                    />
                  )}
                </Field>
                <Field label={ui.noticeDays!}>
                  {(id) => (
                    <NumberInput
                      id={id}
                      value={d.noticeDays}
                      format={(v) => String(v)}
                      parse={wholeNumber(365)}
                      onValue={(v) => set({ noticeDays: v })}
                    />
                  )}
                </Field>
              </>
            )}
            {kind === "appointment" && (
              <Field label={ui.workingHours!} class="sm:col-span-2">
                {(id) => (
                  <TextInput
                    id={id}
                    value={d.workingHours}
                    placeholder={ui.workingHoursHint}
                    onValue={(v) => set({ workingHours: v })}
                  />
                )}
              </Field>
            )}
            {certificate && (
              <Field label={ui.purpose!}>
                {(id) => (
                  <TextInput
                    id={id}
                    value={d.purpose}
                    placeholder={ui.purposeHint}
                    onValue={(v) => set({ purpose: v })}
                  />
                )}
              </Field>
            )}
          </div>
          {kind === "experience" && (
            <div class="mt-3">
              <Toggle checked={d.goodConduct} onToggle={(v) => set({ goodConduct: v })}>
                {ui.goodConduct}
              </Toggle>
            </div>
          )}
          {kind === "relieving" && (
            <div class="mt-3">
              <Toggle checked={d.duesCleared} onToggle={(v) => set({ duesCleared: v })}>
                {ui.duesCleared}
              </Toggle>
            </div>
          )}
        </Section>

        {(hiring || certificate) && (
          <div class={certificate ? "grid gap-4 xl:grid-cols-2" : ""}>
            <Section
              title={ui.earnings!}
              icon={<Icon d={I.trendingUp} class="text-accent-text size-5" />}
            >
              {payLines("earnings")}
            </Section>
            {certificate && (
              <Section
                title={ui.deductions!}
                icon={<Icon d={I.fileMinus} class="text-accent-text size-5" />}
              >
                {payLines("deductions")}
              </Section>
            )}
          </div>
        )}

        <Section title={ui.signing!} icon={<Icon d={I.edit} class="text-accent-text size-5" />}>
          <div class="grid gap-3 sm:grid-cols-2">
            <Field label={ui.signatoryName!}>
              {(id) => (
                <TextInput
                  id={id}
                  value={d.signatory.name}
                  onValue={(v) => set({ signatory: { ...d.signatory, name: v } })}
                />
              )}
            </Field>
            <Field label={ui.signatoryTitle!}>
              {(id) => (
                <TextInput
                  id={id}
                  value={d.signatory.title}
                  onValue={(v) => set({ signatory: { ...d.signatory, title: v } })}
                />
              )}
            </Field>
            <Field label={ui.extra!} hint={ui.extraHint} class="sm:col-span-2">
              {(id, db) => (
                <TextArea
                  id={id}
                  aria-describedby={db}
                  rows={3}
                  value={d.extra}
                  onValue={(v) => set({ extra: v })}
                />
              )}
            </Field>
            {image("signature", ui.signature!, 480)}
          </div>
        </Section>
      </div>

      <aside class="card min-w-0 space-y-3 p-4 sm:p-5 lg:sticky lg:top-20">
        <p class="text-muted text-sm">{ui.preview}</p>
        <div class="bg-paper text-paper-ink max-h-[28rem] space-y-2 overflow-y-auto rounded-md border border-black/10 p-4 text-xs leading-relaxed break-words lg:max-h-[calc(100vh-22rem)]">
          <p class="text-sm font-bold">{d.company.name || "—"}</p>
          {d.letterDate && (
            <p class="text-right">
              {c.labels.date}: {formatLetterDate(d.letterDate, locale)}
            </p>
          )}
          <p class="text-center font-bold">{c.title}</p>
          {c.addressee.length > 0 && (
            <div>
              {c.addressee.map((line, i) => (
                <p key={i} class={i === 0 ? "font-semibold" : ""}>
                  {line}
                </p>
              ))}
            </div>
          )}
          {c.subject && <p class="font-semibold">{c.subject}</p>}
          {c.salutation && <p>{c.salutation}</p>}
          {c.blocks.map((block, i) => (
            <PreviewBlock key={i} block={block} />
          ))}
          <p class="pt-2 whitespace-pre-line">{c.signOff}</p>
          <p class="pt-6 font-semibold">{d.signatory.name || "—"}</p>
          <p>{d.signatory.title || c.labels.signature}</p>
        </div>

        {issues.value.warnings.map((w) => (
          <p key={w} class="bg-warn-soft text-warn rounded-xl p-3 text-sm">
            {ui[`warn_${w}`]}
            {w === "lowWageShare" && ` (${formatBp(pay.value.wageShareBp)})`}
          </p>
        ))}
        {issues.value.errors.length > 0 && (
          <div class="text-bad text-sm">
            <p class="font-medium">{ui.fixFirst}</p>
            <ul class="mt-1 list-disc pl-5">
              {issues.value.errors.map((e) => (
                <li key={e}>{ui[`err_${e}`]}</li>
              ))}
            </ul>
          </div>
        )}
        <DownloadButton
          locale={locale}
          label={ui.download!}
          busyLabel={ui.working!}
          onClick={download}
          disabled={issues.value.errors.length > 0}
        />
        {saveState.value === "failed" ? (
          <SaveFailedBanner
            message={userMessage("STO-01", locale)}
            ui={saveUi}
            dataHref={dataHref}
          />
        ) : (
          <SaveStatus state={saveState.value} ui={saveUi} dataHref={dataHref} />
        )}
      </aside>
    </div>
  );
}
