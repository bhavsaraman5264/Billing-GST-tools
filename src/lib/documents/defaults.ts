import { DOC_CONFIG } from "./config";
import type { DocType, DocumentData, LineItem, Party } from "./types";

/** Short random id for list keys (not security sensitive). */
export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

/** Today in the user's local time zone as an ISO date ("2026-11-03"). */
export function todayIso(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** ISO date plus a number of days. */
export function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return todayIso(new Date(y, m - 1, d + days));
}

export function emptyParty(stateCode: Party["stateCode"] = "27"): Party {
  return { name: "", gstin: "", address: "", stateCode, phone: "" };
}

export function emptyItem(gstRateBp = 1800): LineItem {
  return {
    id: newId(),
    description: "",
    hsn: "",
    qty: 1,
    unit: "pcs",
    rate: 0,
    discountBp: 0,
    gstRateBp,
  };
}

/** A blank document of the given type, ready for the form. */
export function createDocument(type: DocType, date = todayIso()): DocumentData {
  const cfg = DOC_CONFIG[type];
  const doc: DocumentData = {
    schemaVersion: 1,
    type,
    number: "",
    date,
    seller: emptyParty(),
    buyer: emptyParty(),
    placeOfSupply: "27",
    items: [emptyItem(cfg.tax === "never" ? 0 : 1800)],
    reverseCharge: false,
    taxEnabled: cfg.taxDefault ?? cfg.tax === "always",
    extra: {},
    notes: "",
    terms: "",
  };
  if (cfg.fields.includes("validTill")) doc.extra.validTill = addDaysIso(date, 15);
  if (cfg.currency) {
    doc.extra.currency = "USD";
    doc.placeOfSupply = "96";
    doc.buyer.stateCode = "96";
  }
  if (cfg.fields.includes("freightTerms")) doc.extra.freightTerms = "toPay";
  if (cfg.fields.includes("paymentMode"))
    doc.extra.paymentMode = type === "receipt" ? "upi" : "cash";
  return doc;
}

/** A filled-in example so people can see a finished document in one tap. */
export function sampleDocument(type: DocType, date = todayIso()): DocumentData {
  const doc = createDocument(type, date);
  doc.seller = {
    name: "Sharma Traders",
    gstin: "27AAPFU0939F1ZV",
    address: "Shop 12, Market Yard, Pune 411037",
    stateCode: "27",
    phone: "98765 43210",
  };
  doc.buyer = {
    name: "Patel Enterprises",
    gstin: "",
    address: "Ring Road, Surat 395002",
    stateCode: "24",
    phone: "",
  };
  doc.placeOfSupply = "24";
  if (type === "receipt") {
    doc.items = [
      { ...emptyItem(0), description: "Payment against INV/2026-27/0012", rate: 2_500_000 },
    ];
    doc.extra.paymentRef = "UPI 431298765012";
    doc.extra.refInvoiceNo = "INV/2026-27/0012";
    return doc;
  }
  const rate = (r: number) => (DOC_CONFIG[type].tax === "never" ? 0 : r);
  doc.items = [
    {
      ...emptyItem(rate(1800)),
      description: "Office chair (mesh back)",
      hsn: "9401",
      qty: 4,
      rate: 350_000,
    },
    {
      ...emptyItem(rate(1800)),
      description: "Steel almirah 6 ft",
      hsn: "9403",
      qty: 1,
      rate: 1_250_000,
      discountBp: 500,
    },
    {
      ...emptyItem(rate(500)),
      description: "Delivery & installation",
      hsn: "9987",
      qty: 1,
      unit: "job",
      rate: 150_000,
    },
  ];
  doc.upi = { vpa: "sharmatraders@okaxis", payeeName: "Sharma Traders" };
  doc.bank = {
    name: "State Bank of India",
    accountNo: "1234567890",
    ifsc: "SBIN0001234",
    branch: "Market Yard",
  };
  doc.terms = "Goods once sold will not be taken back. Interest @18% p.a. after due date.";
  if (DOC_CONFIG[type].requiresRef) {
    doc.extra.refInvoiceNo = "INV/2026-27/0012";
    doc.extra.refInvoiceDate = date;
    doc.extra.reason = type === "credit_note" ? "Goods returned" : "Price revised";
  }
  if (type === "challan") {
    doc.extra.reason = "Supply on approval";
    doc.extra.vehicleNo = "MH 12 AB 1234";
  }
  if (type === "purchase_order" || type === "work_order") {
    doc.buyer = { ...doc.buyer, name: "Patel Furniture Works" };
    doc.extra.deliveryDate = addDaysIso(date, 10);
    doc.terms = "Delivery within 10 days. Payment 30 days after delivery against invoice.";
  }
  if (type === "export_invoice") {
    doc.buyer = {
      name: "Blue Harbor Imports LLC",
      gstin: "",
      address: "220 Pier Ave, Seattle WA 98101, USA",
      stateCode: "96",
      phone: "",
    };
    doc.placeOfSupply = "96";
    doc.extra = {
      currency: "USD",
      exchangeRate: "84.10",
      lutNumber: "AD2703260001234",
      portOfLoading: "Nhava Sheva (INNSA1)",
      destinationCountry: "United States",
    };
    doc.items = [
      {
        ...emptyItem(0),
        description: "Handwoven cotton rugs 4x6 ft",
        hsn: "570500",
        qty: 50,
        rate: 4_500,
      },
      { ...emptyItem(0), description: "Jute table runners", hsn: "630790", qty: 200, rate: 650 },
    ];
    doc.upi = undefined;
    doc.terms = "FOB Nhava Sheva. Payment by wire transfer within 45 days.";
  }
  if (type === "freelancer_invoice") {
    doc.seller = { ...doc.seller, name: "Aman Designs", gstin: "" };
    doc.buyer = { ...doc.buyer, name: "Patel Enterprises Pvt Ltd" };
    doc.extra.tdsBp = 1000;
    doc.extra.dueDate = addDaysIso(date, 15);
    doc.items = [
      {
        ...emptyItem(1800),
        description: "Website UI design",
        hsn: "998391",
        qty: 40,
        unit: "hrs",
        rate: 150_000,
      },
      {
        ...emptyItem(1800),
        description: "Logo and brand kit",
        hsn: "998391",
        qty: 1,
        unit: "job",
        rate: 2_500_000,
      },
    ];
    doc.terms = "TDS u/s 194J, if deducted, please share Form 16A.";
  }
  if (type === "bilty") {
    doc.seller = { ...doc.seller, name: "Sharma Traders" };
    doc.extra = {
      fromCity: "Pune",
      toCity: "Surat",
      vehicleNo: "MH 12 AB 1234",
      freightTerms: "toPay",
      packages: "24 cartons",
      weight: "1,200 kg",
    };
    doc.items = [
      {
        ...emptyItem(0),
        description: "Freight: furniture (24 cartons)",
        hsn: "9965",
        qty: 1,
        unit: "job",
        rate: 1_800_000,
      },
    ];
    doc.terms = "Goods carried at owner's risk.";
  }
  if (type === "ra_bill") {
    doc.seller = { ...doc.seller, name: "Shree Builders" };
    doc.buyer = { ...doc.buyer, name: "Patel Enterprises" };
    doc.extra = { workOrderNo: "WO/2026-27/0007", retentionBp: 500 };
    doc.terms = "Measurements as per joint site record dated " + date + ".";
    doc.items = [
      {
        ...emptyItem(1800),
        description: "Brick masonry in CM 1:6",
        hsn: "995411",
        qty: 45,
        prevQty: 120,
        unit: "cum",
        rate: 650_000,
      },
      {
        ...emptyItem(1800),
        description: "Internal plaster 12 mm",
        hsn: "995411",
        qty: 150,
        prevQty: 300,
        unit: "sq m",
        rate: 32_000,
      },
    ];
    doc.upi = undefined;
  }
  return doc;
}
