/**
 * HR letters (offer, appointment, experience, relieving, salary certificate): pure data + wording.
 * The on-screen preview and the PDF (lib/pdf/hr-letters.ts) both draw what `letterContent` returns,
 * so they can never disagree. Hindi wording avoids gendered verbs because we do not ask for gender.
 */
import { addDays, addMonths, daysBetween } from "./gst/dates";
import { formatInr, type Paise } from "./money";
import { calcSalary, type PayLine } from "./payroll";
import { amountInWords, type Locale } from "./words";

export const HR_LETTER_KINDS = [
  "offer",
  "appointment",
  "experience",
  "relieving",
  "salary_certificate",
] as const;
export type HrLetterKind = (typeof HR_LETTER_KINDS)[number];

/** Which catalog tool hosts each letter. */
export const HR_LETTER_TOOL_IDS: Record<HrLetterKind, string> = {
  offer: "offer-letter",
  appointment: "appointment-letter",
  experience: "experience-letter",
  relieving: "relieving-letter",
  salary_certificate: "salary-certificate",
};

/** One draft is shared by all five letters, so company and employee are typed only once. */
export interface HrLetterInput {
  company: { name: string; address: string };
  signatory: { name: string; title: string };
  refNo: string;
  letterDate: string;
  employee: {
    name: string;
    code: string;
    address: string;
    designation: string;
    department: string;
  };
  location: string;
  joiningDate: string;
  lastWorkingDay: string;
  resignationDate: string;
  /** Last date to accept an offer. */
  offerValidUntil: string;
  probationMonths: number;
  noticeDays: number;
  workingHours: string;
  /** Monthly amounts. */
  earnings: PayLine[];
  deductions: PayLine[];
  /** Experience letter: add the satisfactory work and conduct line. */
  goodConduct: boolean;
  /** Relieving letter: state that handover and dues are complete. */
  duesCleared: boolean;
  /** Salary certificate: why it is being issued, e.g. "a home loan". */
  purpose: string;
  /** Extra terms or remarks, one paragraph per line. */
  extra: string;
}

export interface PayTotals {
  gross: Paise;
  annual: Paise;
  totalDeductions: Paise;
  net: Paise;
  wageShareBp: number;
}

export function calcPay(earnings: PayLine[], deductions: PayLine[]): PayTotals {
  // Letters are never prorated, so any month gives the same result.
  const r = calcSalary({
    employer: { name: "", address: "" },
    employee: {
      name: "",
      code: "",
      designation: "",
      department: "",
      pan: "",
      uan: "",
      bankAccount: "",
      joiningDate: "",
    },
    month: "2026-01",
    paidDays: 0,
    earnings,
    deductions,
    prorate: false,
  });
  return {
    gross: r.gross,
    annual: r.gross * 12,
    totalDeductions: r.totalDeductions,
    net: r.net,
    wageShareBp: r.wageShareBp,
  };
}

export interface Tenure {
  years: number;
  months: number;
  days: number;
}

/** Length of service, counting both the first and the last day. */
export function tenure(fromIso: string, toIso: string): Tenure {
  const end = addDays(toIso, 1);
  if (end <= fromIso) return { years: 0, months: 0, days: 0 };
  let total = (Number(end.slice(0, 4)) - Number(fromIso.slice(0, 4))) * 12;
  total += Number(end.slice(5, 7)) - Number(fromIso.slice(5, 7));
  if (addMonths(fromIso, total) > end) total -= 1;
  return {
    years: Math.floor(total / 12),
    months: total % 12,
    days: daysBetween(addMonths(fromIso, total), end),
  };
}

/** "2 years 3 months". Days are shown only for service under a month. */
export function formatTenure(t: Tenure, locale: Locale): string {
  const hi = locale === "hi";
  const part = (n: number, one: string, many: string) => (n ? `${n} ${n === 1 ? one : many}` : "");
  const parts = [
    part(t.years, hi ? "साल" : "year", hi ? "साल" : "years"),
    part(t.months, hi ? "महीना" : "month", hi ? "महीने" : "months"),
  ].filter(Boolean);
  return parts.length
    ? parts.join(" ")
    : part(t.days, hi ? "दिन" : "day", hi ? "दिन" : "days") || (hi ? "0 दिन" : "0 days");
}

export function formatLetterDate(iso: string, locale: Locale): string {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d).toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export type HrLetterError =
  | "companyName"
  | "employeeName"
  | "designation"
  | "joiningDate"
  | "lastWorkingDay"
  | "signatoryName"
  | "payMissing"
  | "lastBeforeJoining";

export type HrLetterWarning =
  "lowWageShare" | "offerExpired" | "resignationAfterLastDay" | "netNegative";

const needsLastDay = (k: HrLetterKind) => k === "experience" || k === "relieving";
const showsCtc = (k: HrLetterKind) => k === "offer" || k === "appointment";

/** Errors block the download; warnings only inform. */
export function hrLetterIssues(
  kind: HrLetterKind,
  input: HrLetterInput,
): { errors: HrLetterError[]; warnings: HrLetterWarning[] } {
  const errors: HrLetterError[] = [];
  const warnings: HrLetterWarning[] = [];
  const pay = calcPay(input.earnings, input.deductions);

  if (!input.company.name.trim()) errors.push("companyName");
  if (!input.employee.name.trim()) errors.push("employeeName");
  if (!input.employee.designation.trim()) errors.push("designation");
  if (!input.joiningDate) errors.push("joiningDate");
  if (needsLastDay(kind) && !input.lastWorkingDay) errors.push("lastWorkingDay");
  if (!input.signatory.name.trim()) errors.push("signatoryName");
  if ((showsCtc(kind) || kind === "salary_certificate") && pay.gross <= 0) {
    errors.push("payMissing");
  }
  if (
    needsLastDay(kind) &&
    input.joiningDate &&
    input.lastWorkingDay &&
    input.lastWorkingDay < input.joiningDate
  ) {
    errors.push("lastBeforeJoining");
  }

  if (showsCtc(kind) && pay.gross > 0 && pay.wageShareBp < 5000) warnings.push("lowWageShare");
  if (kind === "offer" && input.offerValidUntil && input.offerValidUntil < input.letterDate) {
    warnings.push("offerExpired");
  }
  if (
    kind === "relieving" &&
    input.resignationDate &&
    input.lastWorkingDay &&
    input.resignationDate > input.lastWorkingDay
  ) {
    warnings.push("resignationAfterLastDay");
  }
  if (kind === "salary_certificate" && pay.net < 0) warnings.push("netNegative");
  return { errors, warnings };
}

export interface PayRow {
  label: string;
  monthly: Paise;
  /** Only filled on offer and appointment letters. */
  annual?: Paise;
  /** A total row, drawn in bold. */
  total?: boolean;
}

export type LetterBlock =
  | { type: "p"; text: string }
  | { type: "numbered"; items: string[] }
  | { type: "pay"; rows: PayRow[]; annual: boolean };

export interface LetterContent {
  title: string;
  /** "To whom it may concern" letters have no addressee. */
  addressee: string[];
  subject?: string;
  salutation?: string;
  blocks: LetterBlock[];
  signOff: string;
  /** Offer and appointment letters end with a place for the employee to sign. */
  acceptance?: string;
  labels: {
    ref: string;
    date: string;
    component: string;
    monthly: string;
    annual: string;
    signature: string;
    signed: string;
    page: string;
  };
}

const TEXT = {
  en: {
    titles: {
      offer: "OFFER LETTER",
      appointment: "APPOINTMENT LETTER",
      experience: "EXPERIENCE LETTER",
      relieving: "RELIEVING LETTER",
      salary_certificate: "SALARY CERTIFICATE",
    },
    concern: "TO WHOM IT MAY CONCERN",
    dear: (n: string) => `Dear ${n},`,
    subject: "Subject",
    code: (c: string) => ` (Employee code: ${c})`,
    dept: (d: string) => ` in the ${d} department`,
    signOff: "Yours sincerely,",
    signFor: (c: string) => `For ${c}`,
    labels: {
      ref: "Ref. No.",
      date: "Date",
      component: "Salary component",
      monthly: "Monthly (₹)",
      annual: "Yearly (₹)",
      signature: "Authorised signatory",
      signed: "Employee signature and date",
      page: "Page",
    },
    gross: "Gross salary",
    ctc: "Total (CTC)",
    totalDed: "Total deductions",
    net: "Net salary",
    offer: {
      subject: (d: string) => `Offer of employment as ${d}`,
      intro: (d: string, dept: string, co: string, loc: string, join: string) =>
        `We are pleased to offer you the position of ${d}${dept} at ${co}${loc ? `, based at ${loc}` : ""}. Your expected date of joining is ${join}.`,
      pay: (ctc: string, words: string) =>
        `Your annual cost to company (CTC) will be ${ctc} (${words}). The breakup is given below.`,
      probation: (n: number) =>
        `You will be on probation for ${n} ${n === 1 ? "month" : "months"} from your date of joining.`,
      notice: (n: number) =>
        `Either side may end the employment by giving ${n} ${n === 1 ? "day's" : "days'"} written notice.`,
      condition:
        "This offer depends on the details and documents you have given us being correct. A detailed appointment letter will be issued when you join.",
      accept: (by: string) =>
        by
          ? `To accept this offer, please sign and return a copy of this letter by ${by}.`
          : "To accept this offer, please sign and return a copy of this letter.",
      close: "We look forward to having you with us.",
      acceptance: "I accept this offer on the terms given above.",
    },
    appointment: {
      subject: (d: string) => `Appointment as ${d}`,
      intro: (d: string, dept: string, co: string, join: string) =>
        `We are pleased to appoint you as ${d}${dept} at ${co} with effect from ${join}, on the following terms:`,
      place: (l: string) => `Place of work: Your place of work will be ${l}.`,
      pay: (ctc: string, words: string) =>
        `Salary: Your annual cost to company (CTC) will be ${ctc} (${words}), as per the breakup below.`,
      probation: (n: number) =>
        `Probation: You will be on probation for ${n} ${n === 1 ? "month" : "months"} from your date of joining.`,
      hours: (h: string) => `Working hours: ${h}.`,
      notice: (n: number) =>
        `Notice period: Either side may end the employment by giving ${n} ${n === 1 ? "day's" : "days'"} written notice.`,
      leave: "Leave: Leave and holidays will be as per company policy and applicable law.",
      benefits:
        "Statutory benefits: Provident fund, ESI, gratuity and other statutory benefits will apply as per law.",
      confidentiality:
        "Confidentiality: You will keep the company's confidential information private, during and after your employment.",
      conduct:
        "Conduct: You will follow the company's rules and policies as updated from time to time.",
      accept: "Please sign and return a copy of this letter as your acceptance of these terms.",
      acceptance: "I have read and accept the terms of this appointment.",
    },
    experience: {
      body: (n: string, code: string, co: string, from: string, to: string, t: string) =>
        `This is to certify that ${n}${code} worked with ${co} from ${from} to ${to}, a total of ${t}.`,
      role: (d: string, dept: string) => `The last designation held was ${d}${dept}.`,
      conduct: "During this period, the employee's work and conduct were found to be satisfactory.",
      wish: (n: string) => `We wish ${n} all the best for the future.`,
    },
    relieving: {
      subject: "Relieving from service",
      resigned: (r: string, co: string, to: string) =>
        `This is with reference to your resignation dated ${r}. Your resignation has been accepted and you are relieved from the services of ${co} at the close of business on ${to}.`,
      plain: (co: string, to: string) =>
        `This is to confirm that you are relieved from the services of ${co} at the close of business on ${to}.`,
      role: (join: string, d: string, dept: string) =>
        `You joined us on ${join}, and your last designation was ${d}${dept}.`,
      dues: "You have handed over your work and company property, and all dues have been settled.",
      thanks: "We thank you for your contribution and wish you all the best for the future.",
    },
    certificate: {
      body: (n: string, code: string, co: string, d: string, dept: string, join: string) =>
        `This is to certify that ${n}${code} has been working with ${co} as ${d}${dept} since ${join}.`,
      table: "The monthly salary details are given below.",
      net: (a: string, w: string) => `Net monthly salary: ${a} (${w}).`,
      purpose: (p: string) => `This certificate is issued at the employee's request for ${p}.`,
      plain: "This certificate is issued at the employee's request.",
    },
  },
  hi: {
    titles: {
      offer: "ऑफ़र लेटर",
      appointment: "नियुक्ति पत्र",
      experience: "अनुभव प्रमाण पत्र",
      relieving: "कार्यमुक्ति पत्र",
      salary_certificate: "वेतन प्रमाण पत्र",
    },
    concern: "जिनसे भी संबंधित हो",
    dear: (n: string) => `प्रिय ${n},`,
    subject: "विषय",
    code: (c: string) => ` (कर्मचारी कोड: ${c})`,
    dept: (d: string) => ` (${d} विभाग)`,
    signOff: "भवदीय,",
    signFor: (c: string) => `कृते ${c}`,
    labels: {
      ref: "संदर्भ सं.",
      date: "तारीख",
      component: "वेतन घटक",
      monthly: "मासिक (₹)",
      annual: "वार्षिक (₹)",
      signature: "अधिकृत हस्ताक्षरकर्ता",
      signed: "कर्मचारी के हस्ताक्षर और तारीख",
      page: "पेज",
    },
    gross: "कुल वेतन",
    ctc: "कुल (CTC)",
    totalDed: "कुल कटौती",
    net: "शुद्ध वेतन",
    offer: {
      subject: (d: string) => `${d} पद के लिए नौकरी का प्रस्ताव`,
      intro: (d: string, dept: string, co: string, loc: string, join: string) =>
        `हमें ${co} में ${d}${dept} पद का प्रस्ताव देते हुए खुशी है${loc ? `, जिसका कार्यस्थल ${loc} होगा` : ""}। जॉइनिंग की संभावित तारीख ${join} है।`,
      pay: (ctc: string, words: string) =>
        `आपकी वार्षिक कॉस्ट टू कंपनी (CTC) ${ctc} (${words}) होगी। इसका ब्योरा नीचे दिया गया है।`,
      probation: (n: number) => `जॉइनिंग की तारीख से ${n} महीने की परिवीक्षा अवधि होगी।`,
      notice: (n: number) => `कोई भी पक्ष ${n} दिन का लिखित नोटिस देकर नौकरी समाप्त कर सकता है।`,
      condition:
        "यह प्रस्ताव आपकी दी गई जानकारी और दस्तावेज़ों के सही होने पर निर्भर है। जॉइन करने पर विस्तृत नियुक्ति पत्र दिया जाएगा।",
      accept: (by: string) =>
        by
          ? `यह प्रस्ताव स्वीकार करने के लिए कृपया ${by} तक इस पत्र की एक हस्ताक्षरित प्रति लौटाएँ।`
          : "यह प्रस्ताव स्वीकार करने के लिए कृपया इस पत्र की एक हस्ताक्षरित प्रति लौटाएँ।",
      close: "आपके साथ काम करने की प्रतीक्षा रहेगी।",
      acceptance: "मुझे ऊपर दी गई शर्तों पर यह प्रस्ताव स्वीकार है।",
    },
    appointment: {
      subject: (d: string) => `${d} पद पर नियुक्ति`,
      intro: (d: string, dept: string, co: string, join: string) =>
        `हमें ${join} से ${co} में ${d}${dept} पद पर आपकी नियुक्ति करते हुए खुशी है। नियुक्ति की शर्तें ये हैं:`,
      place: (l: string) => `कार्यस्थल: आपका कार्यस्थल ${l} होगा।`,
      pay: (ctc: string, words: string) =>
        `वेतन: आपकी वार्षिक कॉस्ट टू कंपनी (CTC) ${ctc} (${words}) होगी, जिसका ब्योरा नीचे है।`,
      probation: (n: number) => `परिवीक्षा: जॉइनिंग की तारीख से ${n} महीने की परिवीक्षा अवधि होगी।`,
      hours: (h: string) => `काम के घंटे: ${h}।`,
      notice: (n: number) =>
        `नोटिस अवधि: कोई भी पक्ष ${n} दिन का लिखित नोटिस देकर नौकरी समाप्त कर सकता है।`,
      leave: "छुट्टी: छुट्टियाँ कंपनी की नीति और लागू कानून के अनुसार होंगी।",
      benefits: "वैधानिक लाभ: PF, ESI, ग्रेच्युटी और अन्य वैधानिक लाभ कानून के अनुसार लागू होंगे।",
      confidentiality:
        "गोपनीयता: नौकरी के दौरान और उसके बाद भी कंपनी की गोपनीय जानकारी गोपनीय रखनी होगी।",
      conduct: "आचरण: कंपनी के समय-समय पर अपडेट होने वाले नियमों और नीतियों का पालन करना होगा।",
      accept: "इन शर्तों की स्वीकृति के रूप में कृपया इस पत्र की एक हस्ताक्षरित प्रति लौटाएँ।",
      acceptance: "मैंने इस नियुक्ति की शर्तें पढ़ ली हैं और मुझे स्वीकार हैं।",
    },
    experience: {
      body: (n: string, code: string, co: string, from: string, to: string, t: string) =>
        `प्रमाणित किया जाता है कि ${n}${code} की ${co} में सेवा अवधि ${from} से ${to} तक, कुल ${t} रही।`,
      role: (d: string, dept: string) => `अंतिम पद ${d}${dept} था।`,
      conduct: "इस अवधि में कर्मचारी का काम और आचरण संतोषजनक पाया गया।",
      wish: (n: string) => `${n} के उज्ज्वल भविष्य के लिए हमारी शुभकामनाएँ।`,
    },
    relieving: {
      subject: "सेवा से कार्यमुक्ति",
      resigned: (r: string, co: string, to: string) =>
        `यह आपके ${r} के इस्तीफ़े के संदर्भ में है। आपका इस्तीफ़ा स्वीकार कर लिया गया है और ${to} को कार्य समय की समाप्ति पर आपको ${co} की सेवा से कार्यमुक्त किया जाता है।`,
      plain: (co: string, to: string) =>
        `${to} को कार्य समय की समाप्ति पर आपको ${co} की सेवा से कार्यमुक्त किया जाता है।`,
      role: (join: string, d: string, dept: string) =>
        `आपकी जॉइनिंग की तारीख ${join} और अंतिम पद ${d}${dept} था।`,
      dues: "आपके काम और कंपनी की संपत्ति का हस्तांतरण हो चुका है और सभी बकाया का निपटारा हो गया है।",
      thanks: "आपके योगदान के लिए धन्यवाद और भविष्य के लिए शुभकामनाएँ।",
    },
    certificate: {
      body: (n: string, code: string, co: string, d: string, dept: string, join: string) =>
        `प्रमाणित किया जाता है कि ${n}${code} ${join} से ${co} में ${d}${dept} पद पर कार्यरत हैं।`,
      table: "मासिक वेतन का ब्योरा नीचे दिया गया है।",
      net: (a: string, w: string) => `शुद्ध मासिक वेतन: ${a} (${w})।`,
      purpose: (p: string) => `यह प्रमाण पत्र कर्मचारी के अनुरोध पर ${p} के लिए जारी किया गया है।`,
      plain: "यह प्रमाण पत्र कर्मचारी के अनुरोध पर जारी किया गया है।",
    },
  },
};

const paragraphs = (value: string): string[] =>
  value
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

export function letterContent(
  kind: HrLetterKind,
  input: HrLetterInput,
  locale: Locale,
): LetterContent {
  const T = TEXT[locale];
  const e = input.employee;
  const pay = calcPay(input.earnings, input.deductions);
  const blank = "—";
  const co = input.company.name.trim() || blank;
  const name = e.name.trim() || blank;
  const role = e.designation.trim() || blank;
  const dept = e.department.trim() ? T.dept(e.department.trim()) : "";
  const code = e.code.trim() ? T.code(e.code.trim()) : "";
  const loc = input.location.trim();
  const when = (iso: string) => (iso ? formatLetterDate(iso, locale) : blank);
  const join = when(input.joiningDate);
  const last = when(input.lastWorkingDay);
  const extra = paragraphs(input.extra);
  const p = (text: string): LetterBlock => ({ type: "p", text });

  const ctcRows: PayRow[] = [
    ...input.earnings
      .filter((l) => l.label.trim() || l.amount)
      .map((l) => ({ label: l.label, monthly: l.amount, annual: l.amount * 12 })),
    { label: T.ctc, monthly: pay.gross, annual: pay.annual, total: true },
  ];
  const ctcAmount = formatInr(pay.annual);
  const ctcWords = amountInWords(pay.annual, locale);

  const content: LetterContent = {
    title: T.titles[kind],
    addressee: [],
    blocks: [],
    signOff: T.signFor(co),
    labels: T.labels,
  };
  const dear = () => {
    content.addressee = [name, ...paragraphs(e.address)];
    content.salutation = T.dear(name);
  };

  switch (kind) {
    case "offer": {
      const O = T.offer;
      dear();
      content.subject = `${T.subject}: ${O.subject(role)}`;
      content.acceptance = O.acceptance;
      content.blocks = [
        p(O.intro(role, dept, co, loc, join)),
        p(O.pay(ctcAmount, ctcWords)),
        { type: "pay", rows: ctcRows, annual: true },
        ...(input.probationMonths > 0 ? [p(O.probation(input.probationMonths))] : []),
        ...(input.noticeDays > 0 ? [p(O.notice(input.noticeDays))] : []),
        p(O.condition),
        ...extra.map(p),
        p(O.accept(input.offerValidUntil ? when(input.offerValidUntil) : "")),
        p(O.close),
      ];
      break;
    }
    case "appointment": {
      const A = T.appointment;
      dear();
      content.subject = `${T.subject}: ${A.subject(role)}`;
      content.acceptance = A.acceptance;
      content.blocks = [
        p(A.intro(role, dept, co, join)),
        {
          type: "numbered",
          items: [
            ...(loc ? [A.place(loc)] : []),
            A.pay(ctcAmount, ctcWords),
            ...(input.probationMonths > 0 ? [A.probation(input.probationMonths)] : []),
            ...(input.workingHours.trim()
              ? [A.hours(input.workingHours.trim().replace(/[.।]$/, ""))]
              : []),
            ...(input.noticeDays > 0 ? [A.notice(input.noticeDays)] : []),
            A.leave,
            A.benefits,
            A.confidentiality,
            A.conduct,
            ...extra,
          ],
        },
        { type: "pay", rows: ctcRows, annual: true },
        p(A.accept),
      ];
      break;
    }
    case "experience": {
      const X = T.experience;
      const served = input.joiningDate && input.lastWorkingDay;
      const length = served
        ? formatTenure(tenure(input.joiningDate, input.lastWorkingDay), locale)
        : blank;
      content.subject = T.concern;
      content.blocks = [
        p(X.body(name, code, co, join, last, length)),
        p(X.role(role, dept)),
        ...(input.goodConduct ? [p(X.conduct)] : []),
        ...extra.map(p),
        p(X.wish(name)),
      ];
      break;
    }
    case "relieving": {
      const R = T.relieving;
      dear();
      content.subject = `${T.subject}: ${R.subject}`;
      content.blocks = [
        p(
          input.resignationDate
            ? R.resigned(when(input.resignationDate), co, last)
            : R.plain(co, last),
        ),
        p(R.role(join, role, dept)),
        ...(input.duesCleared ? [p(R.dues)] : []),
        ...extra.map(p),
        p(R.thanks),
      ];
      break;
    }
    case "salary_certificate": {
      const C = T.certificate;
      const purpose = input.purpose.trim().replace(/[.।]$/, "");
      content.subject = T.concern;
      content.blocks = [
        p(C.body(name, code, co, role, dept, join)),
        p(C.table),
        {
          type: "pay",
          annual: false,
          rows: [
            ...input.earnings
              .filter((l) => l.label.trim() || l.amount)
              .map((l) => ({ label: l.label, monthly: l.amount })),
            { label: T.gross, monthly: pay.gross, total: true },
            ...input.deductions
              .filter((l) => l.label.trim() || l.amount)
              .map((l) => ({ label: l.label, monthly: l.amount })),
            { label: T.totalDed, monthly: pay.totalDeductions, total: true },
            { label: T.net, monthly: pay.net, total: true },
          ],
        },
        p(C.net(formatInr(pay.net), amountInWords(pay.net, locale))),
        ...extra.map(p),
        p(purpose ? C.purpose(purpose) : C.plain),
      ];
      break;
    }
  }
  if (content.addressee.length > 0) content.signOff = `${T.signOff}\n${T.signFor(co)}`;
  return content;
}
