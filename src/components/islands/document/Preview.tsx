import { DOC_CONFIG } from "../../../lib/documents/config";
import type { Totals } from "../../../lib/documents/calc";
import { DOC_LABELS } from "../../../lib/documents/labels";
import type { DocumentData, OutputOptions } from "../../../lib/documents/types";
import { stateName } from "../../../lib/gst/states";
import { formatBp, formatInr, paiseToDecimal } from "../../../lib/money";
void formatInr;
import { docMoney, docWords, inrValue, metaRows, partyTitles } from "../../../lib/documents/meta";

interface Props {
  doc: DocumentData;
  totals: Totals;
  options: OutputOptions;
  /** Shown when the number is still blank (it is filled on download). */
  numberPlaceholder: string;
}

/**
 * Live HTML preview that mirrors the PDF layout. It always renders on white "paper" so it
 * looks like the printed copy in dark mode too.
 */
export function Preview({ doc, totals, options, numberPlaceholder }: Props) {
  const L = DOC_LABELS[options.locale];
  const cfg = DOC_CONFIG[doc.type];
  const thermal = options.paper === "thermal80" || options.paper === "thermal58";
  const money = docMoney(doc);
  const words = docWords(doc, totals.grandTotal, options.locale);
  const meta = metaRows(doc, L, options.locale, numberPlaceholder);
  const titles = partyTitles(doc, L);
  const inr = inrValue(doc, totals.grandTotal);

  const party = (p: DocumentData["seller"]) =>
    [
      p.address,
      p.gstin ? `${L.gstin}: ${p.gstin}` : "",
      `${L.state}: ${stateName(p.stateCode, options.locale)} (${p.stateCode})`,
      p.phone ? `${L.phone}: ${p.phone}` : "",
    ].filter(Boolean);

  if (thermal) {
    return (
      <div
        lang={options.locale}
        class={`bg-paper text-paper-ink mx-auto rounded-md p-4 font-mono text-[11px] leading-snug shadow-(--shadow-pop) ${
          options.paper === "thermal58" ? "max-w-[220px]" : "max-w-[300px]"
        }`}
      >
        <p class="text-center text-sm font-bold">{doc.seller.name || "—"}</p>
        {party(doc.seller).map((l) => (
          <p key={l} class="text-center">
            {l}
          </p>
        ))}
        <p class="mt-1 text-center font-bold">{L.title[doc.type]}</p>
        <hr class="my-2 border-dashed border-black/40" />
        {meta.map(([k, v]) => (
          <p key={k} class="flex justify-between gap-2">
            <span>{k}</span>
            <span class="text-right">{v}</span>
          </p>
        ))}
        {doc.buyer.name && (
          <p class="flex justify-between gap-2 font-bold">
            <span>{titles.to}</span>
            <span class="text-right">{doc.buyer.name}</span>
          </p>
        )}
        <hr class="my-2 border-dashed border-black/40" />
        {doc.items.map((item, i) => (
          <div key={item.id} class="mb-1">
            <p>
              {i + 1}. {item.description || "—"}
            </p>
            <p class="flex justify-between gap-2 pl-3">
              <span>
                {cfg.itemMode === "full"
                  ? `${item.qty} ${item.unit} × ${paiseToDecimal(item.rate)}`
                  : ""}
              </span>
              <span>{paiseToDecimal(totals.lines[i]?.total ?? 0)}</span>
            </p>
          </div>
        ))}
        <hr class="my-2 border-dashed border-black/40" />
        <p class="flex justify-between text-sm font-bold">
          <span>{L.total}</span>
          <span>{money(totals.grandTotal)}</span>
        </p>
        <p class="mt-1">{words}</p>
      </div>
    );
  }

  const showTax = totals.taxApplied;
  const simple = cfg.itemMode === "simple";

  return (
    <div
      lang={options.locale}
      class="bg-paper text-paper-ink mx-auto w-full overflow-hidden rounded-md p-5 text-[10.5px] leading-snug shadow-(--shadow-pop) sm:p-7"
      style={{ aspectRatio: options.paper === "a5" ? "1 / 1.414" : undefined, minHeight: "32rem" }}
    >
      <div class="flex items-start justify-between gap-3 border-b-2 border-[#1f56d6] pb-2">
        <p class="text-base font-bold tracking-tight text-[#1f56d6] sm:text-lg">
          {L.title[doc.type]}
        </p>
        {["invoice", "bill_of_supply", "challan", "credit_note", "debit_note"].includes(
          doc.type,
        ) && (
          <p class="text-[9px] font-semibold text-black/50">
            {L.copy[options.copies[0] ?? "original"]}
          </p>
        )}
      </div>

      <div class="mt-3 flex flex-col gap-3 sm:flex-row sm:justify-between">
        <div class="flex min-w-0 gap-3">
          {doc.logoDataUrl && (
            <img src={doc.logoDataUrl} alt="" class="size-12 shrink-0 object-contain" />
          )}
          <div class="min-w-0">
            <p class="text-sm font-bold break-words">{doc.seller.name || "—"}</p>
            {party(doc.seller).map((l) => (
              <p key={l} class="break-words text-black/60">
                {l}
              </p>
            ))}
          </div>
        </div>
        <dl class="shrink-0 sm:min-w-44">
          {meta.map(([k, v]) => (
            <div key={k} class="flex justify-between gap-4">
              <dt class="text-black/55">{k}</dt>
              <dd class="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div class="mt-3 grid gap-2 sm:grid-cols-2">
        <div class="rounded border border-black/15 p-2">
          <p class="text-[9px] font-bold text-black/50 uppercase">{titles.to}</p>
          <p class="font-bold break-words">{doc.buyer.name || "—"}</p>
          {party(doc.buyer).map((l) => (
            <p key={l} class="break-words text-black/60">
              {l}
            </p>
          ))}
        </div>
        {cfg.shipTo && doc.shipTo?.name ? (
          <div class="rounded border border-black/15 p-2">
            <p class="text-[9px] font-bold text-black/50 uppercase">{L.shipTo}</p>
            <p class="font-bold break-words">{doc.shipTo.name}</p>
            {party(doc.shipTo).map((l) => (
              <p key={l} class="break-words text-black/60">
                {l}
              </p>
            ))}
          </div>
        ) : (
          doc.type !== "receipt" && (
            <div class="rounded border border-black/15 p-2">
              <p class="text-black/55">{L.placeOfSupply}</p>
              <p class="font-bold">
                {stateName(doc.placeOfSupply, options.locale)} ({doc.placeOfSupply})
              </p>
              {showTax && (
                <p class="mt-1 text-black/55">
                  {L.reverseCharge}: <b class="text-black">{doc.reverseCharge ? L.yes : L.no}</b>
                </p>
              )}
            </div>
          )
        )}
      </div>

      <div class="mt-3 overflow-x-auto">
        <table class="w-full min-w-[28rem] border-collapse">
          <thead>
            <tr class="bg-[#eef3ff] text-left text-[9.5px]">
              <th class="px-1.5 py-1.5">{L.colNo}</th>
              <th class="px-1.5 py-1.5">{L.colItem}</th>
              {!simple && <th class="px-1.5 py-1.5">{L.colHsn}</th>}
              {!simple && <th class="px-1.5 py-1.5 text-right">{L.colQty}</th>}
              {!simple && <th class="px-1.5 py-1.5 text-right">{L.colRate}</th>}
              {!simple && showTax && <th class="px-1.5 py-1.5 text-right">{L.colGst}</th>}
              <th class="px-1.5 py-1.5 text-right">{L.colAmount}</th>
            </tr>
          </thead>
          <tbody>
            {doc.items.map((item, i) => (
              <tr key={item.id} class="border-b border-black/10 align-top">
                <td class="px-1.5 py-1.5 text-black/50">{i + 1}</td>
                <td class="px-1.5 py-1.5 break-words">
                  {item.description || "—"}
                  {!simple && item.discountBp > 0 && (
                    <span class="text-black/50">
                      {" "}
                      ({L.colDisc} {formatBp(item.discountBp)})
                    </span>
                  )}
                </td>
                {!simple && <td class="px-1.5 py-1.5">{item.hsn}</td>}
                {!simple && (
                  <td class="px-1.5 py-1.5 text-right whitespace-nowrap">
                    {item.qty} {item.unit}
                  </td>
                )}
                {!simple && <td class="px-1.5 py-1.5 text-right">{paiseToDecimal(item.rate)}</td>}
                {!simple && showTax && (
                  <td class="px-1.5 py-1.5 text-right">{formatBp(item.gstRateBp)}</td>
                )}
                <td class="px-1.5 py-1.5 text-right font-medium">
                  {paiseToDecimal(
                    simple ? (totals.lines[i]?.taxable ?? 0) : (totals.lines[i]?.total ?? 0),
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div class="mt-3 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <div class="min-w-0 sm:max-w-[55%]">
          <p class="text-[9px] font-bold text-black/50">{L.inWords}</p>
          <p class="font-semibold">{words}</p>
          {cfg.payment && doc.upi?.vpa && (
            <p class="mt-2 text-black/60">
              UPI: <b class="text-black">{doc.upi.vpa}</b> · QR
            </p>
          )}
          {cfg.payment && doc.bank?.accountNo && (
            <p class="mt-1 text-black/60">
              {doc.bank.name} · {doc.bank.accountNo} · {doc.bank.ifsc}
            </p>
          )}
        </div>
        <dl class="sm:min-w-48">
          {!simple && (
            <div class="flex justify-between gap-4 py-0.5">
              <dt class="text-black/55">{L.taxable}</dt>
              <dd>{money(totals.taxable)}</dd>
            </div>
          )}
          {showTax &&
            (totals.isInterState
              ? [[L.igst, totals.igst] as const]
              : [[L.cgst, totals.cgst] as const, [L.sgst, totals.sgst] as const]
            ).map(([k, v]) => (
              <div key={k} class="flex justify-between gap-4 py-0.5">
                <dt class="text-black/55">{k}</dt>
                <dd>{money(v)}</dd>
              </div>
            ))}
          {totals.roundOff !== 0 && (
            <div class="flex justify-between gap-4 py-0.5">
              <dt class="text-black/55">{L.roundOff}</dt>
              <dd>{money(totals.roundOff)}</dd>
            </div>
          )}
          <div class="mt-1 flex justify-between gap-4 bg-[#eef3ff] px-2 py-1.5 text-sm font-bold">
            <dt>{doc.type === "receipt" ? L.totalReceived : L.total}</dt>
            <dd class="text-[#1f56d6]">{money(totals.grandTotal)}</dd>
          </div>
          {totals.deductions.map((d) => (
            <div key={d.kind} class="flex justify-between gap-4 py-0.5">
              <dt class="text-black/55">
                {d.kind === "tds" ? L.lessTds : L.lessRetention} @ {formatBp(d.bp)}
              </dt>
              <dd>−{money(d.amount)}</dd>
            </div>
          ))}
          {totals.deductions.length > 0 && (
            <div class="flex justify-between gap-4 border-t border-black/20 py-1 font-bold">
              <dt>{L.netPayable}</dt>
              <dd>{money(totals.netPayable)}</dd>
            </div>
          )}
          {inr !== null && (
            <div class="flex justify-between gap-4 py-0.5 text-black/60">
              <dt>{L.inrValue}</dt>
              <dd>₹{(inr / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</dd>
            </div>
          )}
        </dl>
      </div>

      {(doc.notes || doc.terms || cfg.declaration || cfg.note) && (
        <div class="mt-3 space-y-1 text-black/70">
          {doc.notes && (
            <p>
              <b>{L.notes}:</b> {doc.notes}
            </p>
          )}
          {doc.terms && (
            <p>
              <b>{L.terms}:</b> {doc.terms}
            </p>
          )}
          {cfg.declaration && <p class="italic">{L.compositionDeclaration}</p>}
          {cfg.note === "lut" && <p class="italic">{L.lutNote}</p>}
          {cfg.note === "rcm" && !totals.taxApplied && <p class="italic">{L.rcmNote}</p>}
        </div>
      )}

      <div class="mt-6 flex justify-end">
        <div class="text-right">
          <p class="font-semibold">
            {L.forSeller} {doc.seller.name}
          </p>
          {doc.signatureDataUrl ? (
            <img src={doc.signatureDataUrl} alt="" class="ml-auto h-10 object-contain" />
          ) : (
            <div class="h-10" />
          )}
          <p class="border-t border-black/30 pt-1 text-black/55">{L.signatory}</p>
        </div>
      </div>
    </div>
  );
}
