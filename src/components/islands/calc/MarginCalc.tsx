/** Profit margin and markup calculator (one island, two pages: it starts on what each page is about). */
import { useState } from "preact/hooks";
import {
  fromCostAndPrice,
  priceForMargin,
  priceForMarkup,
  withGst,
} from "../../../lib/business/margin";
import { formatBp, formatInr, type Bp, type Paise } from "../../../lib/money";
import { BigResult, CalcLayout, ResultRows, Verdict, type CalcProps } from "./layout";
import { ChoiceGroup, MoneyField, PercentField } from "./inputs";
import { CopyButton } from "./CopyButton";

type Know = "price" | "margin" | "markup";
const NO_GST = -1;

export default function MarginCalc({ ui, startWith = "price" }: CalcProps & { startWith?: Know }) {
  const [cost, setCost] = useState<Paise>(8_000);
  const [know, setKnow] = useState<Know>(startWith);
  const [price, setPrice] = useState<Paise>(10_000);
  const [margin, setMargin] = useState<Bp>(2000);
  const [markup, setMarkup] = useState<Bp>(2500);
  const [gst, setGst] = useState<Bp>(NO_GST);

  const sell =
    know === "price"
      ? price
      : know === "margin"
        ? priceForMargin(cost, margin)
        : priceForMarkup(cost, markup);
  const r = sell === null ? null : fromCostAndPrice(cost, sell);
  const pct = (bp: Bp | null) => (bp === null ? "—" : formatBp(bp));

  const rows: [string, string][] = r
    ? [
        [ui.profit!, formatInr(r.profit)],
        [ui.margin!, pct(r.marginBp)],
        [ui.markup!, pct(r.markupBp)],
        [ui.priceOut!, formatInr(r.price)],
        ...(gst === NO_GST
          ? []
          : ([[`${ui.priceGst} (${formatBp(gst)})`, formatInr(withGst(r.price, gst))]] as [
              string,
              string,
            ][])),
      ]
    : [];

  return (
    <CalcLayout
      form={
        <>
          <MoneyField label={ui.cost!} hint={ui.costHint} value={cost} onValue={setCost} />
          <ChoiceGroup
            legend={ui.know!}
            name="know"
            value={know}
            onValue={setKnow}
            cols={3}
            options={[
              { value: "price", label: ui.knowPrice! },
              { value: "margin", label: ui.knowMargin! },
              { value: "markup", label: ui.knowMarkup! },
            ]}
          />
          {know === "price" && <MoneyField label={ui.price!} value={price} onValue={setPrice} />}
          {know === "margin" && (
            <PercentField label={ui.margin!} value={margin} onValue={setMargin} max={9999} />
          )}
          {know === "markup" && (
            <PercentField label={ui.markup!} value={markup} onValue={setMarkup} max={1_000_000} />
          )}
          <ChoiceGroup
            legend={ui.gst!}
            name="gst"
            value={gst}
            onValue={setGst}
            cols={4}
            options={[
              { value: NO_GST, label: ui.noGst! },
              { value: 500, label: "5%" },
              { value: 1800, label: "18%" },
              { value: 4000, label: "40%" },
            ]}
          />
        </>
      }
      result={
        !r ? (
          <Verdict ok={false} text={ui.impossible!} />
        ) : (
          <>
            {r.profit < 0 && <Verdict ok={false} text={ui.loss!} />}
            <ResultRows rows={rows} />
            {know === "price" ? (
              <BigResult
                label={ui.margin!}
                value={pct(r.marginBp)}
                sub={`${ui.markup}: ${pct(r.markupBp)} · ${ui.profit}: ${formatInr(r.profit)}`}
                tone={r.profit < 0 ? "bad" : "accent"}
              />
            ) : (
              <BigResult
                label={ui.priceOut!}
                value={formatInr(r.price)}
                sub={
                  gst === NO_GST
                    ? `${ui.profit}: ${formatInr(r.profit)}`
                    : `${ui.priceGst}: ${formatInr(withGst(r.price, gst))}`
                }
              />
            )}
            <CopyButton
              ui={ui}
              text={[`${ui.cost}: ${formatInr(cost)}`, ...rows.map(([k, v]) => `${k}: ${v}`)].join(
                "\n",
              )}
            />
          </>
        )
      }
    />
  );
}
