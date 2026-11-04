import { DOC_CONFIG } from "./config";
import type { DocType, DocumentData } from "./types";

export interface ConvertOptions {
  /** New document number, usually from the counter for the target type. */
  number: string;
  /** ISO date for the new document. */
  date: string;
}

/**
 * Converts a quotation/proforma into another type (e.g. quotation → invoice).
 * Parties and items are copied; fields that only belong to the source type are dropped.
 */
export function convertDocument(
  source: DocumentData,
  to: DocType,
  { number, date }: ConvertOptions,
): DocumentData {
  const allowed = DOC_CONFIG[source.type].convertTo ?? [];
  if (!allowed.includes(to)) {
    throw new Error(`Cannot convert ${source.type} to ${to}`);
  }

  const keepFields = new Set<string>(DOC_CONFIG[to].fields);
  const extra = Object.fromEntries(
    Object.entries(source.extra).filter(([key]) => keepFields.has(key)),
  ) as DocumentData["extra"];

  return {
    ...structuredClone(source),
    type: to,
    number,
    date,
    extra,
  };
}
