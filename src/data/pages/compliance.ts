import type { Locale } from "../../lib/words";
import type { ToolPageContent } from "./types";

/** The phone app build says "this app, on this phone" where the website says "this browser". */
const APP = import.meta.env.PUBLIC_APP === "1";

/** Page copy + the island's UI labels, per language. */
export interface CompliancePage {
  page: ToolPageContent;
  ui: Record<string, string>;
}

type Pages = Record<string, Record<Locale, CompliancePage>>;

const VERIFY_EN =
  "Rules and dates can change by government notification. Check the latest notification or ask your CA before acting on the result.";
const VERIFY_HI =
  "नियम और तारीखें सरकारी अधिसूचना से बदल सकती हैं। नतीजे पर अमल करने से पहले ताज़ा अधिसूचना देखें या अपने CA से पूछें।";

const COMMON_UI = {
  en: {
    today: "Today",
    result: "Result",
    days: "days",
    copy: "Copy",
    copied: "Copied!",
    invalid: "Please check this value.",
  },
  hi: {
    today: "आज",
    result: "नतीजा",
    days: "दिन",
    copy: "कॉपी",
    copied: "कॉपी हो गया!",
    invalid: "कृपया यह मान जाँचें।",
  },
};

function page(
  en: Omit<ToolPageContent, "limitations"> & { limitations?: string[] },
  hi: Omit<ToolPageContent, "limitations"> & { limitations?: string[] },
  uiEn: Record<string, string>,
  uiHi: Record<string, string>,
): Record<Locale, CompliancePage> {
  return {
    en: {
      page: { ...en, limitations: [...(en.limitations ?? []), VERIFY_EN] },
      ui: { ...COMMON_UI.en, ...uiEn },
    },
    hi: {
      page: { ...hi, limitations: [...(hi.limitations ?? []), VERIFY_HI] },
      ui: { ...COMMON_UI.hi, ...uiHi },
    },
  };
}

export const COMPLIANCE_PAGES: Pages = {
  "late-fee": page(
    {
      title: "GST Late Fee Calculator for GSTR-3B and GSTR-1 (with caps)",
      description:
        "Work out the GST late fee for a delayed GSTR-3B or GSTR-1: ₹50 or ₹20 (nil) per day, with the turnover-based maximum. CGST and SGST split shown.",
      h1: "GST Late Fee Calculator",
      lead: "Find the late fee for a delayed GSTR-3B or GSTR-1, including the maximum cap.",
      howTo: [
        "Pick the due date and the date you filed (or will file).",
        "Choose whether it is a nil return, and your turnover band.",
        "See the days late, the fee and the CGST/SGST split.",
      ],
      glance: {
        input: "Due date, filing date, nil or not, turnover",
        output: "Late fee with CGST/SGST split",
      },
      faq: [
        {
          q: "What is the late fee for GSTR-3B?",
          a: "₹50 per day (₹25 CGST + ₹25 SGST), or ₹20 per day for a nil return. It is capped at ₹500 for nil returns, ₹2,000 for turnover up to ₹1.5 crore, ₹5,000 for ₹1.5–5 crore and ₹10,000 above ₹5 crore.",
        },
        {
          q: "Is late fee charged on IGST?",
          a: "No. The late fee is under the CGST and SGST Acts only.",
        },
      ],
    },
    {
      title: "GST लेट फ़ीस कैलकुलेटर: GSTR-3B और GSTR-1 (अधिकतम सीमा के साथ)",
      description:
        "देर से भरे GSTR-3B या GSTR-1 की GST लेट फ़ीस निकालें: ₹50 या ₹20 (निल) प्रति दिन, टर्नओवर के हिसाब से अधिकतम सीमा। CGST और SGST अलग-अलग।",
      h1: "GST लेट फ़ीस कैलकुलेटर",
      lead: "देर से भरे GSTR-3B या GSTR-1 की लेट फ़ीस, अधिकतम सीमा के साथ।",
      howTo: [
        "ड्यू डेट और भरने की तारीख चुनें।",
        "चुनें कि निल रिटर्न है या नहीं, और अपना टर्नओवर।",
        "देरी के दिन, फ़ीस और CGST/SGST देखें।",
      ],
      glance: {
        input: "ड्यू डेट, भरने की तारीख, निल, टर्नओवर",
        output: "CGST/SGST के साथ लेट फ़ीस",
      },
      faq: [
        {
          q: "GSTR-3B की लेट फ़ीस कितनी है?",
          a: "₹50 प्रति दिन (₹25 CGST + ₹25 SGST), निल रिटर्न पर ₹20 प्रति दिन। अधिकतम: निल पर ₹500, ₹1.5 करोड़ तक टर्नओवर पर ₹2,000, ₹1.5–5 करोड़ पर ₹5,000 और ₹5 करोड़ से ऊपर ₹10,000।",
        },
        {
          q: "क्या IGST पर लेट फ़ीस लगती है?",
          a: "नहीं। लेट फ़ीस सिर्फ़ CGST और SGST क़ानून के तहत लगती है।",
        },
      ],
    },
    {
      dueDate: "Due date",
      filedDate: "Filing date",
      nil: "Nil return (no sales, no tax)",
      turnover: "Aggregate turnover (last year)",
      t1: "Up to ₹1.5 crore",
      t2: "₹1.5 – 5 crore",
      t3: "Above ₹5 crore",
      daysLate: "Days late",
      perDay: "Per day",
      cap: "Maximum",
      fee: "Late fee",
      cgst: "CGST",
      sgst: "SGST",
      onTime: "Filed on time. No late fee.",
    },
    {
      dueDate: "ड्यू डेट",
      filedDate: "भरने की तारीख",
      nil: "निल रिटर्न (न बिक्री, न टैक्स)",
      turnover: "कुल टर्नओवर (पिछला साल)",
      t1: "₹1.5 करोड़ तक",
      t2: "₹1.5 – 5 करोड़",
      t3: "₹5 करोड़ से ऊपर",
      daysLate: "देरी के दिन",
      perDay: "प्रति दिन",
      cap: "अधिकतम",
      fee: "लेट फ़ीस",
      cgst: "CGST",
      sgst: "SGST",
      onTime: "समय पर भरा। कोई लेट फ़ीस नहीं।",
    },
  ),

  "gst-interest": page(
    {
      title: "GST Interest Calculator: 18% Late Payment Interest (Section 50)",
      description:
        "Calculate interest on late GST payment at 18% a year, day by day, or 24% for wrongly used ITC. Free and instant.",
      h1: "GST Interest Calculator",
      lead: "Interest on GST paid late, worked out day by day.",
      howTo: [
        "Enter the tax paid late (cash part only).",
        "Pick the due date and the date you paid.",
        "Choose 18% (late payment) or 24% (ITC wrongly used).",
      ],
      glance: {
        input: "Tax amount, due date, payment date",
        output: "Days, interest, total payable",
      },
      faq: [
        {
          q: "On what amount is GST interest charged?",
          a: "On the tax paid in cash late (net of input tax credit), from the day after the due date to the payment date.",
        },
        {
          q: "When is the rate 24%?",
          a: "When input tax credit is wrongly availed and used. Late payment of tax is charged at 18% a year.",
        },
      ],
    },
    {
      title: "GST ब्याज कैलकुलेटर: देर से भुगतान पर 18% ब्याज (धारा 50)",
      description:
        "देर से GST भुगतान पर 18% सालाना, दिन के हिसाब से ब्याज निकालें, या गलत ITC पर 24%। मुफ़्त और तुरंत।",
      h1: "GST ब्याज कैलकुलेटर",
      lead: "देर से भरे GST पर दिन के हिसाब से ब्याज।",
      howTo: [
        "देर से भरा टैक्स लिखें (सिर्फ़ नकद हिस्सा)।",
        "ड्यू डेट और भुगतान की तारीख चुनें।",
        "18% (देर से भुगतान) या 24% (गलत ITC) चुनें।",
      ],
      glance: { input: "टैक्स राशि, ड्यू डेट, भुगतान तारीख", output: "दिन, ब्याज, कुल देय" },
      faq: [
        {
          q: "GST ब्याज किस राशि पर लगता है?",
          a: "देर से नकद भरे टैक्स पर (ITC घटाकर), ड्यू डेट के अगले दिन से भुगतान की तारीख तक।",
        },
        {
          q: "24% दर कब लगती है?",
          a: "जब इनपुट टैक्स क्रेडिट गलत तरीके से लिया और इस्तेमाल किया गया हो। देर से भुगतान पर 18% सालाना।",
        },
      ],
    },
    {
      tax: "Tax paid late (₹)",
      dueDate: "Due date",
      paidDate: "Payment date",
      rate: "Interest rate",
      r18: "18% · late payment",
      r24: "24% · wrong ITC",
      interest: "Interest",
      total: "Tax + interest",
    },
    {
      tax: "देर से भरा टैक्स (₹)",
      dueDate: "ड्यू डेट",
      paidDate: "भुगतान तारीख",
      rate: "ब्याज दर",
      r18: "18% · देर से भुगतान",
      r24: "24% · गलत ITC",
      interest: "ब्याज",
      total: "टैक्स + ब्याज",
    },
  ),

  "einvoice-check": page(
    {
      title: "E-invoice Applicability Checker: Is E-invoicing Mandatory for You?",
      description:
        "Check if GST e-invoicing (IRN) applies to your business: mandatory above ₹5 crore turnover in any year since 2017-18, with exempt categories.",
      h1: "E-invoice Applicability",
      lead: "Find out if you must generate e-invoices (IRN) on the government portal.",
      howTo: [
        "Enter your highest aggregate turnover in any financial year from 2017-18.",
        "Tell us if your business is in an exempt category.",
        "See whether e-invoicing applies.",
      ],
      glance: {
        input: "Highest yearly turnover, business type",
        output: "Applies or not, with the reason",
      },
      faq: [
        {
          q: "What is the e-invoice limit?",
          a: "From 1 August 2023, businesses whose aggregate turnover exceeded ₹5 crore in any financial year from 2017-18 must issue e-invoices for B2B supplies and exports.",
        },
        {
          q: "Who is exempt?",
          a: "SEZ units, insurance, banking and NBFCs, goods transport agencies, passenger transport services, multiplex cinemas and government departments.",
        },
      ],
    },
    {
      title: "ई-इनवॉइस लागू है या नहीं: क्या आपके लिए ई-इनवॉइस ज़रूरी है?",
      description:
        "जाँचें कि GST ई-इनवॉइस (IRN) आपके व्यापार पर लागू है या नहीं: 2017-18 से किसी भी साल ₹5 करोड़ से ज़्यादा टर्नओवर पर ज़रूरी, छूट वाली श्रेणियों के साथ।",
      h1: "ई-इनवॉइस लागू है या नहीं",
      lead: "जानें कि आपको सरकारी पोर्टल पर ई-इनवॉइस (IRN) बनाना है या नहीं।",
      howTo: [
        "2017-18 से किसी भी साल का सबसे ज़्यादा टर्नओवर लिखें।",
        "बताएँ कि आपका व्यापार छूट वाली श्रेणी में है या नहीं।",
        "देखें कि ई-इनवॉइस लागू है या नहीं।",
      ],
      glance: {
        input: "सबसे ज़्यादा सालाना टर्नओवर, व्यापार का प्रकार",
        output: "लागू या नहीं, कारण के साथ",
      },
      faq: [
        {
          q: "ई-इनवॉइस की सीमा क्या है?",
          a: "1 अगस्त 2023 से, जिन व्यापारों का 2017-18 से किसी भी साल कुल टर्नओवर ₹5 करोड़ से ज़्यादा रहा, उन्हें B2B सप्लाई और एक्सपोर्ट पर ई-इनवॉइस बनाना होता है।",
        },
        {
          q: "किसे छूट है?",
          a: "SEZ यूनिट, बीमा, बैंक और NBFC, माल ढुलाई एजेंसी (GTA), यात्री परिवहन, मल्टीप्लेक्स सिनेमा और सरकारी विभाग।",
        },
      ],
    },
    {
      turnover: "Highest turnover in any year since 2017-18 (₹ crore)",
      category: "Business type",
      none: "None of these",
      sez_unit: "SEZ unit",
      insurance_banking_nbfc: "Insurance, bank or NBFC",
      gta: "Goods transport agency (GTA)",
      passenger_transport: "Passenger transport",
      multiplex: "Multiplex cinema",
      government: "Government department",
      yes: "Yes, e-invoicing applies to you",
      no: "No, e-invoicing does not apply",
      exempt: "Your business type is exempt.",
      above: "Your turnover is above ₹5 crore.",
      below: "Your turnover is not above ₹5 crore. Check again if it crosses ₹5 crore in any year.",
    },
    {
      turnover: "2017-18 से किसी भी साल का सबसे ज़्यादा टर्नओवर (₹ करोड़)",
      category: "व्यापार का प्रकार",
      none: "इनमें से कोई नहीं",
      sez_unit: "SEZ यूनिट",
      insurance_banking_nbfc: "बीमा, बैंक या NBFC",
      gta: "माल ढुलाई एजेंसी (GTA)",
      passenger_transport: "यात्री परिवहन",
      multiplex: "मल्टीप्लेक्स सिनेमा",
      government: "सरकारी विभाग",
      yes: "हाँ, आप पर ई-इनवॉइस लागू है",
      no: "नहीं, ई-इनवॉइस लागू नहीं है",
      exempt: "आपके व्यापार का प्रकार छूट में है।",
      above: "आपका टर्नओवर ₹5 करोड़ से ज़्यादा है।",
      below: "आपका टर्नओवर ₹5 करोड़ से ज़्यादा नहीं है। किसी साल ₹5 करोड़ पार हो तो फिर जाँचें।",
    },
  ),

  "irp-30-day": page(
    {
      title: "IRP 30-Day Reporting Checker for E-invoices (AATO ₹10 crore+)",
      description:
        "Check the last date to report an e-invoice to the IRP. Businesses with AATO of ₹10 crore or more cannot report invoices older than 30 days.",
      h1: "IRP 30-Day Reporting Checker",
      lead: "See the last date to get an IRN for an invoice, and how many days are left.",
      howTo: [
        "Pick the invoice date.",
        "Enter your annual aggregate turnover (AATO).",
        "See the last reporting date and days left.",
      ],
      glance: { input: "Invoice date, AATO", output: "Last date, days left" },
      faq: [
        {
          q: "Who has the 30-day limit?",
          a: "From 1 April 2025, taxpayers with AATO of ₹10 crore or more cannot report an invoice, credit or debit note to the IRP after 30 days from its date.",
        },
        {
          q: "What if I miss the 30 days?",
          a: "The IRP will not accept the document, so you cannot generate an IRN for it. Speak to your CA about the correct way to handle that supply.",
        },
      ],
    },
    {
      title: "IRP 30-दिन रिपोर्टिंग चेकर: ई-इनवॉइस (AATO ₹10 करोड़+)",
      description:
        "IRP पर ई-इनवॉइस रिपोर्ट करने की आख़िरी तारीख देखें। ₹10 करोड़ या ज़्यादा AATO वाले 30 दिन से पुराने इनवॉइस रिपोर्ट नहीं कर सकते।",
      h1: "IRP 30-दिन रिपोर्टिंग चेकर",
      lead: "किसी इनवॉइस का IRN लेने की आख़िरी तारीख और बचे दिन देखें।",
      howTo: [
        "इनवॉइस की तारीख चुनें।",
        "अपना सालाना कुल टर्नओवर (AATO) लिखें।",
        "आख़िरी तारीख और बचे दिन देखें।",
      ],
      glance: { input: "इनवॉइस तारीख, AATO", output: "आख़िरी तारीख, बचे दिन" },
      faq: [
        {
          q: "30 दिन की सीमा किस पर है?",
          a: "1 अप्रैल 2025 से, ₹10 करोड़ या ज़्यादा AATO वाले करदाता इनवॉइस, क्रेडिट या डेबिट नोट को उसकी तारीख से 30 दिन बाद IRP पर रिपोर्ट नहीं कर सकते।",
        },
        {
          q: "30 दिन चूक गए तो?",
          a: "IRP दस्तावेज़ स्वीकार नहीं करेगा, यानी IRN नहीं बनेगा। उस सप्लाई को सही तरीके से संभालने के लिए अपने CA से बात करें।",
        },
      ],
    },
    {
      invoiceDate: "Invoice date",
      aato: "Annual aggregate turnover (₹ crore)",
      lastDate: "Last date to report",
      left: "Days left",
      late: "The 30-day window has passed. The IRP will not accept this invoice.",
      ok: "You are within the 30-day window.",
      notApplies:
        "The 30-day limit does not apply below ₹10 crore AATO. Still report invoices promptly.",
    },
    {
      invoiceDate: "इनवॉइस तारीख",
      aato: "सालाना कुल टर्नओवर (₹ करोड़)",
      lastDate: "रिपोर्ट करने की आख़िरी तारीख",
      left: "बचे दिन",
      late: "30 दिन निकल गए। IRP यह इनवॉइस स्वीकार नहीं करेगा।",
      ok: "आप 30 दिन के अंदर हैं।",
      notApplies:
        "₹10 करोड़ से कम AATO पर 30 दिन की सीमा लागू नहीं। फिर भी इनवॉइस जल्दी रिपोर्ट करें।",
    },
  ),

  "time-bar": page(
    {
      title: "GST Return 3-Year Time Limit Checker (Time-Barred Returns)",
      description:
        "Check if a GSTR-1, GSTR-3B, GSTR-4 or GSTR-9 can still be filed. Returns are barred 3 years after their due date.",
      h1: "GST Return 3-Year Time Limit",
      lead: "Can you still file an old return? Returns are barred 3 years after the due date.",
      howTo: [
        "Choose the return type.",
        "Pick the tax period (month, quarter end, or financial year).",
        "See the due date, the last date to file and days left.",
      ],
      glance: { input: "Return type, tax period", output: "Due date, last date, barred or not" },
      faq: [
        {
          q: "What is the 3-year limit?",
          a: "Under the Finance Act 2023, a return cannot be filed after 3 years from its due date. The GST portal blocks such returns.",
        },
        {
          q: "Which returns are covered?",
          a: "GSTR-1, GSTR-3B, GSTR-4, GSTR-5, GSTR-5A, GSTR-6, GSTR-7, GSTR-8 and GSTR-9. This tool covers the common ones.",
        },
      ],
    },
    {
      title: "GST रिटर्न 3-साल समय सीमा चेकर (टाइम-बार्ड रिटर्न)",
      description:
        "जाँचें कि GSTR-1, GSTR-3B, GSTR-4 या GSTR-9 अभी भरा जा सकता है या नहीं। ड्यू डेट से 3 साल बाद रिटर्न बंद हो जाता है।",
      h1: "GST रिटर्न 3-साल समय सीमा",
      lead: "क्या पुराना रिटर्न अभी भर सकते हैं? ड्यू डेट से 3 साल बाद रिटर्न बंद हो जाता है।",
      howTo: [
        "रिटर्न का प्रकार चुनें।",
        "टैक्स अवधि चुनें (महीना, तिमाही का आख़िरी महीना, या वित्त वर्ष)।",
        "ड्यू डेट, आख़िरी तारीख और बचे दिन देखें।",
      ],
      glance: { input: "रिटर्न प्रकार, टैक्स अवधि", output: "ड्यू डेट, आख़िरी तारीख, बंद या नहीं" },
      faq: [
        {
          q: "3 साल की सीमा क्या है?",
          a: "वित्त अधिनियम 2023 के तहत, ड्यू डेट से 3 साल बाद रिटर्न नहीं भरा जा सकता। GST पोर्टल ऐसे रिटर्न रोक देता है।",
        },
        {
          q: "कौन से रिटर्न शामिल हैं?",
          a: "GSTR-1, GSTR-3B, GSTR-4, GSTR-5, GSTR-5A, GSTR-6, GSTR-7, GSTR-8 और GSTR-9। यह टूल आम रिटर्न दिखाता है।",
        },
      ],
    },
    {
      type: "Return",
      gstr1: "GSTR-1 (monthly)",
      gstr3b: "GSTR-3B (monthly)",
      gstr3b_qrmp_x: "GSTR-3B QRMP (22nd)",
      gstr3b_qrmp_y: "GSTR-3B QRMP (24th)",
      cmp08: "CMP-08 (quarterly)",
      gstr4: "GSTR-4 (annual)",
      gstr9: "GSTR-9 (annual)",
      period: "Tax period (month)",
      fy: "Financial year starting",
      dueDate: "Due date",
      lastDate: "Last date to file",
      left: "Days left",
      barred: "Time-barred. The portal will not accept this return.",
      open: "You can still file this return.",
    },
    {
      type: "रिटर्न",
      gstr1: "GSTR-1 (मासिक)",
      gstr3b: "GSTR-3B (मासिक)",
      gstr3b_qrmp_x: "GSTR-3B QRMP (22 तारीख)",
      gstr3b_qrmp_y: "GSTR-3B QRMP (24 तारीख)",
      cmp08: "CMP-08 (तिमाही)",
      gstr4: "GSTR-4 (सालाना)",
      gstr9: "GSTR-9 (सालाना)",
      period: "टैक्स अवधि (महीना)",
      fy: "वित्त वर्ष की शुरुआत",
      dueDate: "ड्यू डेट",
      lastDate: "भरने की आख़िरी तारीख",
      left: "बचे दिन",
      barred: "समय सीमा ख़त्म। पोर्टल यह रिटर्न स्वीकार नहीं करेगा।",
      open: "आप यह रिटर्न अभी भर सकते हैं।",
    },
  ),

  "eway-validity": page(
    {
      title: "E-way Bill Validity Calculator: Days by Distance",
      description:
        "Find how long an e-way bill is valid: 1 day per 200 km (20 km for over-dimensional cargo), ending at midnight. Includes the extension window.",
      h1: "E-way Bill Validity",
      lead: "See until when your e-way bill is valid, and when you can extend it.",
      howTo: [
        "Enter the distance in km.",
        "Pick the date and time the e-way bill was generated.",
        "Choose normal or over-dimensional cargo.",
      ],
      glance: {
        input: "Distance, generation time, cargo type",
        output: "Valid till, extension window",
      },
      faq: [
        {
          q: "How is e-way bill validity counted?",
          a: "1 day for every 200 km or part of it (20 km for over-dimensional cargo). Each day ends at midnight of the day after the generation date.",
        },
        {
          q: "When can I extend it?",
          a: "From 8 hours before to 8 hours after it expires, if goods could not reach in time.",
        },
      ],
    },
    {
      title: "ई-वे बिल वैधता कैलकुलेटर: दूरी के हिसाब से दिन",
      description:
        "जानें ई-वे बिल कब तक मान्य है: हर 200 किमी पर 1 दिन (बड़े माल पर 20 किमी), आधी रात तक। बढ़ाने का समय भी।",
      h1: "ई-वे बिल वैधता",
      lead: "देखें कि आपका ई-वे बिल कब तक मान्य है, और कब बढ़ा सकते हैं।",
      howTo: [
        "किमी में दूरी लिखें।",
        "ई-वे बिल बनने की तारीख और समय चुनें।",
        "सामान्य या बड़ा (ओवर-डाइमेंशनल) माल चुनें।",
      ],
      glance: { input: "दूरी, बनने का समय, माल का प्रकार", output: "मान्य तक, बढ़ाने का समय" },
      faq: [
        {
          q: "ई-वे बिल की वैधता कैसे गिनी जाती है?",
          a: "हर 200 किमी या उसके हिस्से पर 1 दिन (बड़े माल पर 20 किमी)। हर दिन बनने की तारीख के अगले दिन की आधी रात को ख़त्म होता है।",
        },
        {
          q: "कब बढ़ा सकते हैं?",
          a: "ख़त्म होने से 8 घंटे पहले से 8 घंटे बाद तक, अगर माल समय पर नहीं पहुँचा।",
        },
      ],
    },
    {
      distance: "Distance (km)",
      generated: "Generated on",
      odc: "Over-dimensional cargo",
      validDays: "Validity",
      validTill: "Valid till",
      extend: "Extension window",
      at: "at",
      till: "to",
    },
    {
      distance: "दूरी (किमी)",
      generated: "बनने का समय",
      odc: "ओवर-डाइमेंशनल (बड़ा) माल",
      validDays: "वैधता",
      validTill: "मान्य तक",
      extend: "बढ़ाने का समय",
      at: "को",
      till: "से",
    },
  ),

  "due-dates": page(
    {
      title: "GST Due Date Calendar 2026-27: GSTR-1, GSTR-3B, QRMP, CMP-08",
      description:
        "All GST return due dates for the year in one list, for monthly, QRMP and composition taxpayers. Add them to your phone calendar with reminders.",
      h1: "GST Due-Date Calendar",
      lead: "Every regular GST due date for your filing type, ready to add to your phone calendar.",
      howTo: [
        "Pick the financial year and how you file (monthly, QRMP or composition).",
        "Pick your state (QRMP GSTR-3B is due on the 22nd or 24th by state).",
        "Tap 'Add to calendar' to get reminders 2 days before each date.",
      ],
      glance: {
        input: "Year, filing type, state",
        output: "List of due dates, .ics calendar file",
      },
      limitations: [
        "These are the regular due dates. The government often extends them; extensions are not shown here.",
      ],
      faq: [
        {
          q: "When is GSTR-3B due?",
          a: "Monthly filers: 20th of the next month. QRMP filers: 22nd or 24th of the month after the quarter, depending on the state.",
        },
        {
          q: "When is GSTR-1 due?",
          a: "Monthly: 11th of the next month. QRMP: 13th of the month after the quarter, with optional IFF by the 13th for the first two months.",
        },
      ],
    },
    {
      title: "GST ड्यू डेट कैलेंडर 2026-27: GSTR-1, GSTR-3B, QRMP, CMP-08",
      description:
        "साल की सारी GST रिटर्न ड्यू डेट एक सूची में, मासिक, QRMP और कंपोज़िशन करदाताओं के लिए। रिमाइंडर के साथ फ़ोन कैलेंडर में जोड़ें।",
      h1: "GST ड्यू डेट कैलेंडर",
      lead: "आपके रिटर्न प्रकार की हर नियमित GST ड्यू डेट, फ़ोन कैलेंडर में जोड़ने के लिए तैयार।",
      howTo: [
        "वित्त वर्ष और भरने का तरीका चुनें (मासिक, QRMP या कंपोज़िशन)।",
        "अपना राज्य चुनें (QRMP GSTR-3B राज्य के हिसाब से 22 या 24 को)।",
        "हर तारीख से 2 दिन पहले रिमाइंडर के लिए 'कैलेंडर में जोड़ें' दबाएँ।",
      ],
      glance: {
        input: "साल, भरने का तरीका, राज्य",
        output: "ड्यू डेट की सूची, .ics कैलेंडर फ़ाइल",
      },
      limitations: [
        "ये नियमित ड्यू डेट हैं। सरकार अक्सर तारीख बढ़ाती है; बढ़ी हुई तारीखें यहाँ नहीं दिखतीं।",
      ],
      faq: [
        {
          q: "GSTR-3B कब तक भरना है?",
          a: "मासिक: अगले महीने की 20 तारीख। QRMP: तिमाही के बाद वाले महीने की 22 या 24 तारीख, राज्य के हिसाब से।",
        },
        {
          q: "GSTR-1 कब तक भरना है?",
          a: "मासिक: अगले महीने की 11 तारीख। QRMP: तिमाही के बाद वाले महीने की 13 तारीख, पहले दो महीनों में 13 तक IFF (वैकल्पिक)।",
        },
      ],
    },
    {
      fy: "Financial year",
      scheme: "How you file",
      monthly: "Monthly",
      qrmp: "QRMP (quarterly)",
      composition: "Composition",
      state: "State",
      add: "Add to calendar (.ics)",
      upcoming: "Next due",
      past: "Past",
      for: "for",
    },
    {
      fy: "वित्त वर्ष",
      scheme: "भरने का तरीका",
      monthly: "मासिक",
      qrmp: "QRMP (तिमाही)",
      composition: "कंपोज़िशन",
      state: "राज्य",
      add: "कैलेंडर में जोड़ें (.ics)",
      upcoming: "अगली तारीख",
      past: "बीत गई",
      for: "अवधि",
    },
  ),

  "hsn-finder": page(
    {
      title: "HSN/SAC Code & GST Rate Finder (GST 2.0 Rates)",
      description:
        "Search common HSN and SAC codes and their GST 2.0 rates (from 22 September 2025). Search by product name or code, in English or Hindi.",
      h1: "HSN/SAC Rate Finder",
      lead: "Search a product or service to see its HSN/SAC code and GST rate after GST 2.0.",
      howTo: [
        'Type a product name ("cement", "साबुन") or the first digits of an HSN code.',
        "Read the HSN code and the current GST rate.",
        "Tap a row to copy the code.",
      ],
      glance: {
        input: "Product name or HSN code",
        output: "HSN/SAC code and GST rate",
        limits: "Common items only, not the full tariff",
      },
      limitations: [
        "This is a starter list of common items. The exact rate depends on the full description and conditions in the CBIC rate notifications.",
      ],
      faq: [
        {
          q: "How many HSN digits must I show on invoices?",
          a: "Turnover up to ₹5 crore: 4 digits on B2B invoices. Above ₹5 crore: 6 digits on all invoices.",
        },
        {
          q: "What changed in GST 2.0?",
          a: "From 22 September 2025, most items moved to 5% or 18%. A 40% rate applies to luxury and sin goods, and many daily-use items dropped to 5% or 0%.",
        },
      ],
    },
    {
      title: "HSN/SAC कोड और GST दर खोजें (GST 2.0 दरें)",
      description:
        "आम HSN और SAC कोड और उनकी GST 2.0 दरें (22 सितंबर 2025 से) खोजें। सामान के नाम या कोड से, हिंदी या अंग्रेज़ी में।",
      h1: "HSN/SAC दर खोजें",
      lead: "किसी सामान या सेवा को खोजें और GST 2.0 के बाद उसका HSN/SAC कोड और GST दर देखें।",
      howTo: [
        'सामान का नाम ("सीमेंट", "soap") या HSN कोड के पहले अंक लिखें।',
        "HSN कोड और मौजूदा GST दर देखें।",
        "कोड कॉपी करने के लिए लाइन पर टैप करें।",
      ],
      glance: {
        input: "सामान का नाम या HSN कोड",
        output: "HSN/SAC कोड और GST दर",
        limits: "सिर्फ़ आम चीज़ें, पूरा टैरिफ़ नहीं",
      },
      limitations: [
        "यह आम चीज़ों की शुरुआती सूची है। सही दर CBIC दर अधिसूचनाओं में पूरे विवरण और शर्तों पर निर्भर करती है।",
      ],
      faq: [
        {
          q: "इनवॉइस पर HSN के कितने अंक लिखने हैं?",
          a: "₹5 करोड़ तक टर्नओवर: B2B इनवॉइस पर 4 अंक। ₹5 करोड़ से ऊपर: सभी इनवॉइस पर 6 अंक।",
        },
        {
          q: "GST 2.0 में क्या बदला?",
          a: "22 सितंबर 2025 से ज़्यादातर चीज़ें 5% या 18% में आ गईं। लग्ज़री और हानिकारक चीज़ों पर 40%, और रोज़मर्रा की कई चीज़ें 5% या 0% पर आ गईं।",
        },
      ],
    },
    {
      search: "Search product or HSN code",
      placeholder: "e.g. cement, soap, 8415",
      code: "HSN/SAC",
      item: "Item",
      rate: "GST rate",
      old: "Before",
      now: "Now",
      change: "Change",
      empty: "Not in our list yet. Check the CBIC rate notification.",
      count: "items",
      down: "Lower",
      up: "Higher",
      same: "Same",
      filterAll: "All",
      filterDown: "Went down",
      filterUp: "Went up",
    },
    {
      search: "सामान या HSN कोड खोजें",
      placeholder: "जैसे सीमेंट, साबुन, 8415",
      code: "HSN/SAC",
      item: "सामान",
      rate: "GST दर",
      old: "पहले",
      now: "अब",
      change: "बदलाव",
      empty: "अभी हमारी सूची में नहीं। CBIC दर अधिसूचना देखें।",
      count: "चीज़ें",
      down: "कम हुई",
      up: "बढ़ी",
      same: "वही",
      filterAll: "सभी",
      filterDown: "घटी",
      filterUp: "बढ़ी",
    },
  ),

  "rate-comparison": page(
    {
      title: "Old vs New GST Rates: GST 2.0 Rate Changes List",
      description:
        "See how GST rates changed under GST 2.0 from 22 September 2025: old rate, new rate and the difference for common goods and services.",
      h1: "Old vs New GST Rates",
      lead: "Compare the GST rate before and after GST 2.0 for common goods and services.",
      howTo: [
        "Search an item or filter to 'Went down' or 'Went up'.",
        "Compare the old and new rate.",
        "Use the price calculator below to see the effect on a price.",
      ],
      glance: {
        input: "Product name or HSN code",
        output: "Old rate, new rate, change",
        limits: "Common items only",
      },
      limitations: [
        "Old rates exclude compensation cess. Always confirm the exact entry in the CBIC notifications.",
      ],
      faq: [
        {
          q: "From when do GST 2.0 rates apply?",
          a: "From 22 September 2025, as decided by the 56th GST Council meeting.",
        },
        {
          q: "What happens to stock bought at the old rate?",
          a: "The new rate applies to supplies made on or after 22 September 2025, based on the time of supply. Ask your CA about invoices and advances that straddle the change.",
        },
      ],
    },
    {
      title: "पुरानी बनाम नई GST दरें: GST 2.0 दर बदलाव सूची",
      description:
        "देखें 22 सितंबर 2025 से GST 2.0 में GST दरें कैसे बदलीं: आम सामान और सेवाओं की पुरानी दर, नई दर और अंतर।",
      h1: "पुरानी बनाम नई GST दरें",
      lead: "आम सामान और सेवाओं पर GST 2.0 से पहले और बाद की दर की तुलना करें।",
      howTo: [
        "कोई चीज़ खोजें या 'घटी' / 'बढ़ी' चुनें।",
        "पुरानी और नई दर देखें।",
        "दाम पर असर देखने के लिए GST कैलकुलेटर इस्तेमाल करें।",
      ],
      glance: {
        input: "सामान का नाम या HSN कोड",
        output: "पुरानी दर, नई दर, बदलाव",
        limits: "सिर्फ़ आम चीज़ें",
      },
      limitations: [
        "पुरानी दरों में कंपेंसेशन सेस शामिल नहीं है। सही एंट्री CBIC अधिसूचना में ज़रूर देखें।",
      ],
      faq: [
        {
          q: "GST 2.0 दरें कब से लागू हैं?",
          a: "22 सितंबर 2025 से, 56वीं GST काउंसिल बैठक के फ़ैसले के अनुसार।",
        },
        {
          q: "पुरानी दर पर ख़रीदे स्टॉक का क्या?",
          a: "नई दर 22 सितंबर 2025 या उसके बाद की सप्लाई पर, सप्लाई के समय के हिसाब से लागू है। बदलाव के बीच के इनवॉइस और एडवांस के लिए अपने CA से पूछें।",
        },
      ],
    },
    {},
    {},
  ),

  "gstr1-3b": page(
    {
      title: "GSTR-1 vs GSTR-3B Reconciliation Tool (Free, Offline)",
      description:
        "Compare sales declared in GSTR-1 with tax paid in GSTR-3B, month by month. Paste from Excel, spot gaps before notices come. Runs in your browser.",
      h1: "GSTR-1 vs GSTR-3B Reconciler",
      lead: "Spot gaps between sales you declared (GSTR-1) and tax you paid (GSTR-3B), month by month.",
      howTo: [
        "Type or paste the monthly taxable value and tax from GSTR-1 and GSTR-3B. You can paste 4 columns straight from Excel.",
        "Mismatched months are highlighted in red.",
        "Copy the summary for your CA.",
      ],
      glance: {
        input: "Monthly figures from GSTR-1 and GSTR-3B",
        output: "Difference per month and for the year",
      },
      limitations: [
        "Differences can be genuine (amendments, advances, credit notes in another month). A gap is a signal to check, not proof of a mistake.",
      ],
      faq: [
        {
          q: "Why should GSTR-1 and GSTR-3B match?",
          a: "The department compares them. If tax declared in GSTR-1 is more than tax paid in GSTR-3B, you may get a notice (DRC-01B) asking you to pay or explain.",
        },
        {
          q: "Where do I get the numbers?",
          a: "From the GST portal: GSTR-1 summary and GSTR-3B table 3.1 for each month, or from your accounting software.",
        },
      ],
    },
    {
      title: "GSTR-1 बनाम GSTR-3B मिलान टूल (मुफ़्त, ऑफ़लाइन)",
      description:
        "GSTR-1 में बताई बिक्री को GSTR-3B में भरे टैक्स से हर महीने मिलाएँ। Excel से पेस्ट करें, नोटिस आने से पहले अंतर पकड़ें। आपके ब्राउज़र में चलता है।",
      h1: "GSTR-1 बनाम GSTR-3B मिलान",
      lead: "हर महीने बताई गई बिक्री (GSTR-1) और भरे गए टैक्स (GSTR-3B) में अंतर पकड़ें।",
      howTo: [
        "GSTR-1 और GSTR-3B का मासिक कर योग्य मूल्य और टैक्स लिखें या पेस्ट करें। Excel से 4 कॉलम सीधे पेस्ट कर सकते हैं।",
        "जिन महीनों में अंतर है वे लाल दिखेंगे।",
        "सारांश कॉपी करके CA को भेजें।",
      ],
      glance: { input: "GSTR-1 और GSTR-3B के मासिक आँकड़े", output: "हर महीने और साल का अंतर" },
      limitations: [
        "अंतर सही भी हो सकता है (संशोधन, एडवांस, दूसरे महीने का क्रेडिट नोट)। अंतर जाँच का संकेत है, गलती का सबूत नहीं।",
      ],
      faq: [
        {
          q: "GSTR-1 और GSTR-3B क्यों मिलने चाहिए?",
          a: "विभाग दोनों को मिलाता है। GSTR-1 का टैक्स GSTR-3B में भरे टैक्स से ज़्यादा हो तो नोटिस (DRC-01B) आ सकता है।",
        },
        {
          q: "आँकड़े कहाँ से लें?",
          a: "GST पोर्टल से: हर महीने का GSTR-1 सारांश और GSTR-3B टेबल 3.1, या अपने अकाउंटिंग सॉफ़्टवेयर से।",
        },
      ],
    },
    {
      month: "Month",
      r1Taxable: "GSTR-1 taxable",
      r1Tax: "GSTR-1 tax",
      b3Taxable: "GSTR-3B taxable",
      b3Tax: "GSTR-3B tax",
      diff: "Tax gap",
      total: "Year total",
      paste: "Paste from Excel (4 columns per month, Apr–Mar)",
      apply: "Fill table",
      clear: "Clear",
      ok: "Matches",
      short: "Tax paid less than declared",
      more: "Tax paid more than declared",
      copySummary: "Copy summary",
    },
    {
      month: "महीना",
      r1Taxable: "GSTR-1 कर योग्य",
      r1Tax: "GSTR-1 टैक्स",
      b3Taxable: "GSTR-3B कर योग्य",
      b3Tax: "GSTR-3B टैक्स",
      diff: "टैक्स अंतर",
      total: "साल का कुल",
      paste: "Excel से पेस्ट करें (हर महीने 4 कॉलम, अप्रैल–मार्च)",
      apply: "टेबल भरें",
      clear: "साफ़ करें",
      ok: "मिलता है",
      short: "बताए से कम टैक्स भरा",
      more: "बताए से ज़्यादा टैक्स भरा",
      copySummary: "सारांश कॉपी करें",
    },
  ),

  "gstr2b-match": page(
    {
      title: "GSTR-2B vs Purchase Register Matcher: ITC Reconciliation (Free)",
      description:
        "Match your purchase register with GSTR-2B by GSTIN and invoice number. Find missing invoices and amount mismatches before claiming ITC. Files stay on your device.",
      h1: "GSTR-2B vs Purchase Matcher",
      lead: "Match your purchase register with GSTR-2B to find missing and mismatched invoices before claiming ITC.",
      howTo: [
        "Save your purchase register and the GSTR-2B B2B sheet as CSV (File → Save as → CSV in Excel).",
        "Choose both files. Columns are detected; fix them if needed.",
        "See matched, mismatched and missing invoices, and download the report.",
      ],
      glance: {
        input: "Two CSV files",
        output: "Matched, mismatched, missing; CSV report",
        limits: "CSV files up to about 50,000 rows",
      },
      limitations: [
        "Excel (.xlsx) files must be saved as CSV first.",
        "Invoice numbers are matched after removing spaces, slashes, dashes and leading zeros. Check unusual cases by hand.",
      ],
      faq: [
        {
          q: "Why match purchases with GSTR-2B?",
          a: "You can claim input tax credit only for invoices that appear in your GSTR-2B. Missing invoices mean the supplier has not filed, so follow up before claiming.",
        },
        {
          q: "Are my files uploaded?",
          a: APP
            ? "No. Both files are read and matched on your phone. Nothing is sent anywhere."
            : "No. Both files are read and matched in your browser. Nothing is sent anywhere.",
        },
      ],
    },
    {
      title: "GSTR-2B बनाम ख़रीद रजिस्टर मिलान: ITC मिलान (मुफ़्त)",
      description:
        "GSTIN और इनवॉइस नंबर से अपने ख़रीद रजिस्टर को GSTR-2B से मिलाएँ। ITC लेने से पहले गायब इनवॉइस और राशि का अंतर पकड़ें। फ़ाइलें आपके डिवाइस पर रहती हैं।",
      h1: "GSTR-2B बनाम ख़रीद मिलान",
      lead: "ITC लेने से पहले ख़रीद रजिस्टर को GSTR-2B से मिलाकर गायब और गलत इनवॉइस पकड़ें।",
      howTo: [
        "ख़रीद रजिस्टर और GSTR-2B की B2B शीट को CSV में सेव करें (Excel में File → Save as → CSV)।",
        "दोनों फ़ाइलें चुनें। कॉलम अपने आप पहचाने जाते हैं; ज़रूरत हो तो बदलें।",
        "मिले, अंतर वाले और गायब इनवॉइस देखें, और रिपोर्ट डाउनलोड करें।",
      ],
      glance: {
        input: "दो CSV फ़ाइलें",
        output: "मिले, अंतर, गायब; CSV रिपोर्ट",
        limits: "लगभग 50,000 लाइन तक की CSV",
      },
      limitations: [
        "Excel (.xlsx) फ़ाइल पहले CSV में सेव करें।",
        "इनवॉइस नंबर स्पेस, स्लैश, डैश और शुरू के शून्य हटाकर मिलाए जाते हैं। अजीब मामलों को हाथ से जाँचें।",
      ],
      faq: [
        {
          q: "ख़रीद को GSTR-2B से क्यों मिलाएँ?",
          a: "इनपुट टैक्स क्रेडिट सिर्फ़ उन्हीं इनवॉइस पर मिलता है जो आपके GSTR-2B में हैं। गायब इनवॉइस का मतलब सप्लायर ने रिटर्न नहीं भरा, इसलिए ITC लेने से पहले बात करें।",
        },
        {
          q: "क्या मेरी फ़ाइलें अपलोड होती हैं?",
          a: APP
            ? "नहीं। दोनों फ़ाइलें आपके फ़ोन पर ही पढ़ी और मिलाई जाती हैं। कुछ भी कहीं नहीं भेजा जाता।"
            : "नहीं। दोनों फ़ाइलें आपके ब्राउज़र में ही पढ़ी और मिलाई जाती हैं। कुछ भी कहीं नहीं भेजा जाता।",
        },
      ],
    },
    {
      books: "Purchase register (CSV)",
      gstr2b: "GSTR-2B B2B (CSV)",
      choose: "Choose file",
      rows: "rows",
      columns: "Columns",
      gstin: "Supplier GSTIN",
      invoiceNo: "Invoice no.",
      date: "Date",
      taxable: "Taxable value",
      tax: "Total tax",
      matched: "Matched",
      mismatch: "Amount differs",
      onlyBooks: "Missing in 2B",
      only2b: "Not in your books",
      booksTax: "Tax in books",
      gstr2bTax: "Tax in 2B",
      download: "Download report (CSV)",
      status: "Status",
      diff: "Tax difference",
      show: "Show",
    },
    {
      books: "ख़रीद रजिस्टर (CSV)",
      gstr2b: "GSTR-2B B2B (CSV)",
      choose: "फ़ाइल चुनें",
      rows: "लाइन",
      columns: "कॉलम",
      gstin: "सप्लायर GSTIN",
      invoiceNo: "इनवॉइस नं.",
      date: "तारीख",
      taxable: "कर योग्य मूल्य",
      tax: "कुल टैक्स",
      matched: "मिल गए",
      mismatch: "राशि अलग",
      onlyBooks: "2B में नहीं",
      only2b: "आपकी किताबों में नहीं",
      booksTax: "किताबों में टैक्स",
      gstr2bTax: "2B में टैक्स",
      download: "रिपोर्ट डाउनलोड (CSV)",
      status: "स्थिति",
      diff: "टैक्स अंतर",
      show: "दिखाएँ",
    },
  ),
};

// The rate comparison page reuses the HSN finder labels.
COMPLIANCE_PAGES["rate-comparison"]!.en.ui = { ...COMPLIANCE_PAGES["hsn-finder"]!.en.ui };
COMPLIANCE_PAGES["rate-comparison"]!.hi.ui = { ...COMPLIANCE_PAGES["hsn-finder"]!.hi.ui };

import { PAYROLL_PAGES } from "./payroll";
import { HR_LETTER_PAGES } from "./hr-letters";
Object.assign(COMPLIANCE_PAGES, PAYROLL_PAGES, HR_LETTER_PAGES);
