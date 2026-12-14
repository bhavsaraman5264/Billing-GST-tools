import type { IconName } from "../components/icons";
import type { DocType } from "../lib/documents/types";
import type { Locale } from "../lib/words";

/**
 * Tool catalog: the single source for navigation, home, category pages, search and related tools.
 * Tool names/descriptions are content, so they live here in both languages (not in i18n/*.json).
 */

export type CategoryId = "documents" | "gst" | "business" | "tax" | "everyday" | "hr";
export type Priority = "L" | "P2" | "P3";

type Text = Record<Locale, string>;

export interface Category {
  id: CategoryId;
  path: string;
  icon: IconName;
  name: Text;
  short: Text;
  description: Text;
}

export interface Tool {
  id: string;
  /** URL path without the locale prefix. */
  path: string;
  category: CategoryId;
  icon: IconName;
  priority: Priority;
  /** Built and usable now. */
  live: boolean;
  /**
   * Built, but not shown anywhere for now: no page, list, search entry or link. The code and
   * page copy stay, so setting this back to false brings the tool back.
   */
  hidden?: boolean;
  popular?: boolean;
  name: Text;
  /** Name for small tiles (phone app Home), when `name` is long. */
  short?: Text;
  description: Text;
  /** Extra search terms (English, Hinglish and Hindi). */
  keywords: string;
}

export const CATEGORIES: readonly Category[] = [
  {
    id: "documents",
    path: "/billing-documents",
    icon: "invoice",
    name: { en: "Bills & invoices", hi: "बिल और इनवॉइस" },
    short: { en: "Bills", hi: "बिल" },
    description: {
      en: "GST invoices, quotations, challans, notes and receipts. A4, A5 or thermal print, with UPI QR and Hindi.",
      hi: "GST इनवॉइस, कोटेशन, चालान, नोट और रसीद। A4, A5 या थर्मल प्रिंट, UPI QR और हिंदी के साथ।",
    },
  },
  {
    id: "gst",
    path: "/gst-tools",
    icon: "percent",
    name: { en: "GST tools", hi: "GST टूल्स" },
    short: { en: "GST", hi: "GST" },
    description: {
      en: "GST 2.0 calculators, GSTIN checks, HSN rates, due dates and compliance checkers.",
      hi: "GST 2.0 कैलकुलेटर, GSTIN जाँच, HSN दरें, ड्यू डेट और कंप्लायंस चेकर।",
    },
  },
  {
    id: "business",
    path: "/business-calculators",
    icon: "calculator",
    name: { en: "Business calculators", hi: "बिज़नेस कैलकुलेटर" },
    short: { en: "Business", hi: "बिज़नेस" },
    description: {
      en: "UPI payment QR, profit margin, markup, discount, loan EMI, break-even and depreciation calculators for shops and small businesses.",
      hi: "दुकान और छोटे व्यापार के लिए UPI पेमेंट QR, प्रॉफ़िट मार्जिन, मार्कअप, डिस्काउंट, लोन EMI, ब्रेक-ईवन और डेप्रिसिएशन कैलकुलेटर।",
    },
  },
  {
    id: "tax",
    path: "/income-tax-calculators",
    icon: "fileCheck",
    name: { en: "Income tax", hi: "इनकम टैक्स" },
    short: { en: "Tax", hi: "टैक्स" },
    description: {
      en: "Income tax for 2026-27 under the old and new regimes, HRA exemption and advance tax instalments with interest.",
      hi: "2026-27 का इनकम टैक्स पुरानी और नई व्यवस्था में, HRA छूट और एडवांस टैक्स की किस्तें ब्याज के साथ।",
    },
  },
  {
    id: "everyday",
    path: "/everyday-calculators",
    icon: "wallet",
    name: { en: "Everyday calculators", hi: "रोज़मर्रा के कैलकुलेटर" },
    short: { en: "Everyday", hi: "रोज़मर्रा" },
    description: {
      en: "Split a bill, price a shopping list, SIP, FD, RD and PPF returns, byaj, percentages, age and dates.",
      hi: "बिल बाँटें, खरीदारी की लिस्ट का हिसाब, SIP, FD, RD और PPF रिटर्न, ब्याज, प्रतिशत, उम्र और तारीखें।",
    },
  },
  {
    id: "hr",
    path: "/hr-payroll",
    icon: "idCard",
    name: { en: "HR & Payroll", hi: "HR और पेरोल" },
    short: { en: "HR", hi: "HR" },
    description: {
      en: "Salary slips, CTC to in-hand salary, gratuity and PF calculators. PDF in English or Hindi.",
      hi: "सैलरी स्लिप, CTC से इन-हैंड सैलरी, ग्रेच्युटी और PF कैलकुलेटर। हिंदी या अंग्रेज़ी में PDF।",
    },
  },
];

/** Every tool, including hidden ones. Use TOOLS everywhere else. */
const CATALOG: readonly Tool[] = [
  // ---------- A. Bills & invoices ----------
  {
    id: "invoice",
    path: "/gst-invoice-generator",
    category: "documents",
    icon: "invoice",
    priority: "L",
    live: true,
    popular: true,
    name: { en: "GST Invoice Generator", hi: "GST इनवॉइस जनरेटर" },
    short: { en: "GST Invoice", hi: "GST इनवॉइस" },
    description: {
      en: "Tax invoice with automatic CGST/SGST or IGST, HSN codes and a UPI QR.",
      hi: "अपने आप CGST/SGST या IGST, HSN कोड और UPI QR के साथ टैक्स इनवॉइस।",
    },
    keywords: "tax invoice bill gst bill format kar bijak बिल इनवॉइस",
  },
  {
    id: "bill-of-supply",
    path: "/bill-of-supply",
    category: "documents",
    icon: "receipt",
    priority: "L",
    live: true,
    name: { en: "Bill of Supply / Non-GST Bill", hi: "बिल ऑफ़ सप्लाई / बिना GST बिल" },
    short: { en: "Bill of Supply", hi: "बिल ऑफ़ सप्लाई" },
    description: {
      en: "For composition dealers, exempt goods and unregistered sellers. No tax shown.",
      hi: "कंपोज़िशन डीलर, छूट वाले सामान और बिना रजिस्ट्रेशन वाले विक्रेताओं के लिए।",
    },
    keywords: "composition non gst bill exempt bina gst",
  },
  {
    id: "challan",
    path: "/delivery-challan",
    category: "documents",
    icon: "truck",
    priority: "L",
    live: true,
    popular: true,
    name: { en: "Delivery Challan", hi: "डिलीवरी चालान" },
    description: {
      en: "Send goods without a sale: job work, approval, branch transfer. Vehicle number included.",
      hi: "बिना बिक्री माल भेजें: जॉब वर्क, अप्रूवल, ब्रांच ट्रांसफ़र। गाड़ी नंबर के साथ।",
    },
    keywords: "challan dc job work dispatch chalan चालान",
  },
  {
    id: "credit-note",
    path: "/credit-note",
    category: "documents",
    icon: "fileMinus",
    priority: "L",
    live: true,
    name: { en: "Credit Note", hi: "क्रेडिट नोट" },
    description: {
      en: "Reduce an earlier invoice for returns, discounts or a lower price.",
      hi: "माल वापसी, छूट या कम दाम पर पुराने इनवॉइस की राशि घटाएँ।",
    },
    keywords: "credit note sales return cn",
  },
  {
    id: "debit-note",
    path: "/debit-note",
    category: "documents",
    icon: "filePlus",
    priority: "L",
    live: true,
    name: { en: "Debit Note", hi: "डेबिट नोट" },
    description: {
      en: "Increase an earlier invoice when the price or quantity goes up.",
      hi: "दाम या मात्रा बढ़ने पर पुराने इनवॉइस की राशि बढ़ाएँ।",
    },
    keywords: "debit note dn purchase return",
  },
  {
    id: "quotation",
    path: "/quotation-generator",
    category: "documents",
    icon: "clipboard",
    priority: "L",
    live: true,
    popular: true,
    name: { en: "Quotation Generator", hi: "कोटेशन जनरेटर" },
    short: { en: "Quotation", hi: "कोटेशन" },
    description: {
      en: "Send a price quote with validity date, then turn it into an invoice in one click.",
      hi: "वैधता तारीख के साथ भाव भेजें, फिर एक क्लिक में इनवॉइस बनाएँ।",
    },
    keywords: "quotation quote format price bhav कोटेशन",
  },
  {
    id: "estimate",
    path: "/estimate-generator",
    category: "documents",
    icon: "calculator",
    priority: "L",
    live: true,
    name: { en: "Estimate Generator", hi: "एस्टीमेट जनरेटर" },
    short: { en: "Estimate", hi: "एस्टीमेट" },
    description: {
      en: "Rough cost estimate for a job or project, with or without GST.",
      hi: "किसी काम या प्रोजेक्ट का अनुमानित खर्च, GST के साथ या बिना।",
    },
    keywords: "estimate kharcha anuman cost",
  },
  {
    id: "proforma",
    path: "/proforma-invoice",
    category: "documents",
    icon: "fileCheck",
    priority: "L",
    live: true,
    name: { en: "Proforma Invoice", hi: "प्रोफ़ॉर्मा इनवॉइस" },
    description: {
      en: "Advance bill for payment or bank and import paperwork before the real invoice.",
      hi: "असली इनवॉइस से पहले एडवांस पेमेंट या बैंक/इम्पोर्ट कागज़ के लिए बिल।",
    },
    keywords: "proforma pi advance",
  },
  {
    id: "cash-memo",
    path: "/cash-memo",
    category: "documents",
    icon: "wallet",
    priority: "L",
    live: true,
    name: { en: "Cash Memo", hi: "कैश मेमो" },
    description: {
      en: "Quick retail bill for cash sales. Prints well on thermal printers.",
      hi: "नकद बिक्री के लिए तुरंत बनने वाला बिल। थर्मल प्रिंटर पर बढ़िया।",
    },
    keywords: "cash memo retail bill shop dukan कैश मेमो",
  },
  {
    id: "receipt",
    path: "/payment-receipt",
    category: "documents",
    icon: "banknote",
    priority: "L",
    live: true,
    popular: true,
    name: { en: "Payment Receipt", hi: "पेमेंट रसीद" },
    description: {
      en: "Proof of money received by cash, UPI, bank or cheque, against an invoice.",
      hi: "नकद, UPI, बैंक या चेक से मिले भुगतान का सबूत।",
    },
    keywords: "receipt rasid payment received रसीद",
  },
  {
    id: "purchase-order",
    path: "/purchase-order",
    category: "documents",
    icon: "cart",
    priority: "P2",
    live: true,
    name: { en: "Purchase Order", hi: "पर्चेज़ ऑर्डर" },
    description: {
      en: "Order goods from a supplier with agreed rates.",
      hi: "तय दाम पर सप्लायर से माल मँगाएँ।",
    },
    keywords: "po purchase order",
  },
  {
    id: "work-order",
    path: "/work-order",
    category: "documents",
    icon: "wrench",
    priority: "P2",
    live: true,
    name: { en: "Work Order", hi: "वर्क ऑर्डर" },
    description: {
      en: "Give a job to a contractor with scope and rates.",
      hi: "काम और दाम के साथ ठेकेदार को काम दें।",
    },
    keywords: "work order contractor",
  },
  {
    id: "export-invoice",
    path: "/export-invoice",
    category: "documents",
    icon: "globe",
    priority: "P2",
    live: true,
    name: { en: "Export Invoice (LUT)", hi: "एक्सपोर्ट इनवॉइस (LUT)" },
    short: { en: "Export Invoice", hi: "एक्सपोर्ट इनवॉइस" },
    description: {
      en: "Invoice in USD/EUR with INR value, under LUT without IGST.",
      hi: "USD/EUR और INR मूल्य के साथ, LUT के तहत बिना IGST।",
    },
    keywords: "export lut usd foreign",
  },
  {
    id: "freelancer-invoice",
    path: "/freelancer-invoice",
    category: "documents",
    icon: "user",
    priority: "P2",
    live: true,
    name: { en: "Freelancer Invoice", hi: "फ़्रीलांसर इनवॉइस" },
    description: {
      en: "Professional fee invoice with a TDS 194J note.",
      hi: "TDS 194J नोट के साथ प्रोफ़ेशनल फ़ीस इनवॉइस।",
    },
    keywords: "freelancer consultant tds 194j",
  },
  {
    id: "rent-receipt",
    path: "/rent-receipt",
    category: "documents",
    icon: "home",
    priority: "P2",
    live: true,
    name: { en: "Rent Receipt (HRA)", hi: "किराया रसीद (HRA)" },
    short: { en: "Rent Receipt", hi: "किराया रसीद" },
    description: {
      en: "Monthly rent receipts for HRA claims.",
      hi: "HRA क्लेम के लिए मासिक किराया रसीद।",
    },
    keywords: "rent receipt hra kiraya",
  },
  {
    id: "bilty",
    path: "/transport-bilty",
    category: "documents",
    icon: "package",
    priority: "P3",
    live: true,
    name: { en: "Transport LR / Bilty", hi: "ट्रांसपोर्ट LR / बिल्टी" },
    short: { en: "LR / Bilty", hi: "LR / बिल्टी" },
    description: { en: "Lorry receipt for goods transport.", hi: "माल ढुलाई के लिए लॉरी रसीद।" },
    keywords: "lr bilty lorry receipt transport",
  },
  {
    id: "ra-bill",
    path: "/ra-bill",
    category: "documents",
    icon: "ruler",
    priority: "P3",
    live: true,
    name: { en: "Contractor RA Bill", hi: "ठेकेदार RA बिल" },
    short: { en: "RA Bill", hi: "RA बिल" },
    description: {
      en: "Running account bill for work done so far.",
      hi: "अब तक हुए काम का रनिंग अकाउंट बिल।",
    },
    keywords: "ra bill running account contractor",
  },

  // ---------- B. GST tools ----------
  {
    id: "gst-calculator",
    path: "/gst-calculator",
    category: "gst",
    icon: "percent",
    priority: "L",
    live: true,
    popular: true,
    name: { en: "GST Calculator", hi: "GST कैलकुलेटर" },
    description: {
      en: "Add or remove GST at GST 2.0 rates, with CGST, SGST and IGST breakup.",
      hi: "GST 2.0 दरों पर GST जोड़ें या घटाएँ, CGST, SGST और IGST के साथ।",
    },
    keywords: "gst calculator 18% 5% 40% jodna",
  },
  {
    id: "reverse-gst",
    path: "/reverse-gst-calculator",
    category: "gst",
    icon: "undo",
    priority: "L",
    live: true,
    popular: true,
    name: { en: "Reverse GST Calculator", hi: "रिवर्स GST कैलकुलेटर" },
    short: { en: "Reverse GST", hi: "रिवर्स GST" },
    description: {
      en: "Find the price before GST from an MRP or GST-inclusive amount.",
      hi: "MRP या GST सहित राशि से GST से पहले का दाम निकालें।",
    },
    keywords: "reverse gst inclusive mrp remove gst nikalna",
  },
  {
    id: "gstin-validator",
    path: "/gstin-validator",
    category: "gst",
    icon: "shieldCheck",
    priority: "L",
    live: true,
    popular: true,
    name: { en: "GSTIN Validator & State Code", hi: "GSTIN वैलिडेटर और स्टेट कोड" },
    short: { en: "GSTIN Check", hi: "GSTIN जाँच" },
    description: {
      en: "Check a GSTIN's format and checksum, and decode its state and PAN.",
      hi: "GSTIN का फ़ॉर्मेट और चेकसम जाँचें, और उसका राज्य व PAN देखें।",
    },
    keywords: "gstin check verify gst number state code pan",
  },
  {
    id: "amount-in-words",
    path: "/amount-in-words",
    category: "gst",
    icon: "type",
    priority: "L",
    live: true,
    name: { en: "Amount in Words", hi: "राशि शब्दों में" },
    description: {
      en: "Write any amount in words in lakh and crore, in English or Hindi.",
      hi: "कोई भी राशि लाख-करोड़ में, अंग्रेज़ी या हिंदी शब्दों में लिखें।",
    },
    keywords: "number to words rupees in words cheque shabdon",
  },
  {
    id: "hsn-finder",
    path: "/hsn-code-finder",
    category: "gst",
    icon: "hash",
    priority: "P2",
    live: true,
    name: { en: "HSN/SAC Rate Finder", hi: "HSN/SAC दर खोजें" },
    short: { en: "HSN Rates", hi: "HSN दरें" },
    description: {
      en: "Find the GST 2.0 rate for any HSN or SAC code.",
      hi: "किसी भी HSN या SAC कोड की GST 2.0 दर खोजें।",
    },
    keywords: "hsn sac code rate finder",
  },
  {
    id: "rate-comparison",
    path: "/gst-rate-comparison",
    category: "gst",
    icon: "compare",
    priority: "P2",
    live: true,
    name: { en: "Old vs New GST Rates", hi: "पुरानी बनाम नई GST दरें" },
    short: { en: "Old vs New Rates", hi: "पुरानी बनाम नई दरें" },
    description: {
      en: "See how an item's rate changed under GST 2.0.",
      hi: "GST 2.0 में किसी चीज़ की दर कैसे बदली।",
    },
    keywords: "old new gst rate change 2.0",
  },
  {
    id: "due-dates",
    path: "/gst-due-date-calendar",
    category: "gst",
    icon: "calendar",
    priority: "P2",
    live: true,
    name: { en: "GST Due-Date Calendar", hi: "GST ड्यू डेट कैलेंडर" },
    short: { en: "GST Due Dates", hi: "GST ड्यू डेट" },
    description: {
      en: "Return due dates you can add to your phone calendar.",
      hi: "रिटर्न की तारीखें, फ़ोन कैलेंडर में जोड़ें।",
    },
    keywords: "due date gstr1 gstr3b calendar",
  },
  {
    id: "late-fee",
    path: "/gst-late-fee-calculator",
    category: "gst",
    icon: "clock",
    priority: "P2",
    live: true,
    name: { en: "GST Late Fee Calculator", hi: "GST लेट फ़ीस कैलकुलेटर" },
    short: { en: "Late Fee", hi: "लेट फ़ीस" },
    description: {
      en: "Late fee for delayed GSTR-1 and GSTR-3B.",
      hi: "देर से भरे GSTR-1 और GSTR-3B की लेट फ़ीस।",
    },
    keywords: "late fee penalty",
  },
  {
    id: "gst-interest",
    path: "/gst-interest-calculator",
    category: "gst",
    icon: "trendingUp",
    priority: "P2",
    live: true,
    name: { en: "GST Interest Calculator", hi: "GST ब्याज कैलकुलेटर" },
    short: { en: "GST Interest", hi: "GST ब्याज" },
    description: {
      en: "Interest on late GST payment, day by day.",
      hi: "देर से GST भुगतान पर दिन के हिसाब से ब्याज।",
    },
    keywords: "interest 18% late payment",
  },
  {
    id: "einvoice-check",
    path: "/e-invoice-applicability",
    category: "gst",
    icon: "zap",
    priority: "P2",
    live: true,
    name: { en: "E-invoice Applicability", hi: "ई-इनवॉइस लागू है या नहीं" },
    short: { en: "E-invoice Check", hi: "ई-इनवॉइस जाँच" },
    description: {
      en: "Check if e-invoicing applies to your turnover.",
      hi: "जाँचें कि आपके टर्नओवर पर ई-इनवॉइस लागू है या नहीं।",
    },
    keywords: "e invoice applicability turnover irn",
  },
  {
    id: "irp-30-day",
    path: "/irp-30-day-checker",
    category: "gst",
    icon: "timer",
    priority: "P2",
    live: true,
    name: { en: "IRP 30-day Reporting Checker", hi: "IRP 30-दिन रिपोर्टिंग चेकर" },
    short: { en: "IRP 30 Days", hi: "IRP 30 दिन" },
    description: {
      en: "Is your invoice still within the IRP reporting window?",
      hi: "क्या आपका इनवॉइस अभी IRP रिपोर्टिंग समय में है?",
    },
    keywords: "irp 30 day reporting",
  },
  {
    id: "time-bar",
    path: "/gst-time-limit-checker",
    category: "gst",
    icon: "hourglass",
    priority: "P2",
    live: true,
    name: { en: "GST Return 3-year Time Limit", hi: "GST रिटर्न 3-साल समय सीमा" },
    short: { en: "3-year Limit", hi: "3 साल की सीमा" },
    description: {
      en: "Check if a return period is past the 3-year limit.",
      hi: "जाँचें कि रिटर्न 3 साल की सीमा पार कर चुका है या नहीं।",
    },
    keywords: "time bar 3 year return",
  },
  {
    id: "eway-validity",
    path: "/eway-bill-validity",
    category: "gst",
    icon: "route",
    priority: "P3",
    live: true,
    name: { en: "E-way Bill Validity", hi: "ई-वे बिल वैधता" },
    short: { en: "E-way Validity", hi: "ई-वे बिल वैधता" },
    description: {
      en: "Validity days from distance and vehicle type.",
      hi: "दूरी और गाड़ी के हिसाब से वैधता के दिन।",
    },
    keywords: "eway bill validity distance",
  },
  {
    id: "gstr1-3b",
    path: "/gstr1-vs-gstr3b",
    category: "gst",
    icon: "layers",
    priority: "P3",
    live: true,
    name: { en: "GSTR-1 vs GSTR-3B Reconciler", hi: "GSTR-1 बनाम GSTR-3B मिलान" },
    short: { en: "GSTR-1 vs 3B", hi: "GSTR-1 बनाम 3B" },
    description: {
      en: "Spot gaps between outward supplies and tax paid.",
      hi: "बिक्री और भरे गए टैक्स में अंतर पकड़ें।",
    },
    keywords: "reconcile gstr1 gstr3b mismatch",
  },
  {
    id: "gstr2b-match",
    path: "/gstr2b-matcher",
    category: "gst",
    icon: "link",
    priority: "P3",
    live: true,
    name: { en: "GSTR-2B vs Purchase Matcher", hi: "GSTR-2B बनाम खरीद मिलान" },
    short: { en: "GSTR-2B Match", hi: "GSTR-2B मिलान" },
    description: {
      en: "Match your purchase register with GSTR-2B for ITC.",
      hi: "ITC के लिए खरीद रजिस्टर को GSTR-2B से मिलाएँ।",
    },
    keywords: "gstr2b itc purchase match",
  },

  // ---------- Business calculators ----------
  {
    id: "upi-qr",
    path: "/upi-qr-code-generator",
    category: "business",
    icon: "qr",
    priority: "P2",
    live: true,
    name: { en: "UPI QR Code Generator", hi: "UPI QR कोड जनरेटर" },
    short: { en: "UPI QR", hi: "UPI QR" },
    description: {
      en: "Payment QR for your UPI ID, with a fixed amount if you like. Download or print a Scan & Pay card.",
      hi: "अपनी UPI ID का पेमेंट QR, चाहें तो तय रकम के साथ। Scan & Pay कार्ड डाउनलोड या प्रिंट करें।",
    },
    keywords: "upi qr code generator payment qr scan and pay bhim phonepe gpay paytm qr banaye",
  },
  {
    id: "profit-margin",
    path: "/profit-margin-calculator",
    category: "business",
    icon: "trendingUp",
    priority: "P2",
    live: true,
    name: { en: "Profit Margin Calculator", hi: "प्रॉफ़िट मार्जिन कैलकुलेटर" },
    short: { en: "Profit Margin", hi: "प्रॉफ़िट मार्जिन" },
    description: {
      en: "Profit, margin and markup from cost and selling price, or the price for the margin you want.",
      hi: "लागत और बिक्री मूल्य से मुनाफ़ा, मार्जिन और मार्कअप, या चाहे गए मार्जिन के लिए कीमत।",
    },
    keywords: "profit margin calculator munafa margin percentage selling price cost price labh",
  },
  {
    id: "markup",
    path: "/markup-calculator",
    category: "business",
    icon: "tag",
    priority: "P2",
    live: true,
    name: { en: "Markup Calculator", hi: "मार्कअप कैलकुलेटर" },
    short: { en: "Markup", hi: "मार्कअप" },
    description: {
      en: "Add a markup % to your cost to get the selling price, with GST, and see the real margin.",
      hi: "लागत पर मार्कअप % जोड़कर बिक्री मूल्य निकालें, GST के साथ, और असली मार्जिन देखें।",
    },
    keywords: "markup calculator markup percentage cost plus pricing selling price",
  },
  {
    id: "discount",
    path: "/discount-calculator",
    category: "business",
    icon: "percent",
    priority: "P2",
    live: true,
    name: { en: "Discount Calculator", hi: "डिस्काउंट कैलकुलेटर" },
    short: { en: "Discount", hi: "डिस्काउंट" },
    description: {
      en: "Price after a discount, including double discounts like 10+5%, or the discount % between two prices.",
      hi: "डिस्काउंट के बाद कीमत, 10+5% जैसे डबल डिस्काउंट के साथ, या दो कीमतों के बीच डिस्काउंट %।",
    },
    keywords: "discount calculator chhoot price after discount percentage off sale mrp",
  },
  {
    id: "emi",
    path: "/emi-calculator",
    category: "business",
    icon: "banknote",
    priority: "P2",
    live: true,
    name: { en: "EMI Calculator", hi: "EMI कैलकुलेटर" },
    short: { en: "EMI", hi: "EMI" },
    description: {
      en: "Monthly EMI, total interest and a month-by-month schedule for business, home or personal loans.",
      hi: "बिज़नेस, होम या पर्सनल लोन की मासिक EMI, कुल ब्याज और महीने-दर-महीने शेड्यूल।",
    },
    keywords: "emi calculator business loan home loan personal loan kist byaj interest schedule",
  },
  {
    id: "break-even",
    path: "/break-even-calculator",
    category: "business",
    icon: "compare",
    priority: "P2",
    live: true,
    name: { en: "Break-even Calculator", hi: "ब्रेक-ईवन कैलकुलेटर" },
    short: { en: "Break-even", hi: "ब्रेक-ईवन" },
    description: {
      en: "How many units or how much sales cover your fixed costs, and what you need for a profit target.",
      hi: "कितनी यूनिट या कितनी बिक्री से आपकी फ़िक्स्ड लागत निकलेगी, और मुनाफ़े के लक्ष्य के लिए कितनी चाहिए।",
    },
    keywords: "break even calculator no profit no loss units contribution margin fixed cost",
  },
  {
    id: "depreciation",
    path: "/depreciation-calculator",
    category: "business",
    icon: "trendingDown",
    priority: "P2",
    live: true,
    name: { en: "Depreciation Calculator", hi: "डेप्रिसिएशन कैलकुलेटर" },
    short: { en: "Depreciation", hi: "डेप्रिसिएशन" },
    description: {
      en: "Straight-line and written-down value depreciation, year by year, with Income-tax rates.",
      hi: "स्ट्रेट-लाइन और WDV डेप्रिसिएशन (मूल्यह्रास), साल-दर-साल, इनकम टैक्स दरों के साथ।",
    },
    keywords: "depreciation calculator slm wdv income tax rates mulyahras asset",
  },

  // ---------- C. HR & payroll ----------
  {
    id: "salary-slip",
    path: "/salary-slip",
    category: "hr",
    icon: "idCard",
    priority: "P2",
    live: true,
    name: { en: "Salary Slip", hi: "सैलरी स्लिप" },
    description: {
      en: "Payslip as per the new labour codes.",
      hi: "नए लेबर कोड के हिसाब से सैलरी स्लिप।",
    },
    keywords: "salary slip payslip vetan",
  },
  {
    id: "offer-letter",
    path: "/offer-letter",
    category: "hr",
    icon: "fileCheck",
    priority: "P2",
    live: true,
    hidden: true, // HR letters: hidden 2026-11-23, may come back later
    name: { en: "Offer Letter", hi: "ऑफ़र लेटर" },
    description: {
      en: "Job offer with CTC breakup and acceptance section.",
      hi: "CTC ब्योरे और स्वीकृति वाला नौकरी का ऑफ़र लेटर।",
    },
    keywords: "offer letter job offer ctc naukri ऑफ़र लेटर",
  },
  {
    id: "appointment-letter",
    path: "/appointment-letter",
    category: "hr",
    icon: "clipboard",
    priority: "P2",
    live: true,
    hidden: true, // HR letters: hidden 2026-11-23, may come back later
    name: { en: "Appointment Letter", hi: "नियुक्ति पत्र" },
    description: {
      en: "Joining letter with salary and employment terms.",
      hi: "वेतन और नौकरी की शर्तों वाला नियुक्ति पत्र।",
    },
    keywords: "appointment letter joining letter niyukti patra नियुक्ति पत्र",
  },
  {
    id: "experience-letter",
    path: "/experience-letter",
    category: "hr",
    icon: "shieldCheck",
    priority: "P2",
    live: true,
    hidden: true, // HR letters: hidden 2026-11-23, may come back later
    name: { en: "Experience Letter", hi: "अनुभव प्रमाण पत्र" },
    description: {
      en: "Work experience certificate with service length.",
      hi: "सेवा अवधि के साथ कार्य अनुभव प्रमाण पत्र।",
    },
    keywords: "experience letter certificate service anubhav praman patra अनुभव प्रमाण पत्र",
  },
  {
    id: "relieving-letter",
    path: "/relieving-letter",
    category: "hr",
    icon: "undo",
    priority: "P2",
    live: true,
    hidden: true, // HR letters: hidden 2026-11-23, may come back later
    name: { en: "Relieving Letter", hi: "कार्यमुक्ति पत्र" },
    description: {
      en: "Confirms an employee's exit and last working day.",
      hi: "कर्मचारी के जाने और आखिरी कार्य दिवस की पुष्टि।",
    },
    keywords: "relieving letter resignation acceptance exit karyamukti कार्यमुक्ति पत्र",
  },
  {
    id: "salary-certificate",
    path: "/salary-certificate",
    category: "hr",
    icon: "banknote",
    priority: "P2",
    live: true,
    hidden: true, // HR letters: hidden 2026-11-23, may come back later
    name: { en: "Salary Certificate", hi: "वेतन प्रमाण पत्र" },
    description: {
      en: "Salary proof for bank loans, visas and rentals.",
      hi: "बैंक लोन, वीज़ा और किराये के लिए वेतन का प्रमाण।",
    },
    keywords: "salary certificate income proof loan vetan praman patra वेतन प्रमाण पत्र",
  },
  {
    id: "ctc-in-hand",
    path: "/ctc-to-in-hand-salary-calculator",
    category: "hr",
    icon: "wallet",
    priority: "P2",
    live: true,
    name: { en: "CTC to In-hand Salary Calculator", hi: "CTC से इन-हैंड सैलरी कैलकुलेटर" },
    short: { en: "CTC to In-hand", hi: "CTC से इन-हैंड" },
    description: {
      en: "Monthly take-home from CTC: basic, HRA, PF, ESI, professional tax and new-regime income tax.",
      hi: "CTC से हर महीने की इन-हैंड सैलरी: बेसिक, HRA, PF, ESI, प्रोफ़ेशनल टैक्स और नई रिजीम का इनकम टैक्स।",
    },
    keywords:
      "ctc to in hand salary calculator take home salary breakup new tax regime labour code tankhwah",
  },
  {
    id: "gratuity",
    path: "/gratuity-calculator",
    category: "hr",
    icon: "hourglass",
    priority: "P2",
    live: true,
    name: { en: "Gratuity Calculator", hi: "ग्रेच्युटी कैलकुलेटर" },
    short: { en: "Gratuity", hi: "ग्रेच्युटी" },
    description: {
      en: "Gratuity under the new labour codes: 15/26 formula, 5-year and 1-year (fixed-term) rules, ₹20 lakh limit.",
      hi: "नए लेबर कोड के तहत ग्रेच्युटी: 15/26 फ़ॉर्मूला, 5 साल और 1 साल (फ़िक्स्ड-टर्म) नियम, ₹20 लाख सीमा।",
    },
    keywords: "gratuity calculator 15/26 formula fixed term employee labour code 5 years",
  },
  {
    id: "pf",
    path: "/pf-calculator",
    category: "hr",
    icon: "shieldCheck",
    priority: "P2",
    live: true,
    name: { en: "PF Calculator", hi: "PF कैलकुलेटर" },
    short: { en: "PF", hi: "PF" },
    description: {
      en: "EPF contributions on the ₹25,000 wage ceiling, employer EPF and pension split, and your balance at retirement.",
      hi: "₹25,000 वेतन सीमा पर EPF योगदान, नियोक्ता का EPF और पेंशन हिस्सा, और रिटायरमेंट तक आपका बैलेंस।",
    },
    keywords: "pf calculator epf eps employer contribution provident fund retirement corpus 25000",
  },

  // ---------- E. Income tax ----------
  {
    id: "income-tax",
    path: "/income-tax-calculator",
    category: "tax",
    icon: "calculator",
    priority: "P2",
    live: true,
    popular: true,
    name: { en: "Income Tax Calculator 2026-27", hi: "इनकम टैक्स कैलकुलेटर 2026-27" },
    short: { en: "Income tax", hi: "इनकम टैक्स" },
    description: {
      en: "Old vs new regime side by side: tax, cess and surcharge for 2026-27, with 80C, 80D, HRA, NPS and home-loan deductions.",
      hi: "पुरानी और नई व्यवस्था आमने-सामने: 2026-27 का टैक्स, सेस और सरचार्ज, 80C, 80D, HRA, NPS और होम लोन कटौती के साथ।",
    },
    keywords:
      "income tax calculator old vs new regime 2026-27 tax slab 12 lakh rebate 87a 80c 80d salary itr aaykar",
  },
  {
    id: "hra",
    path: "/hra-calculator",
    category: "tax",
    icon: "home",
    priority: "P2",
    live: true,
    name: { en: "HRA Exemption Calculator", hi: "HRA छूट कैलकुलेटर" },
    short: { en: "HRA", hi: "HRA" },
    description: {
      en: "How much of your house rent allowance is tax-free: 50% in 8 cities from April 2026, 40% elsewhere.",
      hi: "आपके मकान किराया भत्ते का कितना हिस्सा टैक्स-फ़्री है: अप्रैल 2026 से 8 शहरों में 50%, बाकी जगह 40%।",
    },
    keywords:
      "hra calculator exemption house rent allowance metro bengaluru pune rent receipt 10(13a) kiraya",
  },
  {
    id: "advance-tax",
    path: "/advance-tax-calculator",
    category: "tax",
    icon: "calendar",
    priority: "P2",
    live: true,
    name: { en: "Advance Tax Calculator", hi: "एडवांस टैक्स कैलकुलेटर" },
    short: { en: "Advance tax", hi: "एडवांस टैक्स" },
    description: {
      en: "Advance tax instalments due on 15 June, September, December and March, and the interest on any shortfall.",
      hi: "15 जून, सितंबर, दिसंबर और मार्च की एडवांस टैक्स किस्तें, और कम भरने पर लगने वाला ब्याज।",
    },
    keywords:
      "advance tax calculator instalment due date 15 december 234c 425 interest shortfall presumptive",
  },

  // ---------- F. Everyday ----------
  {
    id: "bill-split",
    path: "/bill-split-calculator",
    category: "everyday",
    icon: "share",
    priority: "P2",
    live: true,
    popular: true,
    name: { en: "Bill Split Calculator", hi: "बिल बाँटने का कैलकुलेटर" },
    short: { en: "Split bill", hi: "बिल बाँटें" },
    description: {
      en: "Split a restaurant, trip or flat bill equally or by what each person had, and see who pays whom.",
      hi: "होटल, ट्रिप या फ़्लैट का बिल बराबर या हर किसी के खाए के हिसाब से बाँटें, और देखें कौन किसे कितना दे।",
    },
    keywords:
      "bill split calculator splitwise share expense trip restaurant hisab dosto ka kharcha batwara",
  },
  {
    id: "shopping-list",
    path: "/shopping-list-calculator",
    category: "everyday",
    icon: "cart",
    priority: "P2",
    live: true,
    popular: true,
    name: { en: "Shopping List Calculator", hi: "खरीदारी लिस्ट कैलकुलेटर" },
    short: { en: "Shopping", hi: "खरीदारी" },
    description: {
      en: "Price your monthly grocery list: 750 g at ₹40 a kg, 2 dozen at ₹5 a piece. Running total, budget and which pack is cheaper.",
      hi: "महीने की राशन लिस्ट का हिसाब: ₹40 किलो वाला 750 ग्राम, ₹5 वाले 2 दर्जन। कुल रकम, बजट और कौन-सा पैक सस्ता है।",
    },
    keywords:
      "shopping list calculator grocery kirana ration monthly budget price per kg gram rate calculator mall sabzi",
  },
  {
    id: "sip",
    path: "/sip-calculator",
    category: "everyday",
    icon: "trendingUp",
    priority: "P2",
    live: true,
    name: { en: "SIP Calculator", hi: "SIP कैलकुलेटर" },
    short: { en: "SIP", hi: "SIP" },
    description: {
      en: "What a monthly SIP or a lump sum could grow to, with a yearly step-up and a year-by-year table.",
      hi: "हर महीने की SIP या एकमुश्त निवेश कितना बढ़ सकता है, सालाना स्टेप-अप और साल-दर-साल टेबल के साथ।",
    },
    keywords: "sip calculator mutual fund monthly investment step up lumpsum returns compounding",
  },
  {
    id: "fd",
    path: "/fd-calculator",
    category: "everyday",
    icon: "banknote",
    priority: "P2",
    live: true,
    name: { en: "FD Calculator", hi: "FD कैलकुलेटर" },
    short: { en: "FD", hi: "FD" },
    description: {
      en: "Fixed deposit maturity amount and interest, compounded quarterly like most banks, or monthly to yearly.",
      hi: "फ़िक्स्ड डिपॉज़िट की मैच्योरिटी रकम और ब्याज, ज़्यादातर बैंकों की तरह तिमाही चक्रवृद्धि, या मासिक से सालाना।",
    },
    keywords: "fd calculator fixed deposit maturity interest bank sbi quarterly compounding",
  },
  {
    id: "rd",
    path: "/rd-calculator",
    category: "everyday",
    icon: "wallet",
    priority: "P2",
    live: true,
    name: { en: "RD Calculator", hi: "RD कैलकुलेटर" },
    short: { en: "RD", hi: "RD" },
    description: {
      en: "Recurring deposit maturity value for a monthly deposit, the way Indian banks and the post office compound it.",
      hi: "हर महीने जमा करने पर रेकरिंग डिपॉज़िट की मैच्योरिटी रकम, भारतीय बैंकों और डाकघर के तरीके से।",
    },
    keywords: "rd calculator recurring deposit monthly post office bank maturity",
  },
  {
    id: "ppf",
    path: "/ppf-calculator",
    category: "everyday",
    icon: "shieldCheck",
    priority: "P2",
    live: true,
    name: { en: "PPF Calculator", hi: "PPF कैलकुलेटर" },
    short: { en: "PPF", hi: "PPF" },
    description: {
      en: "Public Provident Fund balance after 15 years or more at 7.1%, with the yearly interest.",
      hi: "7.1% पर 15 या ज़्यादा साल बाद पब्लिक प्रोविडेंट फ़ंड का बैलेंस, हर साल के ब्याज के साथ।",
    },
    keywords: "ppf calculator public provident fund 7.1 15 years maturity tax free 80c",
  },
  {
    id: "interest",
    path: "/interest-calculator",
    category: "everyday",
    icon: "percent",
    priority: "P2",
    live: true,
    name: { en: "Interest (Byaj) Calculator", hi: "ब्याज कैलकुलेटर" },
    short: { en: "Byaj", hi: "ब्याज" },
    description: {
      en: "Simple or compound interest between two dates, at a yearly rate or ₹ per ₹100 per month.",
      hi: "दो तारीखों के बीच साधारण या चक्रवृद्धि ब्याज, सालाना दर या ₹100 पर महीने के ₹ के हिसाब से।",
    },
    keywords:
      "byaj calculator interest simple compound rupee per hundred monthly sood udhaar loan date to date",
  },
  {
    id: "percentage",
    path: "/percentage-calculator",
    category: "everyday",
    icon: "hash",
    priority: "P2",
    live: true,
    name: { en: "Percentage Calculator", hi: "प्रतिशत कैलकुलेटर" },
    short: { en: "Percent", hi: "प्रतिशत" },
    description: {
      en: "X% of a number, what percent one number is of another, percentage change, and adding or taking off a percent.",
      hi: "किसी संख्या का X%, एक संख्या दूसरी का कितना प्रतिशत, प्रतिशत बदलाव, और प्रतिशत जोड़ना या घटाना।",
    },
    keywords: "percentage calculator percent of increase decrease change marks pratishat",
  },
  {
    id: "age",
    path: "/age-calculator",
    category: "everyday",
    icon: "user",
    priority: "P2",
    live: true,
    name: { en: "Age Calculator", hi: "उम्र कैलकुलेटर" },
    short: { en: "Age", hi: "उम्र" },
    description: {
      en: "Exact age in years, months and days on any date, the day you were born, and days to your next birthday.",
      hi: "किसी भी तारीख पर सही उम्र साल, महीने और दिन में, जन्म का दिन, और अगले जन्मदिन तक कितने दिन।",
    },
    keywords: "age calculator date of birth dob years months days birthday umar janam tithi",
  },
  {
    id: "date-calculator",
    path: "/date-calculator",
    category: "everyday",
    icon: "clock",
    priority: "P2",
    live: true,
    name: { en: "Date Calculator", hi: "तारीख कैलकुलेटर" },
    short: { en: "Dates", hi: "तारीख" },
    description: {
      en: "Days between two dates (with or without Sundays), or a date plus or minus days, months and years.",
      hi: "दो तारीखों के बीच कितने दिन (रविवार के साथ या बिना), या किसी तारीख में दिन, महीने और साल जोड़ें या घटाएँ।",
    },
    keywords:
      "date calculator days between dates add days working days without sunday due date kitne din",
  },
];

/** The tools people can see and use (hidden ones left out). */
export const TOOLS: readonly Tool[] = CATALOG.filter((t) => !t.hidden);

export function toolById(id: string): Tool {
  const tool = TOOLS.find((t) => t.id === id);
  if (!tool) throw new Error(`Unknown tool id: ${id}`);
  return tool;
}

export function toolsIn(category: CategoryId): Tool[] {
  return TOOLS.filter((t) => t.category === category);
}

export function categoryById(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id)!;
}

/** Related tools: live tools in the same category first, then other live tools. */
export function relatedTools(id: string, limit = 3): Tool[] {
  const self = toolById(id);
  const others = TOOLS.filter((t) => t.id !== id && t.live);
  return [
    ...others.filter((t) => t.category === self.category),
    ...others.filter((t) => t.category !== self.category),
  ].slice(0, limit);
}

/** Which catalog tool hosts each document type. */
export const DOC_TOOL_IDS: Record<DocType, string> = {
  invoice: "invoice",
  bill_of_supply: "bill-of-supply",
  challan: "challan",
  credit_note: "credit-note",
  debit_note: "debit-note",
  quotation: "quotation",
  estimate: "estimate",
  proforma: "proforma",
  cash_memo: "cash-memo",
  receipt: "receipt",
  purchase_order: "purchase-order",
  work_order: "work-order",
  export_invoice: "export-invoice",
  freelancer_invoice: "freelancer-invoice",
  bilty: "bilty",
  ra_bill: "ra-bill",
};
