import { paiseToDecimal, type Paise } from "./money";

const VPA_RE = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,64}$/;

/** Checks the shape of a UPI ID (e.g. "shop@okaxis"). Does not confirm the account exists. */
export function isValidVpa(vpa: string): boolean {
  return VPA_RE.test(vpa.trim());
}

export interface UpiPayment {
  vpa: string;
  payeeName: string;
  amount?: Paise;
  /** Shown in the payer's app, e.g. the invoice number. */
  note?: string;
}

/** Builds a UPI deep link for a payment QR: upi://pay?pa=…&pn=…&am=…&cu=INR&tn=… */
export function upiUri({ vpa, payeeName, amount, note }: UpiPayment): string {
  const params: [string, string][] = [
    ["pa", vpa.trim()],
    ["pn", payeeName.trim()],
  ];
  if (amount !== undefined && amount > 0) params.push(["am", paiseToDecimal(amount)]);
  params.push(["cu", "INR"]);
  if (note?.trim()) params.push(["tn", note.trim().slice(0, 80)]);
  return `upi://pay?${params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&")}`;
}
