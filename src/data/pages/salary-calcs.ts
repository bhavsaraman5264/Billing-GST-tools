import type { Locale } from "../../lib/words";
import type { CompliancePage } from "./compliance";

const COMMON = {
  en: { copy: "Copy result", copied: "Copied!", csv: "Download CSV" },
  hi: { copy: "नतीजा कॉपी करें", copied: "कॉपी हो गया!", csv: "CSV डाउनलोड करें" },
};

const RULES_NOTE = {
  en: "Rules as of November 2026: PF wage ceiling ₹25,000 (from 17 Sep 2026), ESI up to ₹21,000 gross, new-regime tax for 2026-27. They change by notification; check with your HR or CA.",
  hi: "नवंबर 2026 तक के नियम: PF वेतन सीमा ₹25,000 (17 सितंबर 2026 से), ESI ₹21,000 कुल वेतन तक, 2026-27 के लिए नई रिजीम का टैक्स। ये अधिसूचना से बदलते हैं; अपने HR या CA से जाँच लें।",
};

const withCommon = (pages: Record<Locale, CompliancePage>): Record<Locale, CompliancePage> => ({
  en: {
    page: { ...pages.en.page, limitations: [...pages.en.page.limitations, RULES_NOTE.en] },
    ui: { ...COMMON.en, ...pages.en.ui },
  },
  hi: {
    page: { ...pages.hi.page, limitations: [...pages.hi.page.limitations, RULES_NOTE.hi] },
    ui: { ...COMMON.hi, ...pages.hi.ui },
  },
});

export const SALARY_PAGES: Record<string, Record<Locale, CompliancePage>> = {
  "ctc-in-hand": withCommon({
    en: {
      page: {
        title: "CTC to In-hand Salary Calculator 2026-27 (New Tax Regime)",
        description:
          "Turn your CTC into monthly take-home pay: basic, HRA, PF on the ₹25,000 ceiling, ESI, professional tax and new-regime income tax for 2026-27, under the new labour codes.",
        h1: "CTC to In-hand Salary Calculator",
        lead: "See what actually reaches your bank account every month from your CTC.",
        howTo: [
          "Enter your yearly CTC and any variable pay or bonus inside it.",
          "Keep the usual split (basic 50% of CTC, HRA 40% of basic) or change it to match your offer letter.",
          "Choose how PF is paid and your state's professional tax, and read your monthly in-hand.",
        ],
        glance: {
          input: "CTC, basic %, HRA %, PF, variable pay, professional tax",
          output: "Monthly in-hand, full breakup, deductions, yearly tax",
        },
        limitations: [
          "Income tax uses the new regime only (standard deduction ₹75,000). Old-regime deductions like 80C and HRA exemption are not included.",
          "Employer contributions such as NPS, meal cards and insurance are not included.",
        ],
        faq: [
          {
            q: "Why is my in-hand salary lower than CTC ÷ 12?",
            a: "CTC includes the employer's PF, gratuity and sometimes ESI and bonus, which you don't get monthly. From your gross pay, your own PF, professional tax and income tax are also cut.",
          },
          {
            q: "How do the new labour codes change my salary?",
            a: "Since 21 November 2025, wages (basic + DA) must be at least half of your pay for PF and gratuity. If allowances are more than half, PF and gratuity are worked out on the extra too, which can lower in-hand pay a little.",
          },
          {
            q: "How much tax do I pay on ₹12 lakh?",
            a: "Under the new regime for 2026-27, none: taxable income up to ₹12 lakh gets a full rebate, and the ₹75,000 standard deduction means a salary up to ₹12.75 lakh pays no tax.",
          },
          {
            q: "Is PF cut on my full basic?",
            a: "Usually on basic + DA up to ₹25,000 a month (the ceiling from 17 September 2026), so at most ₹3,000 a month. Some employers pay on full basic; choose that option to see the difference.",
          },
        ],
      },
      ui: {
        ctc: "CTC (yearly)",
        basic: "Basic + DA (% of CTC)",
        hra: "HRA (% of basic)",
        hraHint: "50% in metro cities, 40% elsewhere",
        pf: "PF is paid on",
        pfCapped: "Up to ₹25,000",
        pfFull: "Full basic",
        pfNone: "No PF",
        gratuity: "Gratuity is part of my CTC",
        variable: "Variable pay or bonus (yearly, inside CTC)",
        pt: "Professional tax (per month)",
        ptHint: "₹200 in most states that have it; 0 where there is none",
        inHand: "In-hand salary per month",
        yearly: "Take-home in a year (with variable pay)",
        breakup: "Salary breakup",
        colItem: "Component",
        colMonthly: "Monthly",
        colYearly: "Yearly",
        basicRow: "Basic + DA",
        hraRow: "HRA",
        special: "Special allowance",
        gross: "Gross salary",
        employerPf: "Employer PF",
        employerEsi: "Employer ESI",
        gratuityRow: "Gratuity",
        variableRow: "Variable pay",
        ctcRow: "CTC",
        employeePf: "Your PF",
        employeeEsi: "Your ESI",
        ptRow: "Professional tax",
        tax: "Income tax (TDS)",
        net: "In-hand",
        deductions: "Deductions",
        warnBasic:
          "Labour codes: your basic is under half your pay, so PF and gratuity are worked out on ₹{w} a month (half the gross), not only on basic.",
        warnNoFixed: "Variable pay can't be the whole CTC. Lower it to see your monthly pay.",
        esiNote: "ESI applies because gross pay is ₹21,000 a month or less.",
        taxNote:
          "Income tax: new regime 2026-27. Taxable income {t} (after the ₹75,000 standard deduction), tax for the year {y}.",
      },
    },
    hi: {
      page: {
        title: "CTC से इन-हैंड सैलरी कैलकुलेटर 2026-27 (नई टैक्स रिजीम)",
        description:
          "अपने CTC को महीने की इन-हैंड सैलरी में बदलें: बेसिक, HRA, ₹25,000 सीमा पर PF, ESI, प्रोफ़ेशनल टैक्स और 2026-27 की नई रिजीम का इनकम टैक्स, नए लेबर कोड के साथ।",
        h1: "CTC से इन-हैंड सैलरी कैलकुलेटर",
        lead: "देखें कि आपके CTC में से हर महीने असल में कितना बैंक खाते में आता है।",
        howTo: [
          "अपना सालाना CTC और उसमें शामिल वेरिएबल पे या बोनस लिखें।",
          "आम बँटवारा रखें (बेसिक CTC का 50%, HRA बेसिक का 40%) या अपने ऑफ़र लेटर के हिसाब से बदलें।",
          "PF कैसे कटता है और आपके राज्य का प्रोफ़ेशनल टैक्स चुनें, और अपनी मासिक इन-हैंड सैलरी देखें।",
        ],
        glance: {
          input: "CTC, बेसिक %, HRA %, PF, वेरिएबल पे, प्रोफ़ेशनल टैक्स",
          output: "मासिक इन-हैंड, पूरा ब्रेकअप, कटौतियाँ, सालाना टैक्स",
        },
        limitations: [
          "इनकम टैक्स सिर्फ़ नई रिजीम से (स्टैंडर्ड डिडक्शन ₹75,000)। पुरानी रिजीम की 80C और HRA छूट जैसी कटौतियाँ शामिल नहीं हैं।",
          "NPS, मील कार्ड और बीमा जैसे नियोक्ता योगदान शामिल नहीं हैं।",
        ],
        faq: [
          {
            q: "मेरी इन-हैंड सैलरी CTC ÷ 12 से कम क्यों है?",
            a: "CTC में नियोक्ता का PF, ग्रेच्युटी और कभी-कभी ESI और बोनस शामिल होता है, जो हर महीने नहीं मिलता। आपकी कुल सैलरी से आपका अपना PF, प्रोफ़ेशनल टैक्स और इनकम टैक्स भी कटता है।",
          },
          {
            q: "नए लेबर कोड से मेरी सैलरी पर क्या असर है?",
            a: "21 नवंबर 2025 से PF और ग्रेच्युटी के लिए वेतन (बेसिक + DA) कुल वेतन का कम से कम आधा होना चाहिए। भत्ते आधे से ज़्यादा हों तो अतिरिक्त हिस्से पर भी PF और ग्रेच्युटी लगती है, जिससे इन-हैंड थोड़ा कम हो सकता है।",
          },
          {
            q: "₹12 लाख पर कितना टैक्स लगेगा?",
            a: "2026-27 की नई रिजीम में कुछ नहीं: ₹12 लाख तक की टैक्सेबल आय पर पूरी छूट है, और ₹75,000 स्टैंडर्ड डिडक्शन से ₹12.75 लाख तक की सैलरी पर कोई टैक्स नहीं।",
          },
          {
            q: "क्या PF मेरी पूरी बेसिक पर कटता है?",
            a: "आम तौर पर बेसिक + DA पर ₹25,000 महीने तक (17 सितंबर 2026 से लागू सीमा), यानी ज़्यादा से ज़्यादा ₹3,000 महीना। कुछ नियोक्ता पूरी बेसिक पर काटते हैं; फ़र्क देखने के लिए वह विकल्प चुनें।",
          },
        ],
      },
      ui: {
        ctc: "CTC (सालाना)",
        basic: "बेसिक + DA (CTC का %)",
        hra: "HRA (बेसिक का %)",
        hraHint: "मेट्रो शहरों में 50%, बाकी जगह 40%",
        pf: "PF किस पर कटता है",
        pfCapped: "₹25,000 तक",
        pfFull: "पूरी बेसिक",
        pfNone: "PF नहीं",
        gratuity: "ग्रेच्युटी मेरे CTC में शामिल है",
        variable: "वेरिएबल पे या बोनस (सालाना, CTC में शामिल)",
        pt: "प्रोफ़ेशनल टैक्स (प्रति माह)",
        ptHint: "जिन राज्यों में है वहाँ ज़्यादातर ₹200; जहाँ नहीं है वहाँ 0",
        inHand: "हर महीने की इन-हैंड सैलरी",
        yearly: "साल भर में हाथ आने वाली रकम (वेरिएबल पे सहित)",
        breakup: "सैलरी ब्रेकअप",
        colItem: "हिस्सा",
        colMonthly: "मासिक",
        colYearly: "सालाना",
        basicRow: "बेसिक + DA",
        hraRow: "HRA",
        special: "स्पेशल अलाउंस",
        gross: "कुल सैलरी (ग्रॉस)",
        employerPf: "नियोक्ता का PF",
        employerEsi: "नियोक्ता का ESI",
        gratuityRow: "ग्रेच्युटी",
        variableRow: "वेरिएबल पे",
        ctcRow: "CTC",
        employeePf: "आपका PF",
        employeeEsi: "आपका ESI",
        ptRow: "प्रोफ़ेशनल टैक्स",
        tax: "इनकम टैक्स (TDS)",
        net: "इन-हैंड",
        deductions: "कटौतियाँ",
        warnBasic:
          "लेबर कोड: आपकी बेसिक कुल वेतन के आधे से कम है, इसलिए PF और ग्रेच्युटी सिर्फ़ बेसिक पर नहीं, ₹{w} महीने (कुल का आधा) पर निकाली गई है।",
        warnNoFixed: "पूरा CTC वेरिएबल पे नहीं हो सकता। मासिक सैलरी देखने के लिए इसे कम करें।",
        esiNote: "ESI लागू है क्योंकि कुल वेतन ₹21,000 महीना या उससे कम है।",
        taxNote:
          "इनकम टैक्स: नई रिजीम 2026-27। टैक्सेबल आय {t} (₹75,000 स्टैंडर्ड डिडक्शन के बाद), साल का टैक्स {y}।",
      },
    },
  }),

  gratuity: withCommon({
    en: {
      page: {
        title: "Gratuity Calculator 2026: New Labour Code, Fixed-term Rules",
        description:
          "Calculate gratuity with the 15/26 formula under the Code on Social Security: 5 years for permanent staff, 1 year for fixed-term, the ₹20 lakh limit and the tax-free part.",
        h1: "Gratuity Calculator",
        lead: "How much gratuity you get when you leave, under the new labour codes.",
        howTo: [
          "Enter your last monthly basic + DA.",
          "Enter your joining date and last working day.",
          "Choose permanent, fixed-term, or death or disablement, and see your gratuity.",
        ],
        glance: {
          input: "Last basic + DA, joining and leaving dates, type of job",
          output: "Eligibility, years counted, gratuity, tax-free part",
          limits: "Up to the ₹20 lakh ceiling",
        },
        limitations: [
          "For establishments covered by the Code on Social Security (10 or more employees). Your employer may pay more by its own policy.",
          "The ₹20 lakh tax-free limit is for your whole life, across employers.",
        ],
        faq: [
          {
            q: "How is gratuity calculated?",
            a: "Gratuity = last monthly basic + DA × 15 ÷ 26 × years of service. A part year of more than six months counts as a full year: 7 years 7 months counts as 8 years.",
          },
          {
            q: "Do fixed-term employees get gratuity?",
            a: "Yes. Under the Code on Social Security, 2020 (in force from 21 November 2025), a fixed-term employee gets gratuity in proportion after one year of service, instead of five.",
          },
          {
            q: "Is gratuity taxable?",
            a: "For non-government employees, gratuity up to ₹20 lakh in your whole life is tax-free. Anything above that is taxed as salary.",
          },
          {
            q: "Do I get gratuity before 5 years?",
            a: "Permanent employees need 5 years of continuous service, except on death or disablement. Fixed-term employees need 1 year.",
          },
        ],
      },
      ui: {
        wages: "Last basic + DA (per month)",
        wagesHint: "Labour codes: if basic + DA is under half your gross, use half the gross",
        joining: "Joining date",
        leaving: "Last working day",
        kind: "Type of job",
        permanent: "Permanent",
        fixedTerm: "Fixed-term contract",
        deathOrDisablement: "Death or disablement",
        eligible: "Eligible for gratuity",
        notEligible: "Not eligible yet: needs {n} completed years of service.",
        service: "Service",
        counted: "Years counted",
        amount: "Gratuity",
        capped: "Capped at the ₹20 lakh limit.",
        taxFree: "Tax-free",
        taxable: "Taxable",
        formula: "Formula",
        yearsWord: "years",
        monthsWord: "months",
        daysWord: "days",
      },
    },
    hi: {
      page: {
        title: "ग्रेच्युटी कैलकुलेटर 2026: नया लेबर कोड, फ़िक्स्ड-टर्म नियम",
        description:
          "सोशल सिक्योरिटी कोड के तहत 15/26 फ़ॉर्मूले से ग्रेच्युटी निकालें: स्थायी कर्मचारी के लिए 5 साल, फ़िक्स्ड-टर्म के लिए 1 साल, ₹20 लाख सीमा और टैक्स-फ़्री हिस्सा।",
        h1: "ग्रेच्युटी कैलकुलेटर",
        lead: "नौकरी छोड़ने पर नए लेबर कोड के तहत आपको कितनी ग्रेच्युटी मिलेगी।",
        howTo: [
          "अपनी आखिरी मासिक बेसिक + DA लिखें।",
          "नौकरी शुरू करने की तारीख और आखिरी कार्य दिवस लिखें।",
          "स्थायी, फ़िक्स्ड-टर्म, या मृत्यु या अपंगता चुनें, और अपनी ग्रेच्युटी देखें।",
        ],
        glance: {
          input: "आखिरी बेसिक + DA, शुरू और छोड़ने की तारीख, नौकरी का प्रकार",
          output: "पात्रता, गिने गए साल, ग्रेच्युटी, टैक्स-फ़्री हिस्सा",
          limits: "₹20 लाख की सीमा तक",
        },
        limitations: [
          "सोशल सिक्योरिटी कोड के दायरे वाले संस्थानों (10 या ज़्यादा कर्मचारी) के लिए। आपका नियोक्ता अपनी नीति से ज़्यादा दे सकता है।",
          "₹20 लाख की टैक्स-फ़्री सीमा पूरे जीवन के लिए है, सभी नियोक्ताओं को मिलाकर।",
        ],
        faq: [
          {
            q: "ग्रेच्युटी कैसे निकाली जाती है?",
            a: "ग्रेच्युटी = आखिरी मासिक बेसिक + DA × 15 ÷ 26 × नौकरी के साल। छह महीने से ज़्यादा का हिस्सा पूरा साल गिना जाता है: 7 साल 7 महीने को 8 साल गिना जाता है।",
          },
          {
            q: "क्या फ़िक्स्ड-टर्म कर्मचारियों को ग्रेच्युटी मिलती है?",
            a: "हाँ। सोशल सिक्योरिटी कोड, 2020 (21 नवंबर 2025 से लागू) के तहत फ़िक्स्ड-टर्म कर्मचारी को पाँच की जगह एक साल की नौकरी के बाद अनुपात में ग्रेच्युटी मिलती है।",
          },
          {
            q: "क्या ग्रेच्युटी पर टैक्स लगता है?",
            a: "गैर-सरकारी कर्मचारियों के लिए पूरे जीवन में ₹20 लाख तक की ग्रेच्युटी टैक्स-फ़्री है। इससे ज़्यादा पर सैलरी की तरह टैक्स लगता है।",
          },
          {
            q: "क्या 5 साल से पहले ग्रेच्युटी मिलती है?",
            a: "स्थायी कर्मचारियों को 5 साल की लगातार नौकरी चाहिए, मृत्यु या अपंगता को छोड़कर। फ़िक्स्ड-टर्म कर्मचारियों को 1 साल।",
          },
        ],
      },
      ui: {
        wages: "आखिरी बेसिक + DA (प्रति माह)",
        wagesHint: "लेबर कोड: अगर बेसिक + DA कुल वेतन के आधे से कम है तो कुल का आधा लिखें",
        joining: "नौकरी शुरू करने की तारीख",
        leaving: "आखिरी कार्य दिवस",
        kind: "नौकरी का प्रकार",
        permanent: "स्थायी",
        fixedTerm: "फ़िक्स्ड-टर्म कॉन्ट्रैक्ट",
        deathOrDisablement: "मृत्यु या अपंगता",
        eligible: "ग्रेच्युटी के लिए पात्र",
        notEligible: "अभी पात्र नहीं: {n} पूरे साल की नौकरी चाहिए।",
        service: "नौकरी की अवधि",
        counted: "गिने गए साल",
        amount: "ग्रेच्युटी",
        capped: "₹20 लाख की सीमा पर रोका गया।",
        taxFree: "टैक्स-फ़्री",
        taxable: "टैक्सेबल",
        formula: "फ़ॉर्मूला",
        yearsWord: "साल",
        monthsWord: "महीने",
        daysWord: "दिन",
      },
    },
  }),

  pf: withCommon({
    en: {
      page: {
        title: "PF Calculator 2026: EPF on ₹25,000 Ceiling, Employer Share",
        description:
          "Work out monthly EPF: your 12%, the employer's EPF and pension (EPS) split on the new ₹25,000 wage ceiling, and your EPF balance at retirement at 8.25% interest.",
        h1: "PF Calculator",
        lead: "Your monthly PF, where the employer's share goes, and how much you'll have at retirement.",
        howTo: [
          "Enter your monthly basic + DA and whether PF is paid on the ₹25,000 ceiling or full pay.",
          "Enter your current EPF balance, yearly raise and the years until you retire.",
          "See this month's split and the balance year by year; download it as CSV.",
        ],
        glance: {
          input: "Basic + DA, PF basis, balance, raise, interest, years",
          output: "Monthly split, EPF balance year by year (CSV)",
          limits: "Up to 50 years",
        },
        limitations: [
          "Pension (EPS) is paid monthly after 58 and is not in the balance shown.",
          "Interest rates change every year; 8.25% is the rate declared for 2025-26.",
        ],
        faq: [
          {
            q: "How much PF is cut from my salary?",
            a: "12% of basic + DA. On the usual ceiling of ₹25,000 a month (from 17 September 2026) that is at most ₹3,000; if your employer pays on full basic, it is 12% of the full amount.",
          },
          {
            q: "Where does the employer's 12% go?",
            a: "8.33% of wages up to ₹25,000 (at most ₹2,083) goes to your pension (EPS); the rest goes to your EPF account. The employer also pays 0.5% for EDLI insurance and 0.5% admin charges.",
          },
          {
            q: "What interest does EPF earn?",
            a: "8.25% for 2025-26. Interest is worked out monthly on your running balance and added once a year.",
          },
        ],
      },
      ui: {
        wages: "Basic + DA (per month)",
        on: "PF is paid on",
        capped: "Up to ₹25,000",
        full: "Full basic + DA",
        balance: "EPF balance today",
        raise: "Yearly increase in pay",
        rate: "EPF interest rate",
        years: "Years until retirement",
        yearsUnit: "years",
        monthly: "Every month",
        employee: "Your 12%",
        employerEpf: "Employer to your EPF",
        employerEps: "Employer to pension (EPS)",
        edli: "EDLI insurance (employer)",
        admin: "Admin charges (employer)",
        toAccount: "Added to your EPF each month",
        corpus: "EPF balance at retirement",
        growth: "EPF balance year by year",
        colYear: "Year",
        colAdded: "Added",
        colInterest: "Interest",
        colBalance: "Balance",
      },
    },
    hi: {
      page: {
        title: "PF कैलकुलेटर 2026: ₹25,000 सीमा पर EPF, नियोक्ता का हिस्सा",
        description:
          "मासिक EPF निकालें: आपका 12%, नई ₹25,000 वेतन सीमा पर नियोक्ता का EPF और पेंशन (EPS) हिस्सा, और 8.25% ब्याज पर रिटायरमेंट तक आपका EPF बैलेंस।",
        h1: "PF कैलकुलेटर",
        lead: "आपका मासिक PF, नियोक्ता का हिस्सा कहाँ जाता है, और रिटायरमेंट तक आपके पास कितना होगा।",
        howTo: [
          "अपनी मासिक बेसिक + DA लिखें और चुनें कि PF ₹25,000 सीमा पर कटता है या पूरी सैलरी पर।",
          "अभी का EPF बैलेंस, सालाना बढ़ोतरी और रिटायरमेंट तक के साल लिखें।",
          "इस महीने का बँटवारा और साल-दर-साल बैलेंस देखें; CSV में डाउनलोड करें।",
        ],
        glance: {
          input: "बेसिक + DA, PF का आधार, बैलेंस, बढ़ोतरी, ब्याज, साल",
          output: "मासिक बँटवारा, साल-दर-साल EPF बैलेंस (CSV)",
          limits: "50 साल तक",
        },
        limitations: [
          "पेंशन (EPS) 58 के बाद हर महीने मिलती है और दिखाए गए बैलेंस में शामिल नहीं है।",
          "ब्याज दर हर साल बदलती है; 8.25% 2025-26 के लिए घोषित दर है।",
        ],
        faq: [
          {
            q: "मेरी सैलरी से कितना PF कटता है?",
            a: "बेसिक + DA का 12%। आम ₹25,000 महीने की सीमा (17 सितंबर 2026 से) पर यह ज़्यादा से ज़्यादा ₹3,000 है; अगर नियोक्ता पूरी बेसिक पर देता है तो पूरी रकम का 12%।",
          },
          {
            q: "नियोक्ता का 12% कहाँ जाता है?",
            a: "₹25,000 तक के वेतन का 8.33% (ज़्यादा से ज़्यादा ₹2,083) आपकी पेंशन (EPS) में जाता है; बाकी आपके EPF खाते में। नियोक्ता EDLI बीमा के लिए 0.5% और 0.5% एडमिन चार्ज भी देता है।",
          },
          {
            q: "EPF पर कितना ब्याज मिलता है?",
            a: "2025-26 के लिए 8.25%। ब्याज हर महीने के बैलेंस पर निकलता है और साल में एक बार जुड़ता है।",
          },
        ],
      },
      ui: {
        wages: "बेसिक + DA (प्रति माह)",
        on: "PF किस पर कटता है",
        capped: "₹25,000 तक",
        full: "पूरी बेसिक + DA",
        balance: "आज का EPF बैलेंस",
        raise: "वेतन में सालाना बढ़ोतरी",
        rate: "EPF ब्याज दर",
        years: "रिटायरमेंट तक के साल",
        yearsUnit: "साल",
        monthly: "हर महीने",
        employee: "आपका 12%",
        employerEpf: "नियोक्ता से आपके EPF में",
        employerEps: "नियोक्ता से पेंशन (EPS) में",
        edli: "EDLI बीमा (नियोक्ता)",
        admin: "एडमिन चार्ज (नियोक्ता)",
        toAccount: "हर महीने आपके EPF में जुड़ता है",
        corpus: "रिटायरमेंट पर EPF बैलेंस",
        growth: "साल-दर-साल EPF बैलेंस",
        colYear: "साल",
        colAdded: "जुड़ा",
        colInterest: "ब्याज",
        colBalance: "बैलेंस",
      },
    },
  }),
};
