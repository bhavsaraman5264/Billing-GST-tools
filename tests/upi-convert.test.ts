import { describe, expect, it } from "vitest";
import { convertDocument } from "../src/lib/documents/convert";
import type { DocumentData } from "../src/lib/documents/types";
import { isValidVpa, upiUri } from "../src/lib/upi";

describe("upi", () => {
  it("validates VPA shape", () => {
    expect(isValidVpa("shop.name@okaxis")).toBe(true);
    expect(isValidVpa("9876543210@ybl")).toBe(true);
    expect(isValidVpa("no-at-sign")).toBe(false);
    expect(isValidVpa("a@1bank")).toBe(false);
  });

  it("builds an encoded deep link", () => {
    expect(
      upiUri({
        vpa: "shop@okaxis",
        payeeName: "Sharma & Sons",
        amount: 118050,
        note: "INV/2026-27/0001",
      }),
    ).toBe(
      "upi://pay?pa=shop%40okaxis&pn=Sharma%20%26%20Sons&am=1180.50&cu=INR&tn=INV%2F2026-27%2F0001",
    );
  });

  it("omits amount when not given", () => {
    expect(upiUri({ vpa: "a@b", payeeName: "A" })).toBe("upi://pay?pa=a%40b&pn=A&cu=INR");
  });
});

describe("convertDocument", () => {
  const quotation: DocumentData = {
    schemaVersion: 1,
    type: "quotation",
    number: "QT/2026-27/0007",
    date: "2026-11-01",
    seller: { name: "Seller", address: "Pune", stateCode: "27" },
    buyer: { name: "Buyer", address: "Surat", stateCode: "24" },
    placeOfSupply: "24",
    items: [
      {
        id: "1",
        description: "Chair",
        qty: 2,
        unit: "pcs",
        rate: 150000,
        discountBp: 0,
        gstRateBp: 1800,
      },
    ],
    reverseCharge: false,
    taxEnabled: true,
    extra: { validTill: "2026-11-30" },
  };

  it("quotation → invoice copies items and drops validTill", () => {
    const inv = convertDocument(quotation, "invoice", {
      number: "INV/2026-27/0012",
      date: "2026-11-03",
    });
    expect(inv.type).toBe("invoice");
    expect(inv.number).toBe("INV/2026-27/0012");
    expect(inv.items).toEqual(quotation.items);
    expect(inv.items).not.toBe(quotation.items);
    expect(inv.extra).toEqual({});
  });

  it("rejects conversions that are not allowed", () => {
    expect(() =>
      convertDocument({ ...quotation, type: "invoice" }, "quotation", {
        number: "x",
        date: "2026-11-03",
      }),
    ).toThrow();
  });
});
