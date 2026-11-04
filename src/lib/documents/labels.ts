import type { Locale } from "../words";
import type { CopyLabel, DocType, PaymentMode } from "./types";

/**
 * Text printed on documents (preview, PDF and thermal print). Kept in lib/ so the PDF code
 * can use it without the UI. The language here can differ from the site language.
 */
export interface DocLabels {
  title: Record<DocType, string>;
  copy: Record<CopyLabel, string>;
  paymentMode: Record<PaymentMode, string>;
  number: Record<DocType, string>;
  date: string;
  from: string;
  billTo: string;
  shipTo: string;
  receivedFrom: string;
  gstin: string;
  state: string;
  phone: string;
  placeOfSupply: string;
  reverseCharge: string;
  yes: string;
  no: string;
  dueDate: string;
  validTill: string;
  refInvoiceNo: string;
  refInvoiceDate: string;
  reason: string;
  vehicleNo: string;
  transporter: string;
  paymentModeLabel: string;
  paymentRef: string;
  colNo: string;
  colItem: string;
  colHsn: string;
  colQty: string;
  colRate: string;
  colDisc: string;
  colTaxable: string;
  colGst: string;
  colAmount: string;
  taxable: string;
  cgst: string;
  sgst: string;
  igst: string;
  roundOff: string;
  total: string;
  totalReceived: string;
  inWords: string;
  taxSummary: string;
  bank: string;
  bankName: string;
  accountNo: string;
  ifsc: string;
  branch: string;
  scanToPay: string;
  notes: string;
  terms: string;
  forSeller: string;
  signatory: string;
  receiverSign: string;
  compositionDeclaration: string;
  computerGenerated: string;
  page: string;
  of: string;
  role: Record<
    "seller" | "buyer" | "vendor" | "contractor" | "client" | "consignor" | "consignee",
    string
  >;
  deliveryDate: string;
  currency: string;
  exchangeRate: string;
  lutNumber: string;
  portOfLoading: string;
  destinationCountry: string;
  tdsBp: string;
  retentionBp: string;
  workOrderNo: string;
  fromCity: string;
  toCity: string;
  freightTerms: string;
  freight: Record<"paid" | "toPay" | "toBeBilled", string>;
  packages: string;
  weight: string;
  lessTds: string;
  lessRetention: string;
  netPayable: string;
  inrValue: string;
  lutNote: string;
  rcmNote: string;
  colPrevQty: string;
  colCumQty: string;
}

export const DOC_LABELS: Record<Locale, DocLabels> = {
  en: {
    title: {
      invoice: "TAX INVOICE",
      bill_of_supply: "BILL OF SUPPLY",
      challan: "DELIVERY CHALLAN",
      credit_note: "CREDIT NOTE",
      debit_note: "DEBIT NOTE",
      quotation: "QUOTATION",
      estimate: "ESTIMATE",
      proforma: "PROFORMA INVOICE",
      cash_memo: "CASH MEMO",
      receipt: "PAYMENT RECEIPT",
      purchase_order: "PURCHASE ORDER",
      work_order: "WORK ORDER",
      export_invoice: "EXPORT INVOICE",
      freelancer_invoice: "INVOICE",
      bilty: "LORRY RECEIPT (BILTY)",
      ra_bill: "RUNNING ACCOUNT BILL",
    },
    copy: {
      original: "ORIGINAL FOR RECIPIENT",
      duplicate: "DUPLICATE FOR TRANSPORTER",
      triplicate: "TRIPLICATE FOR SUPPLIER",
    },
    paymentMode: {
      cash: "Cash",
      upi: "UPI",
      bank: "Bank transfer",
      cheque: "Cheque",
      card: "Card",
    },
    number: {
      invoice: "Invoice No.",
      bill_of_supply: "Bill No.",
      challan: "Challan No.",
      credit_note: "Credit Note No.",
      debit_note: "Debit Note No.",
      quotation: "Quotation No.",
      estimate: "Estimate No.",
      proforma: "Proforma No.",
      cash_memo: "Memo No.",
      receipt: "Receipt No.",
      purchase_order: "PO No.",
      work_order: "WO No.",
      export_invoice: "Invoice No.",
      freelancer_invoice: "Invoice No.",
      bilty: "LR No.",
      ra_bill: "RA Bill No.",
    },
    date: "Date",
    from: "From",
    billTo: "Bill to",
    shipTo: "Ship to",
    receivedFrom: "Received from",
    gstin: "GSTIN",
    state: "State",
    phone: "Phone",
    placeOfSupply: "Place of supply",
    reverseCharge: "Reverse charge",
    yes: "Yes",
    no: "No",
    dueDate: "Due date",
    validTill: "Valid till",
    refInvoiceNo: "Against invoice",
    refInvoiceDate: "Invoice date",
    reason: "Reason",
    vehicleNo: "Vehicle no.",
    transporter: "Transporter",
    paymentModeLabel: "Payment mode",
    paymentRef: "Reference no.",
    colNo: "#",
    colItem: "Item / Description",
    colHsn: "HSN/SAC",
    colQty: "Qty",
    colRate: "Rate",
    colDisc: "Disc.",
    colTaxable: "Taxable",
    colGst: "GST",
    colAmount: "Amount",
    taxable: "Taxable value",
    cgst: "CGST",
    sgst: "SGST",
    igst: "IGST",
    roundOff: "Round off",
    total: "Total",
    totalReceived: "Amount received",
    inWords: "Amount in words",
    taxSummary: "Tax summary",
    bank: "Bank details",
    bankName: "Bank",
    accountNo: "A/c no.",
    ifsc: "IFSC",
    branch: "Branch",
    scanToPay: "Scan to pay with any UPI app",
    notes: "Notes",
    terms: "Terms & conditions",
    forSeller: "For",
    signatory: "Authorised signatory",
    receiverSign: "Receiver's signature",
    compositionDeclaration: "Composition taxable person, not eligible to collect tax on supplies.",
    computerGenerated: "This is a computer-generated document.",
    page: "Page",
    of: "of",
    role: {
      seller: "From",
      buyer: "Buyer",
      vendor: "Vendor",
      contractor: "Contractor",
      client: "Client",
      consignor: "Consignor",
      consignee: "Consignee",
    },
    deliveryDate: "Delivery by",
    currency: "Currency",
    exchangeRate: "Exchange rate",
    lutNumber: "LUT / ARN",
    portOfLoading: "Port of loading",
    destinationCountry: "Country of destination",
    tdsBp: "TDS",
    retentionBp: "Retention",
    workOrderNo: "Work order no.",
    fromCity: "From",
    toCity: "To",
    freightTerms: "Freight",
    freight: { paid: "Paid", toPay: "To pay", toBeBilled: "To be billed" },
    packages: "Packages",
    weight: "Weight",
    lessTds: "Less: TDS",
    lessRetention: "Less: retention money",
    netPayable: "Net payable",
    inrValue: "Value in INR",
    lutNote: "Supply meant for export under LUT without payment of IGST.",
    rcmNote: "GST on freight, if applicable, is payable under reverse charge by the recipient.",
    colPrevQty: "Prev.",
    colCumQty: "Cum.",
  },
  hi: {
    title: {
      invoice: "टैक्स इनवॉइस",
      bill_of_supply: "बिल ऑफ़ सप्लाई",
      challan: "डिलीवरी चालान",
      credit_note: "क्रेडिट नोट",
      debit_note: "डेबिट नोट",
      quotation: "कोटेशन",
      estimate: "एस्टीमेट",
      proforma: "प्रोफ़ॉर्मा इनवॉइस",
      cash_memo: "कैश मेमो",
      receipt: "भुगतान रसीद",
      purchase_order: "पर्चेज़ ऑर्डर",
      work_order: "वर्क ऑर्डर",
      export_invoice: "एक्सपोर्ट इनवॉइस",
      freelancer_invoice: "इनवॉइस",
      bilty: "बिल्टी (लॉरी रसीद)",
      ra_bill: "रनिंग अकाउंट बिल",
    },
    copy: {
      original: "मूल प्रति (प्राप्तकर्ता के लिए)",
      duplicate: "द्वितीय प्रति (ट्रांसपोर्टर के लिए)",
      triplicate: "तृतीय प्रति (आपूर्तिकर्ता के लिए)",
    },
    paymentMode: { cash: "नकद", upi: "UPI", bank: "बैंक ट्रांसफ़र", cheque: "चेक", card: "कार्ड" },
    number: {
      invoice: "इनवॉइस नं.",
      bill_of_supply: "बिल नं.",
      challan: "चालान नं.",
      credit_note: "क्रेडिट नोट नं.",
      debit_note: "डेबिट नोट नं.",
      quotation: "कोटेशन नं.",
      estimate: "एस्टीमेट नं.",
      proforma: "प्रोफ़ॉर्मा नं.",
      cash_memo: "मेमो नं.",
      receipt: "रसीद नं.",
      purchase_order: "PO नं.",
      work_order: "WO नं.",
      export_invoice: "इनवॉइस नं.",
      freelancer_invoice: "इनवॉइस नं.",
      bilty: "LR नं.",
      ra_bill: "RA बिल नं.",
    },
    date: "तारीख",
    from: "विक्रेता",
    billTo: "ख़रीदार",
    shipTo: "माल भेजने का पता",
    receivedFrom: "किससे प्राप्त",
    gstin: "GSTIN",
    state: "राज्य",
    phone: "फ़ोन",
    placeOfSupply: "सप्लाई का स्थान",
    reverseCharge: "रिवर्स चार्ज",
    yes: "हाँ",
    no: "नहीं",
    dueDate: "भुगतान की तारीख",
    validTill: "मान्य तक",
    refInvoiceNo: "इनवॉइस के बदले",
    refInvoiceDate: "इनवॉइस तारीख",
    reason: "कारण",
    vehicleNo: "गाड़ी नं.",
    transporter: "ट्रांसपोर्टर",
    paymentModeLabel: "भुगतान का तरीका",
    paymentRef: "रेफ़रेंस नं.",
    colNo: "क्र.",
    colItem: "सामान / विवरण",
    colHsn: "HSN/SAC",
    colQty: "मात्रा",
    colRate: "दर",
    colDisc: "छूट",
    colTaxable: "कर योग्य",
    colGst: "GST",
    colAmount: "राशि",
    taxable: "कर योग्य मूल्य",
    cgst: "CGST",
    sgst: "SGST",
    igst: "IGST",
    roundOff: "राउंड ऑफ़",
    total: "कुल",
    totalReceived: "प्राप्त राशि",
    inWords: "राशि शब्दों में",
    taxSummary: "टैक्स सारांश",
    bank: "बैंक विवरण",
    bankName: "बैंक",
    accountNo: "खाता नं.",
    ifsc: "IFSC",
    branch: "शाखा",
    scanToPay: "किसी भी UPI ऐप से स्कैन करके भुगतान करें",
    notes: "नोट",
    terms: "नियम और शर्तें",
    forSeller: "कृते",
    signatory: "अधिकृत हस्ताक्षरकर्ता",
    receiverSign: "प्राप्तकर्ता के हस्ताक्षर",
    compositionDeclaration: "कंपोज़िशन करदाता, सप्लाई पर टैक्स वसूलने के पात्र नहीं।",
    computerGenerated: "यह कंप्यूटर से बना दस्तावेज़ है।",
    page: "पेज",
    of: "में से",
    role: {
      seller: "विक्रेता",
      buyer: "ख़रीदार",
      vendor: "सप्लायर",
      contractor: "ठेकेदार",
      client: "ग्राहक",
      consignor: "माल भेजने वाला",
      consignee: "माल पाने वाला",
    },
    deliveryDate: "डिलीवरी तक",
    currency: "मुद्रा",
    exchangeRate: "विनिमय दर",
    lutNumber: "LUT / ARN",
    portOfLoading: "लदान का बंदरगाह",
    destinationCountry: "गंतव्य देश",
    tdsBp: "TDS",
    retentionBp: "रिटेंशन",
    workOrderNo: "वर्क ऑर्डर नं.",
    fromCity: "से",
    toCity: "तक",
    freightTerms: "भाड़ा",
    freight: { paid: "पेड", toPay: "टू पे", toBeBilled: "बिल होगा" },
    packages: "पैकेज",
    weight: "वज़न",
    lessTds: "घटाएँ: TDS",
    lessRetention: "घटाएँ: रिटेंशन राशि",
    netPayable: "शुद्ध देय",
    inrValue: "INR में मूल्य",
    lutNote: "LUT के तहत बिना IGST भुगतान के निर्यात हेतु सप्लाई।",
    rcmNote: "भाड़े पर GST, अगर लागू हो, प्राप्तकर्ता रिवर्स चार्ज में देगा।",
    colPrevQty: "पिछला",
    colCumQty: "कुल",
  },
};

export const COPY_ORDER: readonly CopyLabel[] = ["original", "duplicate", "triplicate"];
