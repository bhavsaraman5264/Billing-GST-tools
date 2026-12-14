import type { Locale } from "../../lib/words";
import { withCommon } from "./business-calcs";
import type { CompliancePage } from "./compliance";

/**
 * Income tax calculators. Rules as of tax year 2026-27 (Income-tax Act, 2025 and Income-tax
 * Rules, 2026, from 1 April 2026). When a Budget changes slabs, rebate, HRA cities or advance tax
 * dates, update src/lib/hr/income-tax.ts, hra.ts, advance-tax.ts, their tests and this copy.
 */
const CHECK_EN =
  "Tax rules change with each Budget. Check the latest rules or ask your CA before filing or paying.";
const CHECK_HI =
  "हर बजट में टैक्स के नियम बदल सकते हैं। रिटर्न भरने या टैक्स जमा करने से पहले ताज़ा नियम देखें या अपने CA से पूछें।";

export const TAX_PAGES: Record<string, Record<Locale, CompliancePage>> = {
  "income-tax": withCommon({
    en: {
      page: {
        title: "Income Tax Calculator 2026-27: Old vs New Regime",
        description:
          "Compare your income tax under the old and new regimes for 2026-27. Slabs, ₹12 lakh rebate, standard deduction, 80C, 80D, HRA, NPS, home loan, surcharge and cess. Free, no login.",
        h1: "Income Tax Calculator 2026-27",
        lead: "Your tax under both regimes, side by side, and which one saves you more.",
        howTo: [
          "Enter your yearly income from all sources, before any deduction.",
          "Choose salaried or not, and your age group.",
          "Add your deductions for the old regime (80C, 80D, HRA and others).",
          "See the tax under both regimes and which one is cheaper.",
        ],
        glance: {
          input: "Yearly income, salaried or not, age, deductions",
          output: "Tax under the new and old regimes, the saving, tax per month",
          limits: "Tax year 2026-27 (FY 2026-27), resident individuals",
        },
        limitations: [
          "For resident individuals. Capital gains, lottery and other incomes taxed at special rates are not handled separately.",
          "Deductions are taken as you enter them, within their caps; the calculator does not check if you qualify.",
          CHECK_EN,
        ],
        faq: [
          {
            q: "Which regime is better for me?",
            a: "The new regime has lower rates and no tax up to ₹12 lakh of taxable income (₹12.75 lakh salary). The old regime is better only when your deductions are large: roughly ₹4 lakh or more of 80C, 80D, HRA, home-loan interest and NPS together. Enter yours above to see.",
          },
          {
            q: "What are the new regime slabs for 2026-27?",
            a: "Up to ₹4 lakh: nil. ₹4–8 lakh: 5%. ₹8–12 lakh: 10%. ₹12–16 lakh: 15%. ₹16–20 lakh: 20%. ₹20–24 lakh: 25%. Above ₹24 lakh: 30%. A rebate makes the tax nil up to ₹12 lakh of taxable income, and 4% cess is added to the tax.",
          },
          {
            q: "What is the standard deduction?",
            a: "Salaried people and pensioners deduct ₹75,000 from salary in the new regime and ₹50,000 in the old regime, without any proof.",
          },
          {
            q: "Can I switch regimes every year?",
            a: "Salaried people can choose each year when filing the return. People with business income can switch back to the old regime only once.",
          },
        ],
      },
      ui: {
        income: "Yearly income",
        incomeHint: "Salary (gross) plus interest, rent and other income, before deductions",
        kind: "Income from",
        salaried: "Salary or pension",
        notSalaried: "Business or other",
        age: "Your age",
        below60: "Below 60",
        age60: "60 to 79",
        age80: "80 or more",
        oldDed: "Deductions (old regime only)",
        oldDedHint: "Leave at 0 what you don't have. The new regime ignores these.",
        hraExempt: "HRA exemption",
        hraHint: "Work it out with the HRA calculator.",
        sec80c: "80C investments",
        sec80cHint: "PPF, EPF, LIC, ELSS, tuition fees, home-loan principal.",
        sec80d: "80D health insurance",
        sec80dHint: "Self, family and parents.",
        nps: "NPS, own contribution (80CCD(1B))",
        homeLoan: "Home loan interest (own house)",
        other: "Other deductions",
        otherHint: "80G donations, 80E education loan interest, 80TTA savings interest…",
        upTo: "Up to {amt}.",
        same: "Both regimes cost the same",
        newBetter: "New regime saves you {amt}",
        oldBetter: "Old regime saves you {amt}",
        monthly: "About {amt} a month",
        colItem: "",
        colNew: "New regime",
        colOld: "Old regime",
        deductions: "Deductions",
        taxable: "Taxable income",
        slabTax: "Tax on slabs",
        rebate: "Rebate",
        surcharge: "Surcharge",
        cess: "Cess (4%)",
        total: "Total tax",
        note: "Tax year 2026-27. Income and tax are rounded to the nearest ₹10, as the Act requires.",
      },
    },
    hi: {
      page: {
        title: "इनकम टैक्स कैलकुलेटर 2026-27: पुरानी बनाम नई व्यवस्था",
        description:
          "2026-27 के लिए पुरानी और नई टैक्स व्यवस्था में अपना इनकम टैक्स मिलाएँ। स्लैब, ₹12 लाख तक छूट, स्टैंडर्ड डिडक्शन, 80C, 80D, HRA, NPS, होम लोन, सरचार्ज और सेस। मुफ़्त, बिना लॉगिन।",
        h1: "इनकम टैक्स कैलकुलेटर 2026-27",
        lead: "दोनों व्यवस्थाओं में आपका टैक्स आमने-सामने, और किसमें ज़्यादा बचत है।",
        howTo: [
          "सभी स्रोतों से अपनी सालाना आमदनी लिखें, किसी कटौती से पहले।",
          "नौकरीपेशा हैं या नहीं, और अपनी उम्र चुनें।",
          "पुरानी व्यवस्था के लिए अपनी कटौतियाँ जोड़ें (80C, 80D, HRA और बाकी)।",
          "दोनों व्यवस्थाओं में टैक्स देखें और कौन-सी सस्ती है।",
        ],
        glance: {
          input: "सालाना आमदनी, नौकरी या नहीं, उम्र, कटौतियाँ",
          output: "नई और पुरानी व्यवस्था में टैक्स, बचत, हर महीने का टैक्स",
          limits: "टैक्स वर्ष 2026-27, भारत के निवासी व्यक्ति",
        },
        limitations: [
          "भारत के निवासी व्यक्तियों के लिए। कैपिटल गेन, लॉटरी और खास दरों वाली दूसरी आमदनी अलग से नहीं गिनी जाती।",
          "कटौतियाँ जैसी आप लिखते हैं वैसी ही, उनकी सीमा के अंदर ली जाती हैं; आप उनके हक़दार हैं या नहीं, यह कैलकुलेटर नहीं जाँचता।",
          CHECK_HI,
        ],
        faq: [
          {
            q: "मेरे लिए कौन-सी व्यवस्था बेहतर है?",
            a: "नई व्यवस्था में दरें कम हैं और ₹12 लाख टैक्स योग्य आमदनी (₹12.75 लाख सैलरी) तक कोई टैक्स नहीं। पुरानी व्यवस्था तभी बेहतर है जब आपकी कटौतियाँ बड़ी हों: 80C, 80D, HRA, होम लोन ब्याज और NPS मिलाकर लगभग ₹4 लाख या ज़्यादा। ऊपर अपनी कटौतियाँ लिखकर देखें।",
          },
          {
            q: "2026-27 के लिए नई व्यवस्था के स्लैब क्या हैं?",
            a: "₹4 लाख तक: शून्य। ₹4–8 लाख: 5%। ₹8–12 लाख: 10%। ₹12–16 लाख: 15%। ₹16–20 लाख: 20%। ₹20–24 लाख: 25%। ₹24 लाख से ऊपर: 30%। छूट (रिबेट) से ₹12 लाख टैक्स योग्य आमदनी तक टैक्स शून्य हो जाता है, और टैक्स पर 4% सेस जुड़ता है।",
          },
          {
            q: "स्टैंडर्ड डिडक्शन क्या है?",
            a: "नौकरीपेशा और पेंशन पाने वाले नई व्यवस्था में सैलरी से ₹75,000 और पुरानी व्यवस्था में ₹50,000 बिना किसी सबूत के घटाते हैं।",
          },
          {
            q: "क्या मैं हर साल व्यवस्था बदल सकता हूँ?",
            a: "नौकरीपेशा लोग हर साल रिटर्न भरते समय चुन सकते हैं। बिज़नेस की आमदनी वाले लोग पुरानी व्यवस्था में सिर्फ़ एक बार लौट सकते हैं।",
          },
        ],
      },
      ui: {
        income: "सालाना आमदनी",
        incomeHint: "सैलरी (ग्रॉस) और ब्याज, किराया और दूसरी आमदनी, कटौती से पहले",
        kind: "आमदनी किससे",
        salaried: "सैलरी या पेंशन",
        notSalaried: "बिज़नेस या दूसरी",
        age: "आपकी उम्र",
        below60: "60 से कम",
        age60: "60 से 79",
        age80: "80 या ज़्यादा",
        oldDed: "कटौतियाँ (सिर्फ़ पुरानी व्यवस्था)",
        oldDedHint: "जो आपके पास नहीं है उसे 0 रहने दें। नई व्यवस्था इन्हें नहीं गिनती।",
        hraExempt: "HRA छूट",
        hraHint: "HRA कैलकुलेटर से निकालें।",
        sec80c: "80C निवेश",
        sec80cHint: "PPF, EPF, LIC, ELSS, ट्यूशन फ़ीस, होम लोन का मूलधन।",
        sec80d: "80D हेल्थ इंश्योरेंस",
        sec80dHint: "खुद, परिवार और माता-पिता।",
        nps: "NPS, खुद का योगदान (80CCD(1B))",
        homeLoan: "होम लोन ब्याज (अपना घर)",
        other: "दूसरी कटौतियाँ",
        otherHint: "80G दान, 80E एजुकेशन लोन ब्याज, 80TTA बचत खाते का ब्याज…",
        upTo: "{amt} तक।",
        same: "दोनों व्यवस्थाओं में टैक्स बराबर है",
        newBetter: "नई व्यवस्था में {amt} की बचत",
        oldBetter: "पुरानी व्यवस्था में {amt} की बचत",
        monthly: "लगभग {amt} हर महीने",
        colItem: "",
        colNew: "नई व्यवस्था",
        colOld: "पुरानी व्यवस्था",
        deductions: "कटौतियाँ",
        taxable: "टैक्स योग्य आमदनी",
        slabTax: "स्लैब पर टैक्स",
        rebate: "छूट (रिबेट)",
        surcharge: "सरचार्ज",
        cess: "सेस (4%)",
        total: "कुल टैक्स",
        note: "टैक्स वर्ष 2026-27। आमदनी और टैक्स कानून के हिसाब से नज़दीकी ₹10 तक पूरे किए गए हैं।",
      },
    },
  }),

  hra: withCommon({
    en: {
      page: {
        title: "HRA Exemption Calculator 2026-27 (8 Metro Cities at 50%)",
        description:
          "Find how much of your HRA is tax-free. From April 2026 Bengaluru, Hyderabad, Pune and Ahmedabad join Delhi, Mumbai, Kolkata and Chennai at 50%. Monthly or yearly. Free.",
        h1: "HRA Exemption Calculator",
        lead: "How much of your house rent allowance is tax-free, and how much is taxed.",
        howTo: [
          "Choose monthly or yearly, and enter your basic salary plus DA.",
          "Enter the HRA you get and the rent you pay.",
          "Choose whether you live in one of the 8 listed cities.",
          "See the tax-free HRA: the smallest of the three limits.",
        ],
        glance: {
          input: "Basic + DA, HRA received, rent paid, city",
          output: "Tax-free HRA, taxable HRA, the three limits",
          limits: "Old regime only, rules from 1 April 2026",
        },
        limitations: [
          "HRA exemption is allowed only in the old regime. The new regime taxes all of HRA.",
          "If your rent changed during the year, work out each period separately and add them up.",
          CHECK_EN,
        ],
        faq: [
          {
            q: "How is the HRA exemption worked out?",
            a: "It is the least of three amounts: the HRA you actually get; 50% of basic + DA in Delhi, Mumbai, Kolkata, Chennai, Bengaluru, Hyderabad, Pune or Ahmedabad (40% elsewhere); and the rent you pay minus 10% of basic + DA.",
          },
          {
            q: "Which cities get 50% from April 2026?",
            a: "The Income-tax Rules, 2026 added Bengaluru, Hyderabad, Pune and Ahmedabad to Delhi, Mumbai, Kolkata and Chennai. Everywhere else the limit is 40%.",
          },
          {
            q: "Do I need my landlord's PAN?",
            a: "Your employer asks for it when the rent is more than ₹1 lakh a year. The new form for claims (Form 124, earlier 12BB) also asks how you are related to the landlord.",
          },
          {
            q: "I pay rent but get no HRA. Can I still save tax?",
            a: "Self-employed people, and employees without HRA, may claim rent under the old 80GG rule, up to ₹5,000 a month. This calculator is only for HRA.",
          },
        ],
      },
      ui: {
        period: "Amounts are",
        monthly: "Per month",
        yearly: "Per year",
        basic: "Basic salary + DA",
        basicHint: "Only the DA that counts for retirement benefits",
        hra: "HRA received",
        rent: "Rent paid",
        city: "Where do you live?",
        metro: "One of the 8 cities",
        other: "Any other city",
        metroHint: "Delhi, Mumbai, Kolkata, Chennai, Bengaluru, Hyderabad, Pune, Ahmedabad",
        exempt: "Tax-free HRA",
        perYear: "{amt} a year",
        least: "The least of these is tax-free:",
        limitReceived: "HRA received",
        limitCity: "{p}% of basic + DA",
        limitRent: "Rent minus 10% of basic + DA",
        taxable: "Taxable HRA",
        note: "Old regime only. Keep rent receipts; give the landlord's PAN if rent is over ₹1 lakh a year.",
      },
    },
    hi: {
      page: {
        title: "HRA छूट कैलकुलेटर 2026-27 (8 मेट्रो शहरों में 50%)",
        description:
          "जानें आपका कितना HRA टैक्स-फ़्री है। अप्रैल 2026 से बेंगलुरु, हैदराबाद, पुणे और अहमदाबाद भी दिल्ली, मुंबई, कोलकाता और चेन्नई के साथ 50% वाले शहर। महीने या साल के हिसाब से। मुफ़्त।",
        h1: "HRA छूट कैलकुलेटर",
        lead: "आपके मकान किराया भत्ते का कितना हिस्सा टैक्स-फ़्री है, और कितने पर टैक्स लगेगा।",
        howTo: [
          "महीने या साल चुनें, और अपनी बेसिक सैलरी और DA लिखें।",
          "मिलने वाला HRA और दिया जाने वाला किराया लिखें।",
          "चुनें कि आप 8 शहरों में से किसी में रहते हैं या नहीं।",
          "टैक्स-फ़्री HRA देखें: तीनों सीमाओं में सबसे छोटी रकम।",
        ],
        glance: {
          input: "बेसिक + DA, मिला HRA, दिया किराया, शहर",
          output: "टैक्स-फ़्री HRA, टैक्स वाला HRA, तीनों सीमाएँ",
          limits: "सिर्फ़ पुरानी व्यवस्था, 1 अप्रैल 2026 से लागू नियम",
        },
        limitations: [
          "HRA छूट सिर्फ़ पुरानी टैक्स व्यवस्था में मिलती है। नई व्यवस्था में पूरे HRA पर टैक्स लगता है।",
          "अगर साल में किराया बदला है, तो हर समय का हिसाब अलग निकालकर जोड़ें।",
          CHECK_HI,
        ],
        faq: [
          {
            q: "HRA छूट कैसे निकलती है?",
            a: "तीन रकमों में से सबसे छोटी: असल में मिला HRA; दिल्ली, मुंबई, कोलकाता, चेन्नई, बेंगलुरु, हैदराबाद, पुणे या अहमदाबाद में बेसिक + DA का 50% (बाकी जगह 40%); और दिया गया किराया घटा बेसिक + DA का 10%।",
          },
          {
            q: "अप्रैल 2026 से किन शहरों में 50% मिलता है?",
            a: "इनकम-टैक्स नियम, 2026 ने दिल्ली, मुंबई, कोलकाता और चेन्नई के साथ बेंगलुरु, हैदराबाद, पुणे और अहमदाबाद जोड़े। बाकी सब जगह सीमा 40% है।",
          },
          {
            q: "क्या मकान मालिक का PAN चाहिए?",
            a: "किराया साल में ₹1 लाख से ज़्यादा हो तो नियोक्ता PAN माँगता है। क्लेम का नया फ़ॉर्म (फ़ॉर्म 124, पहले 12BB) मकान मालिक से आपका रिश्ता भी पूछता है।",
          },
          {
            q: "मैं किराया देता हूँ पर HRA नहीं मिलता। क्या टैक्स बचा सकता हूँ?",
            a: "खुद का काम करने वाले और बिना HRA वाले कर्मचारी पुराने 80GG नियम में ₹5,000 महीने तक किराया क्लेम कर सकते हैं। यह कैलकुलेटर सिर्फ़ HRA के लिए है।",
          },
        ],
      },
      ui: {
        period: "रकम किसकी है",
        monthly: "हर महीने",
        yearly: "हर साल",
        basic: "बेसिक सैलरी + DA",
        basicHint: "सिर्फ़ वह DA जो रिटायरमेंट लाभ में गिना जाता है",
        hra: "मिला HRA",
        rent: "दिया गया किराया",
        city: "आप कहाँ रहते हैं?",
        metro: "8 शहरों में से एक",
        other: "कोई दूसरा शहर",
        metroHint: "दिल्ली, मुंबई, कोलकाता, चेन्नई, बेंगलुरु, हैदराबाद, पुणे, अहमदाबाद",
        exempt: "टैक्स-फ़्री HRA",
        perYear: "{amt} सालाना",
        least: "इनमें सबसे छोटी रकम टैक्स-फ़्री है:",
        limitReceived: "मिला HRA",
        limitCity: "बेसिक + DA का {p}%",
        limitRent: "किराया घटा बेसिक + DA का 10%",
        taxable: "टैक्स वाला HRA",
        note: "सिर्फ़ पुरानी व्यवस्था। किराया रसीदें रखें; किराया साल में ₹1 लाख से ज़्यादा हो तो मकान मालिक का PAN दें।",
      },
    },
  }),

  "advance-tax": withCommon({
    en: {
      page: {
        title: "Advance Tax Calculator 2026-27: Due Dates and Interest",
        description:
          "Advance tax instalments due on 15 June, 15 September, 15 December and 15 March, what to pay next, and the interest (old 234C, now section 425) on any shortfall. Free.",
        h1: "Advance Tax Calculator",
        lead: "How much advance tax to pay by each due date, and the interest if you paid less.",
        howTo: [
          "Enter your tax for the year after TDS (use the income tax calculator for it).",
          "Choose regular or presumptive income (44AD / 44ADA, now section 58).",
          "Optionally enter what you already paid in each instalment.",
          "See what to pay next and any interest for the shortfall.",
        ],
        glance: {
          input: "Tax for the year after TDS, presumptive or not, amounts paid",
          output: "Instalments with due dates, next payment, interest on shortfall (CSV)",
          limits: "Tax year 2026-27 onwards",
        },
        limitations: [
          "Interest for paying less than 90% in all (old 234B, now section 424) and for filing late is not included.",
          "Relief when the shortfall comes from capital gains, a lottery or a new business is not applied.",
          CHECK_EN,
        ],
        faq: [
          {
            q: "Who must pay advance tax?",
            a: "Anyone whose tax for the year, after TDS and TCS, is ₹10,000 or more. Resident senior citizens (60+) with no business or professional income don't have to.",
          },
          {
            q: "What are the due dates?",
            a: "15% of the year's tax by 15 June, 45% by 15 September, 75% by 15 December and 100% by 15 March. People on presumptive income (44AD / 44ADA) pay all of it by 15 March.",
          },
          {
            q: "How is the interest worked out?",
            a: "1% a month on each shortfall: for 3 months on the June, September and December instalments and 1 month on the March one. The shortfall is rounded down to ₹100. If you paid at least 12% by June and 36% by September, those two attract no interest.",
          },
          {
            q: "What did the new Income-tax Act change?",
            a: "From 1 April 2026 the rules are in sections 403–425 instead of 207–234C, but the dates, shares and interest are the same.",
          },
        ],
      },
      ui: {
        tax: "Tax for the year",
        taxHint: "Total tax after TDS and TCS",
        kind: "Your income",
        regular: "Salary, business, other",
        presumptive: "Presumptive (44AD / 44ADA)",
        paidTitle: "Already paid (optional)",
        paidHint: "Advance tax paid in each instalment period.",
        paidIn: "Paid up to {date}",
        notNeeded: "Your tax is below ₹10,000: you don't need to pay advance tax.",
        next: "Pay by {date}",
        nextSub: "{p}% of the year's tax ({amt}) should be paid by then.",
        yearOver: "All due dates have passed. Interest so far:",
        interestTotal: "Interest for the shortfalls: {amt}",
        noInterest: "No interest: you are on time.",
        note: "Interest under section 425 (old 234C). Pay through challan ITNS 280 on the income tax portal.",
        schedule: "Instalments for {y}",
        colDate: "Due date",
        colDue: "Due by then",
        colInstalment: "This instalment",
        colPaid: "Paid by then",
        colInterest: "Interest",
      },
    },
    hi: {
      page: {
        title: "एडवांस टैक्स कैलकुलेटर 2026-27: ड्यू डेट और ब्याज",
        description:
          "15 जून, 15 सितंबर, 15 दिसंबर और 15 मार्च की एडवांस टैक्स किस्तें, अगली बार कितना भरना है, और कम भरने पर ब्याज (पुराना 234C, अब धारा 425)। मुफ़्त।",
        h1: "एडवांस टैक्स कैलकुलेटर",
        lead: "हर ड्यू डेट तक कितना एडवांस टैक्स भरना है, और कम भरने पर कितना ब्याज लगेगा।",
        howTo: [
          "TDS के बाद साल का अपना टैक्स लिखें (इनकम टैक्स कैलकुलेटर से निकालें)।",
          "सामान्य या अनुमानित आमदनी (44AD / 44ADA, अब धारा 58) चुनें।",
          "चाहें तो हर किस्त में भरी रकम लिखें।",
          "अगली किस्त और कम भरने पर लगने वाला ब्याज देखें।",
        ],
        glance: {
          input: "TDS के बाद साल का टैक्स, अनुमानित आमदनी या नहीं, भरी रकम",
          output: "ड्यू डेट के साथ किस्तें, अगला भुगतान, कमी पर ब्याज (CSV)",
          limits: "टैक्स वर्ष 2026-27 से",
        },
        limitations: [
          "कुल 90% से कम भरने का ब्याज (पुराना 234B, अब धारा 424) और देर से रिटर्न भरने का ब्याज शामिल नहीं है।",
          "कैपिटल गेन, लॉटरी या नए बिज़नेस की वजह से हुई कमी पर मिलने वाली राहत नहीं गिनी जाती।",
          CHECK_HI,
        ],
        faq: [
          {
            q: "एडवांस टैक्स किसे भरना होता है?",
            a: "जिसका साल का टैक्स TDS और TCS के बाद ₹10,000 या ज़्यादा हो। 60+ उम्र के निवासी वरिष्ठ नागरिक, जिनकी बिज़नेस या प्रोफ़ेशन की आमदनी नहीं है, उन्हें नहीं भरना होता।",
          },
          {
            q: "ड्यू डेट क्या हैं?",
            a: "साल के टैक्स का 15% 15 जून तक, 45% 15 सितंबर तक, 75% 15 दिसंबर तक और 100% 15 मार्च तक। अनुमानित आमदनी (44AD / 44ADA) वाले पूरा टैक्स 15 मार्च तक भरते हैं।",
          },
          {
            q: "ब्याज कैसे निकलता है?",
            a: "हर कमी पर 1% महीना: जून, सितंबर और दिसंबर की किस्त पर 3 महीने और मार्च की किस्त पर 1 महीना। कमी को नीचे के ₹100 तक गोल किया जाता है। जून तक 12% और सितंबर तक 36% भर दिया हो तो उन दोनों पर ब्याज नहीं लगता।",
          },
          {
            q: "नए इनकम-टैक्स कानून से क्या बदला?",
            a: "1 अप्रैल 2026 से नियम धारा 207–234C की जगह धारा 403–425 में हैं, पर तारीखें, हिस्से और ब्याज वही हैं।",
          },
        ],
      },
      ui: {
        tax: "साल का टैक्स",
        taxHint: "TDS और TCS के बाद कुल टैक्स",
        kind: "आपकी आमदनी",
        regular: "सैलरी, बिज़नेस, दूसरी",
        presumptive: "अनुमानित (44AD / 44ADA)",
        paidTitle: "पहले भरा (वैकल्पिक)",
        paidHint: "हर किस्त के समय में भरा एडवांस टैक्स।",
        paidIn: "{date} तक भरा",
        notNeeded: "आपका टैक्स ₹10,000 से कम है: एडवांस टैक्स भरने की ज़रूरत नहीं।",
        next: "{date} तक भरें",
        nextSub: "तब तक साल के टैक्स का {p}% ({amt}) भर देना चाहिए।",
        yearOver: "सारी ड्यू डेट निकल चुकी हैं। अब तक का ब्याज:",
        interestTotal: "कमी पर ब्याज: {amt}",
        noInterest: "कोई ब्याज नहीं: आप समय पर हैं।",
        note: "धारा 425 (पुराना 234C) का ब्याज। इनकम टैक्स पोर्टल पर चालान ITNS 280 से भरें।",
        schedule: "{y} की किस्तें",
        colDate: "ड्यू डेट",
        colDue: "तब तक देय",
        colInstalment: "यह किस्त",
        colPaid: "तब तक भरा",
        colInterest: "ब्याज",
      },
    },
  }),
};
