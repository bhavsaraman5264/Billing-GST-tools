/**
 * Phone app home: bills the user started and has not cleared ("Continue where you left off").
 * Reads the saved drafts once on load; shows nothing when there are none.
 */
import { useEffect, useState } from "preact/hooks";
import { calcTotals } from "../../../lib/documents/calc";
import type { DocType, DocumentData } from "../../../lib/documents/types";
import { formatInr } from "../../../lib/money";
import { loadDraft } from "../../../lib/storage";
import { Icon } from "../Icon";
import * as I from "../../icons";

interface Props {
  /** Document types in the order to list them, with their tool name, link and icon path. */
  docs: { type: DocType; name: string; href: string; icon: string }[];
  ui: { title: string; noNumber: string; noName: string };
}

interface Row {
  type: DocType;
  name: string;
  href: string;
  icon: string;
  doc: DocumentData;
}

/** A draft worth showing: the user typed a customer or an item, not just the defaults. */
function started(doc: DocumentData): boolean {
  return Boolean(
    doc.buyer.name.trim() || doc.items.some((item) => item.description.trim() || item.rate > 0),
  );
}

export default function AppDrafts({ docs, ui }: Props) {
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    const found: Row[] = [];
    for (const d of docs) {
      const doc = loadDraft(d.type);
      if (doc && started(doc)) found.push({ ...d, doc });
    }
    setRows(found);
  }, []);

  if (!rows.length) return null;
  return (
    <section>
      <h2 class="flex min-h-11 items-center px-1 text-base font-semibold">{ui.title}</h2>
      <ul class="card divide-line divide-y overflow-hidden">
        {rows.map(({ type, name, href, icon, doc }) => (
          <li key={type}>
            <a href={href} class="active:bg-surface-2 flex min-h-16 items-center gap-3 px-4 py-3">
              <span class="bg-accent-soft text-accent-text flex size-10 shrink-0 items-center justify-center rounded-xl">
                <Icon d={icon} />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate font-medium">
                  {name} · {doc.number || ui.noNumber}
                </span>
                <span class="text-muted block truncate text-sm">
                  {doc.buyer.name.trim() || ui.noName}
                </span>
              </span>
              <span class="shrink-0 font-semibold tabular-nums">
                {formatInr(calcTotals(doc).grandTotal)}
              </span>
              <Icon d={I.chevronRight} class="text-muted size-4 shrink-0" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
