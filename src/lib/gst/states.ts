/**
 * GST state / union territory codes (first two digits of a GSTIN).
 * Codes 25 and 28 are legacy: they still appear in old GSTINs but are not valid places of supply.
 */
export const STATES = [
  { code: "01", en: "Jammu and Kashmir", hi: "जम्मू और कश्मीर" },
  { code: "02", en: "Himachal Pradesh", hi: "हिमाचल प्रदेश" },
  { code: "03", en: "Punjab", hi: "पंजाब" },
  { code: "04", en: "Chandigarh", hi: "चंडीगढ़" },
  { code: "05", en: "Uttarakhand", hi: "उत्तराखंड" },
  { code: "06", en: "Haryana", hi: "हरियाणा" },
  { code: "07", en: "Delhi", hi: "दिल्ली" },
  { code: "08", en: "Rajasthan", hi: "राजस्थान" },
  { code: "09", en: "Uttar Pradesh", hi: "उत्तर प्रदेश" },
  { code: "10", en: "Bihar", hi: "बिहार" },
  { code: "11", en: "Sikkim", hi: "सिक्किम" },
  { code: "12", en: "Arunachal Pradesh", hi: "अरुणाचल प्रदेश" },
  { code: "13", en: "Nagaland", hi: "नागालैंड" },
  { code: "14", en: "Manipur", hi: "मणिपुर" },
  { code: "15", en: "Mizoram", hi: "मिज़ोरम" },
  { code: "16", en: "Tripura", hi: "त्रिपुरा" },
  { code: "17", en: "Meghalaya", hi: "मेघालय" },
  { code: "18", en: "Assam", hi: "असम" },
  { code: "19", en: "West Bengal", hi: "पश्चिम बंगाल" },
  { code: "20", en: "Jharkhand", hi: "झारखंड" },
  { code: "21", en: "Odisha", hi: "ओडिशा" },
  { code: "22", en: "Chhattisgarh", hi: "छत्तीसगढ़" },
  { code: "23", en: "Madhya Pradesh", hi: "मध्य प्रदेश" },
  { code: "24", en: "Gujarat", hi: "गुजरात" },
  { code: "25", en: "Daman and Diu (old)", hi: "दमन और दीव (पुराना)", legacy: true },
  {
    code: "26",
    en: "Dadra and Nagar Haveli and Daman and Diu",
    hi: "दादरा और नगर हवेली और दमन और दीव",
  },
  { code: "27", en: "Maharashtra", hi: "महाराष्ट्र" },
  { code: "28", en: "Andhra Pradesh (old)", hi: "आंध्र प्रदेश (पुराना)", legacy: true },
  { code: "29", en: "Karnataka", hi: "कर्नाटक" },
  { code: "30", en: "Goa", hi: "गोवा" },
  { code: "31", en: "Lakshadweep", hi: "लक्षद्वीप" },
  { code: "32", en: "Kerala", hi: "केरल" },
  { code: "33", en: "Tamil Nadu", hi: "तमिलनाडु" },
  { code: "34", en: "Puducherry", hi: "पुडुचेरी" },
  { code: "35", en: "Andaman and Nicobar Islands", hi: "अंडमान और निकोबार द्वीपसमूह" },
  { code: "36", en: "Telangana", hi: "तेलंगाना" },
  { code: "37", en: "Andhra Pradesh", hi: "आंध्र प्रदेश" },
  { code: "38", en: "Ladakh", hi: "लद्दाख" },
  { code: "96", en: "Foreign country (export)", hi: "विदेश (निर्यात)" },
  { code: "97", en: "Other Territory", hi: "अन्य क्षेत्र" },
] as const;

export type StateCode = (typeof STATES)[number]["code"];

const BY_CODE = new Map<string, (typeof STATES)[number]>(STATES.map((s) => [s.code, s]));

export function isStateCode(code: string): code is StateCode {
  return BY_CODE.has(code);
}

/** States a user can pick as seller state or place of supply (legacy codes hidden). */
export const SELECTABLE_STATES = STATES.filter((s) => !("legacy" in s));

export function stateName(code: StateCode, locale: "en" | "hi" = "en"): string {
  return BY_CODE.get(code)?.[locale] ?? code;
}
