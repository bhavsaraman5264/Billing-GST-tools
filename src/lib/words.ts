import type { Paise } from "./money";

export type Locale = "en" | "hi";

const EN_ONES = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const EN_TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function enBelow100(n: number): string {
  if (n < 20) return EN_ONES[n]!;
  const tens = EN_TENS[Math.floor(n / 10)]!;
  return n % 10 === 0 ? tens : `${tens} ${EN_ONES[n % 10]}`;
}

// Hindi number names 0–99 are irregular, so they are listed in full.
// prettier-ignore
const HI_0_99 = [
  "शून्य", "एक", "दो", "तीन", "चार", "पाँच", "छह", "सात", "आठ", "नौ",
  "दस", "ग्यारह", "बारह", "तेरह", "चौदह", "पंद्रह", "सोलह", "सत्रह", "अठारह", "उन्नीस",
  "बीस", "इक्कीस", "बाईस", "तेईस", "चौबीस", "पच्चीस", "छब्बीस", "सत्ताईस", "अट्ठाईस", "उनतीस",
  "तीस", "इकतीस", "बत्तीस", "तैंतीस", "चौंतीस", "पैंतीस", "छत्तीस", "सैंतीस", "अड़तीस", "उनतालीस",
  "चालीस", "इकतालीस", "बयालीस", "तैंतालीस", "चवालीस", "पैंतालीस", "छियालीस", "सैंतालीस", "अड़तालीस", "उनचास",
  "पचास", "इक्यावन", "बावन", "तिरेपन", "चौवन", "पचपन", "छप्पन", "सत्तावन", "अट्ठावन", "उनसठ",
  "साठ", "इकसठ", "बासठ", "तिरेसठ", "चौंसठ", "पैंसठ", "छियासठ", "सड़सठ", "अड़सठ", "उनहत्तर",
  "सत्तर", "इकहत्तर", "बहत्तर", "तिहत्तर", "चौहत्तर", "पचहत्तर", "छिहत्तर", "सतहत्तर", "अठहत्तर", "उन्यासी",
  "अस्सी", "इक्यासी", "बयासी", "तिरासी", "चौरासी", "पचासी", "छियासी", "सत्तासी", "अट्ठासी", "नवासी",
  "नब्बे", "इक्यानवे", "बानवे", "तिरानवे", "चौरानवे", "पंचानवे", "छियानवे", "सत्तानवे", "अट्ठानवे", "निन्यानवे",
];

interface Lexicon {
  below100: (n: number) => string;
  hundred: string;
  thousand: string;
  lakh: string;
  crore: string;
}

const LEXICON: Record<Locale, Lexicon> = {
  en: {
    below100: enBelow100,
    hundred: "Hundred",
    thousand: "Thousand",
    lakh: "Lakh",
    crore: "Crore",
  },
  hi: {
    below100: (n) => HI_0_99[n]!,
    hundred: "सौ",
    thousand: "हज़ार",
    lakh: "लाख",
    crore: "करोड़",
  },
};

/** Whole number → words in the Indian system (hundred, thousand, lakh, crore). */
export function integerToWords(n: number, locale: Locale = "en"): string {
  if (!Number.isSafeInteger(n) || n < 0)
    throw new RangeError(`Expected a non-negative integer, got ${n}`);
  const lex = LEXICON[locale];
  if (n === 0) return lex.below100(0);

  const parts: string[] = [];
  const crore = Math.floor(n / 10_000_000);
  if (crore > 0) parts.push(`${integerToWords(crore, locale)} ${lex.crore}`);

  let rest = n % 10_000_000;
  const lakh = Math.floor(rest / 100_000);
  rest %= 100_000;
  const thousand = Math.floor(rest / 1_000);
  rest %= 1_000;
  const hundred = Math.floor(rest / 100);
  const below100 = rest % 100;

  if (lakh > 0) parts.push(`${lex.below100(lakh)} ${lex.lakh}`);
  if (thousand > 0) parts.push(`${lex.below100(thousand)} ${lex.thousand}`);
  if (hundred > 0) parts.push(`${lex.below100(hundred)} ${lex.hundred}`);
  if (below100 > 0) parts.push(lex.below100(below100));
  return parts.join(" ");
}

/**
 * Paise → invoice-style words.
 * en: "Rupees One Lakh Twenty Three Thousand and Fifty Paise Only"
 * hi: "एक लाख तेईस हज़ार रुपये और पचास पैसे मात्र"
 */
export function amountInWords(amount: Paise, locale: Locale = "en"): string {
  const negative = amount < 0;
  const abs = Math.abs(Math.round(amount));
  const rupees = Math.floor(abs / 100);
  const paise = abs % 100;

  if (locale === "hi") {
    let text = `${integerToWords(rupees, "hi")} रुपये`;
    if (paise > 0) text += ` और ${integerToWords(paise, "hi")} पैसे`;
    return `${negative ? "ऋण " : ""}${text} मात्र`;
  }

  let text = `Rupees ${integerToWords(rupees, "en")}`;
  if (paise > 0) text += ` and ${integerToWords(paise, "en")} Paise`;
  return `${negative ? "Minus " : ""}${text} Only`;
}

const CURRENCY_NAMES: Record<string, [string, string]> = {
  USD: ["US Dollars", "Cents"],
  EUR: ["Euros", "Cents"],
  GBP: ["Pounds Sterling", "Pence"],
  AED: ["UAE Dirhams", "Fils"],
  AUD: ["Australian Dollars", "Cents"],
  CAD: ["Canadian Dollars", "Cents"],
  SGD: ["Singapore Dollars", "Cents"],
};

/** Whole number → words in the international system (thousand, million, billion). */
export function integerToWordsIntl(n: number): string {
  if (!Number.isSafeInteger(n) || n < 0)
    throw new RangeError(`Expected a non-negative integer, got ${n}`);
  if (n === 0) return "Zero";
  const scales: [number, string][] = [
    [1_000_000_000, "Billion"],
    [1_000_000, "Million"],
    [1_000, "Thousand"],
  ];
  const parts: string[] = [];
  let rest = n;
  for (const [size, name] of scales) {
    if (rest >= size) {
      parts.push(`${integerToWordsIntl(Math.floor(rest / size))} ${name}`);
      rest %= size;
    }
  }
  if (rest >= 100) {
    parts.push(`${enBelow100(Math.floor(rest / 100))} Hundred`);
    rest %= 100;
  }
  if (rest > 0) parts.push(enBelow100(rest));
  return parts.join(" ");
}

/** Minor units (cents) → "US Dollars One Thousand and Fifty Cents Only". INR uses amountInWords. */
export function currencyInWords(minor: number, currency: string, locale: Locale = "en"): string {
  const names = CURRENCY_NAMES[currency];
  if (!names) return amountInWords(minor, locale);
  const abs = Math.abs(Math.round(minor));
  const major = Math.floor(abs / 100);
  const cents = abs % 100;
  let text = `${names[0]} ${integerToWordsIntl(major)}`;
  if (cents > 0) text += ` and ${integerToWordsIntl(cents)} ${names[1]}`;
  return `${minor < 0 ? "Minus " : ""}${text} Only`;
}
