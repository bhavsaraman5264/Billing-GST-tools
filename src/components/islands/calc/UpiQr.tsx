/**
 * UPI QR code generator: live QR (drawn as SVG from the QR matrix), a Scan & Pay card to
 * download as PNG or print, and the UPI link to copy. The qrcode library loads only once the
 * user has typed a valid UPI ID.
 */
import { useEffect, useState } from "preact/hooks";
import { logger } from "../../../lib/log";
import { formatInr, type Paise } from "../../../lib/money";
import { qrPath, type QrMatrix } from "../../../lib/qr";
import { isValidVpa, upiUri } from "../../../lib/upi";
import { Field, TextInput } from "../document/fields";
import { Icon } from "../Icon";
import * as I from "../../icons";
import { useCopy } from "../ui/use-copy";
import { CalcLayout, Note, type CalcProps } from "./layout";
import { MoneyField } from "./inputs";

const log = logger("upi-qr");
const QUIET = 2; // modules of white around the code

type QrLib = typeof import("qrcode");
let qrLib: Promise<QrLib> | null = null;
const loadQr = () => (qrLib ??= import("qrcode"));

export default function UpiQr({ ui }: CalcProps) {
  const [vpa, setVpa] = useState("");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState<Paise>(0);
  const [note, setNote] = useState("");
  const [matrix, setMatrix] = useState<QrMatrix | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "failed">("idle");
  const { copied, copy } = useCopy();

  const valid = isValidVpa(vpa);
  const payee = name.trim() || vpa.trim();
  const uri = valid ? upiUri({ vpa, payeeName: payee, amount: amount || undefined, note }) : "";

  useEffect(() => {
    if (!uri) {
      setMatrix(null);
      setState("idle");
      return;
    }
    let cancelled = false;
    setState((s) => (s === "ready" ? s : "loading"));
    loadQr()
      .then((QR) => QR.create(uri, { errorCorrectionLevel: "M" }).modules)
      .then(
        (m) => {
          if (cancelled) return;
          setMatrix(m);
          setState("ready");
        },
        (e: unknown) => {
          log.warn("QR could not be made", e);
          if (!cancelled) setState("failed");
        },
      );
    return () => {
      cancelled = true;
    };
  }, [uri]);

  async function download() {
    if (!matrix) return;
    try {
      const { cardPng } = await import("./upi-card");
      const blob = await cardPng(matrix, {
        title: ui.scan!,
        name: payee,
        vpa: vpa.trim(),
        amount: amount ? formatInr(amount) : "",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `upi-qr-${vpa.trim().replace(/[^\w.-]+/g, "-")}.png`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
    } catch (e) {
      log.warn("card download failed", e);
      setState("failed");
    }
  }

  const side = matrix ? matrix.size + QUIET * 2 : 0;

  return (
    <CalcLayout
      form={
        <>
          <Field
            label={ui.vpa!}
            hint={ui.vpaHint}
            error={vpa.trim() !== "" && !valid && ui.vpaInvalid}
          >
            {(id, db) => (
              <TextInput
                id={id}
                aria-describedby={db}
                value={vpa}
                onValue={(v) => setVpa(v.trim())}
                invalid={vpa.trim() !== "" && !valid}
                inputMode="email"
                autoComplete="off"
                autoCapitalize="none"
                spellcheck={false}
                placeholder="shopname@okaxis"
                class="h-12 text-lg"
              />
            )}
          </Field>
          <Field label={ui.name!} hint={ui.nameHint}>
            {(id, db) => (
              <TextInput
                id={id}
                aria-describedby={db}
                value={name}
                onValue={setName}
                maxLength={50}
              />
            )}
          </Field>
          <MoneyField label={ui.amount!} hint={ui.amountHint} value={amount} onValue={setAmount} />
          <Field label={ui.note!} hint={ui.noteHint}>
            {(id, db) => (
              <TextInput
                id={id}
                aria-describedby={db}
                value={note}
                onValue={setNote}
                maxLength={80}
              />
            )}
          </Field>
        </>
      }
      result={
        <>
          {/* Printing shows only the card. */}
          <style>{`@media print { body * { visibility: hidden !important; } #upi-card, #upi-card * { visibility: visible !important; } #upi-card { position: absolute; left: 0; top: 0; width: 100%; border: 0; } }`}</style>
          {!valid || !matrix ? (
            <p class="text-muted py-10 text-center">
              {state === "loading" ? ui.loading : state === "failed" ? ui.failed : ui.empty}
            </p>
          ) : (
            <>
              <div
                id="upi-card"
                class="bg-paper text-paper-ink border-line mx-auto max-w-xs rounded-2xl border p-5 text-center"
              >
                <p class="font-semibold">{ui.scan}</p>
                <svg
                  viewBox={`0 0 ${side} ${side}`}
                  class="mx-auto mt-3 w-full max-w-60"
                  shape-rendering="crispEdges"
                  role="img"
                  aria-label={`${ui.payTo} ${payee}`}
                >
                  <rect width={side} height={side} class="fill-paper" />
                  <path d={qrPath(matrix, QUIET)} class="fill-paper-ink" />
                </svg>
                <p class="mt-3 text-lg font-bold break-words">{payee}</p>
                <p class="text-sm break-all">{vpa}</p>
                {amount > 0 && (
                  <p class="mt-1 text-2xl font-bold tabular-nums">{formatInr(amount)}</p>
                )}
              </div>
              <div class="mt-4 grid gap-2 sm:grid-cols-2">
                <button type="button" class="btn-primary" onClick={() => void download()}>
                  <Icon d={I.download} class="size-4" />
                  {ui.download}
                </button>
                <button type="button" class="btn-secondary" onClick={() => window.print()}>
                  <Icon d={I.printer} class="size-4" />
                  {ui.print}
                </button>
                <button
                  type="button"
                  class="btn-ghost sm:col-span-2"
                  onClick={() => void copy(uri)}
                >
                  <Icon d={copied ? I.check : I.copy} class="size-4" />
                  {copied ? ui.copied : ui.copyLink}
                </button>
              </div>
              <Note>{ui.test}</Note>
            </>
          )}
        </>
      }
    />
  );
}
