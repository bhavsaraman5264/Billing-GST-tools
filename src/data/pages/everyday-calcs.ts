import type { Locale } from "../../lib/words";
import { withCommon } from "./business-calcs";
import type { CompliancePage } from "./compliance";

/** Everyday money and date calculators: split, shopping, savings, byaj, percent, age, dates. */

/** Labels shared by the SIP, FD, RD and PPF calculators (SavingsCalc). */
const SAVINGS_UI = {
  en: {
    unit: "Period in",
    unitYears: "Years",
    unitMonths: "Months",
    tenure: "Period",
    years: "years",
    months: "months",
    value: "Maturity value",
    invested: "Total invested",
    gains: "Interest / gains",
    share: "Interest is {p} of the final value.",
    schedule: "Year by year",
    colYear: "Year",
    colDeposit: "Put in that year",
    colInvested: "Put in so far",
    colGains: "Interest so far",
    colValue: "Value",
  },
  hi: {
    unit: "अवधि",
    unitYears: "साल",
    unitMonths: "महीने",
    tenure: "अवधि",
    years: "साल",
    months: "महीने",
    value: "मैच्योरिटी रकम",
    invested: "कुल निवेश",
    gains: "ब्याज / कमाई",
    share: "आख़िरी रकम का {p} ब्याज है।",
    schedule: "साल-दर-साल",
    colYear: "साल",
    colDeposit: "उस साल जमा",
    colInvested: "अब तक जमा",
    colGains: "अब तक ब्याज",
    colValue: "रकम",
  },
};

const COMPOUNDING_UI = {
  en: {
    cQuarterly: "Quarterly",
    cMonthly: "Monthly",
    cHalf: "Half-yearly",
    cYearly: "Yearly",
  },
  hi: {
    cQuarterly: "तिमाही",
    cMonthly: "मासिक",
    cHalf: "छमाही",
    cYearly: "सालाना",
  },
};

const ESTIMATE_EN =
  "An estimate: banks round interest their own way and rates change, so the actual amount can differ slightly.";
const ESTIMATE_HI =
  "यह अनुमान है: बैंक ब्याज अपने तरीके से गोल करते हैं और दरें बदलती हैं, इसलिए असली रकम थोड़ी अलग हो सकती है।";

const UNITS_UI = {
  en: { u_kg: "kg", u_g: "g", u_l: "L", u_ml: "ml", u_pc: "pc", u_dozen: "dozen" },
  hi: { u_kg: "किलो", u_g: "ग्राम", u_l: "लीटर", u_ml: "मि.ली.", u_pc: "पीस", u_dozen: "दर्जन" },
};

export const EVERYDAY_PAGES: Record<string, Record<Locale, CompliancePage>> = {
  "bill-split": withCommon({
    en: {
      page: {
        title: "Bill Split Calculator: Split Bills and Settle Up Easily",
        description:
          "Split a restaurant, trip or flat bill equally or by who had what, add tax and tip, and see exactly who pays whom with the fewest payments. Share on WhatsApp. Free.",
        h1: "Bill Split Calculator",
        lead: "Split any shared bill fairly, and settle up with the fewest payments.",
        howTo: [
          "Add the people sharing the bill.",
          "Split equally, or add each item and tap who had it.",
          "Choose who paid (one person or several).",
          "See each share and who pays whom; share it on WhatsApp.",
        ],
        glance: {
          input: "People, bill total or items, tax and tip, who paid",
          output: "Each person's share, who pays whom",
          limits: "Up to 30 people and 60 items",
        },
        limitations: [
          "Shares are worked out to the paisa; round them off when you pay by UPI if you like.",
          "Nothing is saved: the split is for one bill at a time.",
        ],
        faq: [
          {
            q: "How are tax and tip shared when splitting by items?",
            a: "In proportion to what each person had. Someone whose items cost twice as much pays twice the tax and tip.",
          },
          {
            q: "What if an item was shared?",
            a: "Tap everyone who shared it; its price is divided equally among them. An item with nobody tapped is shared by everyone.",
          },
          {
            q: "Why are the shares a paisa apart?",
            a: "₹100 can't be split three ways exactly. The extra paise go to some people so the shares add up to the bill exactly.",
          },
        ],
      },
      ui: {
        mode: "How to split",
        equal: "Equally",
        byItems: "By items",
        people: "People",
        person: "Person {n}",
        remove: "Remove {name}",
        addPerson: "Add person",
        total: "Bill total",
        items: "Items",
        itemName: "Item {n}",
        removeItem: "Remove item {n}",
        price: "Price",
        whoHad: "Who had it? (none ticked = everyone)",
        addItem: "Add item",
        tax: "Tax / service charge",
        taxHint: "Added to the items, e.g. 5% GST",
        tip: "Tip",
        discount: "Discount",
        whoPaid: "Who paid the bill?",
        several: "Several people",
        paidBy: "Paid by {name}",
        each: "Each person pays",
        billTotal: "Bill total",
        withTax: "Items {sub} + tax {tax}",
        mismatch: "Paid amounts add up to {paid}, but the bill is {total}.",
        settle: "Settle up",
        pays: "{from} pays {to} {amt}",
        allSettled: "Nobody owes anything.",
        share: "Share on WhatsApp",
        note: "Settle-up uses the fewest payments: whoever owes most pays whoever is owed most.",
      },
    },
    hi: {
      page: {
        title: "बिल बाँटने का कैलकुलेटर: आसानी से बिल बाँटें और हिसाब बराबर करें",
        description:
          "होटल, ट्रिप या फ़्लैट का बिल बराबर या किसने क्या खाया उसके हिसाब से बाँटें, टैक्स और टिप जोड़ें, और देखें कौन किसे कितना दे, कम से कम लेन-देन में। WhatsApp पर भेजें। मुफ़्त।",
        h1: "बिल बाँटने का कैलकुलेटर",
        lead: "किसी भी साझा बिल को सही-सही बाँटें, और कम से कम लेन-देन में हिसाब बराबर करें।",
        howTo: [
          "बिल बाँटने वाले लोग जोड़ें।",
          "बराबर बाँटें, या हर चीज़ जोड़कर टैप करें कि किसने ली।",
          "चुनें कि बिल किसने भरा (एक ने या कई ने)।",
          "हर किसी का हिस्सा और कौन किसे दे, देखें; WhatsApp पर भेजें।",
        ],
        glance: {
          input: "लोग, बिल की रकम या चीज़ें, टैक्स और टिप, किसने भरा",
          output: "हर किसी का हिस्सा, कौन किसे कितना दे",
          limits: "30 लोग और 60 चीज़ें तक",
        },
        limitations: [
          "हिस्से पैसे तक निकाले जाते हैं; UPI से देते समय चाहें तो पूरे रुपये कर लें।",
          "कुछ सेव नहीं होता: एक बार में एक बिल का हिसाब।",
        ],
        faq: [
          {
            q: "चीज़ों के हिसाब से बाँटने पर टैक्स और टिप कैसे बँटते हैं?",
            a: "हर किसी की चीज़ों के अनुपात में। जिसकी चीज़ें दोगुनी कीमत की हैं, वह दोगुना टैक्स और टिप देता है।",
          },
          {
            q: "अगर कोई चीज़ मिलकर खाई हो?",
            a: "जिन्होंने मिलकर खाई, उन सब पर टैप करें; कीमत उनमें बराबर बँट जाती है। जिस चीज़ पर किसी को टैप नहीं किया, वह सबमें बँटती है।",
          },
          {
            q: "हिस्सों में एक पैसे का फ़र्क़ क्यों है?",
            a: "₹100 तीन लोगों में बिल्कुल बराबर नहीं बँटते। बचे पैसे कुछ लोगों को दिए जाते हैं ताकि हिस्से जोड़कर ठीक बिल के बराबर हों।",
          },
        ],
      },
      ui: {
        mode: "कैसे बाँटें",
        equal: "बराबर",
        byItems: "चीज़ों के हिसाब से",
        people: "लोग",
        person: "व्यक्ति {n}",
        remove: "{name} हटाएँ",
        addPerson: "व्यक्ति जोड़ें",
        total: "बिल की रकम",
        items: "चीज़ें",
        itemName: "चीज़ {n}",
        removeItem: "चीज़ {n} हटाएँ",
        price: "कीमत",
        whoHad: "किसने ली? (किसी पर टिक नहीं = सबने)",
        addItem: "चीज़ जोड़ें",
        tax: "टैक्स / सर्विस चार्ज",
        taxHint: "चीज़ों पर जोड़ा जाता है, जैसे 5% GST",
        tip: "टिप",
        discount: "छूट",
        whoPaid: "बिल किसने भरा?",
        several: "कई लोगों ने",
        paidBy: "{name} ने भरा",
        each: "हर व्यक्ति देगा",
        billTotal: "बिल की रकम",
        withTax: "चीज़ें {sub} + टैक्स {tax}",
        mismatch: "भरी गई रकम {paid} है, पर बिल {total} का है।",
        settle: "हिसाब बराबर करें",
        pays: "{from}, {to} को {amt} दे",
        allSettled: "किसी को कुछ नहीं देना।",
        share: "WhatsApp पर भेजें",
        note: "कम से कम लेन-देन: जिस पर सबसे ज़्यादा बाकी है वह उसे देता है जिसका सबसे ज़्यादा लेना है।",
      },
    },
  }),

  "shopping-list": withCommon({
    en: {
      page: {
        title: "Shopping List Calculator: Grocery Bill by Weight and Price",
        description:
          "Make your monthly grocery list with prices: 750 g at ₹40 a kg, 2 dozen at ₹5 a piece. Running total, budget, tick off what you bought, and see which pack is cheaper. Saved on your phone.",
        h1: "Shopping List Calculator",
        lead: "Your grocery list with prices: any quantity at any rate, total and budget, saved on this device.",
        howTo: [
          "Add each item with the quantity you need (g, kg, ml, L, pieces or dozen).",
          "Enter the shop's rate, per kg, per 100 g, per piece and so on.",
          "Watch the total and your budget; tick items as you buy them.",
          "Next month, untick everything and update the prices.",
        ],
        glance: {
          input: "Items, quantity, rate, budget",
          output: "Price of each item, total, left to buy, budget left",
          limits: "Up to 200 items; saved on this device",
        },
        limitations: [
          "The list stays on this device. Use Your data → Backup to move it to another phone.",
          "Prices are what you type; the tool does not know shop prices.",
        ],
        faq: [
          {
            q: "How do I price 250 g when the rate is per kg?",
            a: "Enter 250 g as the quantity and the rate per kg. The tool converts the units: 250 g at ₹80 a kg is ₹20.",
          },
          {
            q: "Which pack is cheaper, 200 g for ₹45 or 1 kg for ₹210?",
            a: "Use the pack comparison below the list. It works out the price per kg (or litre, or piece): ₹225 a kg against ₹210 a kg, so the 1 kg pack is cheaper.",
          },
          {
            q: "Is my list saved?",
            a: "Yes, on this device only, as you type. Nothing is sent anywhere. Clearing the browser's data removes it, so keep a backup from the Your data page.",
          },
        ],
      },
      ui: {
        ...UNITS_UI.en,
        sample1: "Onion",
        sample2: "Rice",
        sample3: "Eggs",
        itemName: "Item {n}",
        bought: "Bought {name}",
        remove: "Remove item {n}",
        qty: "Quantity",
        unit: "Unit",
        rate: "Rate",
        per: "Rate for",
        perUnit: "per {u}",
        add: "Add item",
        budget: "Budget (optional)",
        budgetHint: "What you want to spend this month",
        untick: "Untick all",
        undo: "Undo clear",
        clear: "Clear list",
        total: "Total",
        count: "{n} items",
        boughtSoFar: "Bought so far",
        left: "Left to buy",
        overBudget: "Over budget by",
        underBudget: "Left in budget",
        share: "Share list",
        compare: "Which pack is cheaper?",
        compareHint: "Compare packs of different sizes by their price per kg, litre or piece.",
        pack: "Pack {x}",
        cheapest: "Cheapest",
        packPrice: "Price",
        packSize: "Size",
        perPrice: "{amt} per {u}",
        addPack: "Add pack",
        removePack: "Remove last pack",
        compareNote: "Enter at least two packs of the same kind (weight, volume or pieces).",
      },
    },
    hi: {
      page: {
        title: "खरीदारी लिस्ट कैलकुलेटर: वज़न और रेट से राशन का बिल",
        description:
          "कीमतों के साथ महीने की राशन लिस्ट बनाएँ: ₹40 किलो वाला 750 ग्राम, ₹5 वाले 2 दर्जन। कुल रकम, बजट, खरीदी चीज़ों पर टिक, और कौन-सा पैक सस्ता है। आपके फ़ोन में सेव।",
        h1: "खरीदारी लिस्ट कैलकुलेटर",
        lead: "कीमतों के साथ राशन की लिस्ट: किसी भी मात्रा का किसी भी रेट पर हिसाब, कुल और बजट, इसी डिवाइस में सेव।",
        howTo: [
          "हर चीज़ जितनी चाहिए उतनी मात्रा के साथ जोड़ें (ग्राम, किलो, मि.ली., लीटर, पीस या दर्जन)।",
          "दुकान का रेट लिखें: प्रति किलो, प्रति पीस वगैरह।",
          "कुल रकम और बजट देखें; खरीदते जाएँ और टिक करते जाएँ।",
          "अगले महीने सब अनटिक करें और रेट बदल दें।",
        ],
        glance: {
          input: "चीज़ें, मात्रा, रेट, बजट",
          output: "हर चीज़ की कीमत, कुल, बाकी खरीदारी, बचा बजट",
          limits: "200 चीज़ें तक; इसी डिवाइस में सेव",
        },
        limitations: [
          "लिस्ट इसी डिवाइस में रहती है। दूसरे फ़ोन में ले जाने के लिए आपका डेटा → बैकअप इस्तेमाल करें।",
          "कीमतें वही हैं जो आप लिखते हैं; टूल को दुकान की कीमतें पता नहीं।",
        ],
        faq: [
          {
            q: "रेट किलो का है तो 250 ग्राम का हिसाब कैसे करें?",
            a: "मात्रा में 250 ग्राम और रेट प्रति किलो लिखें। टूल यूनिट बदल देता है: ₹80 किलो वाला 250 ग्राम ₹20 का।",
          },
          {
            q: "कौन-सा पैक सस्ता है, ₹45 का 200 ग्राम या ₹210 का 1 किलो?",
            a: "लिस्ट के नीचे पैक की तुलना इस्तेमाल करें। वह प्रति किलो (या लीटर, या पीस) कीमत निकालता है: ₹225 किलो बनाम ₹210 किलो, तो 1 किलो वाला सस्ता है।",
          },
          {
            q: "क्या मेरी लिस्ट सेव होती है?",
            a: "हाँ, लिखते ही, सिर्फ़ इसी डिवाइस में। कुछ भी कहीं नहीं भेजा जाता। ब्राउज़र का डेटा साफ़ करने पर लिस्ट मिट जाती है, इसलिए आपका डेटा पेज से बैकअप रखें।",
          },
        ],
      },
      ui: {
        ...UNITS_UI.hi,
        sample1: "प्याज़",
        sample2: "चावल",
        sample3: "अंडे",
        itemName: "चीज़ {n}",
        bought: "{name} खरीद लिया",
        remove: "चीज़ {n} हटाएँ",
        qty: "मात्रा",
        unit: "यूनिट",
        rate: "रेट",
        per: "रेट किसका",
        perUnit: "प्रति {u}",
        add: "चीज़ जोड़ें",
        budget: "बजट (वैकल्पिक)",
        budgetHint: "इस महीने कितना खर्च करना है",
        untick: "सब अनटिक करें",
        undo: "वापस लाएँ",
        clear: "लिस्ट खाली करें",
        total: "कुल",
        count: "{n} चीज़ें",
        boughtSoFar: "अब तक खरीदा",
        left: "बाकी खरीदारी",
        overBudget: "बजट से ज़्यादा",
        underBudget: "बजट में बचा",
        share: "लिस्ट भेजें",
        compare: "कौन-सा पैक सस्ता है?",
        compareHint: "अलग साइज़ के पैक की तुलना प्रति किलो, लीटर या पीस कीमत से करें।",
        pack: "पैक {x}",
        cheapest: "सबसे सस्ता",
        packPrice: "कीमत",
        packSize: "साइज़",
        perPrice: "{amt} प्रति {u}",
        addPack: "पैक जोड़ें",
        removePack: "आख़िरी पैक हटाएँ",
        compareNote: "एक ही तरह के (वज़न, मात्रा या पीस) कम से कम दो पैक लिखें।",
      },
    },
  }),

  sip: withCommon({
    en: {
      page: {
        title: "SIP Calculator: Mutual Fund SIP and Lump Sum Returns",
        description:
          "See what a monthly SIP or a one-time investment could grow to, with an optional yearly step-up and a year-by-year table you can download. Free, no login.",
        h1: "SIP Calculator",
        lead: "What a monthly SIP or a lump sum could grow to over the years.",
        howTo: [
          "Choose a monthly SIP or a one-time (lump sum) investment.",
          "Enter the amount, the return you expect each year and the number of years.",
          "Optionally raise the SIP every year (step-up).",
          "See the final value, your gains and a year-by-year table.",
        ],
        glance: {
          input: "Monthly or one-time amount, expected return, years, step-up",
          output: "Final value, invested, gains, yearly table (CSV)",
          limits: "Up to 50 years",
        },
        limitations: [
          "Mutual fund returns are not fixed: real returns go up and down. The result assumes the same return every year.",
          "Exit load, expense ratio and tax on gains are not included.",
        ],
        faq: [
          {
            q: "How is the SIP value worked out?",
            a: "Each instalment is invested at the start of the month and grows at the yearly return ÷ 12 every month, the way fund-house calculators do it. ₹5,000 a month at 12% for 10 years grows to about ₹11.6 lakh.",
          },
          {
            q: "What is a step-up SIP?",
            a: "Raising the monthly amount every year, usually as your income grows. A 10% step-up on ₹5,000 makes it ₹5,500 in the second year and ₹6,050 in the third.",
          },
          {
            q: "What return should I assume?",
            a: "Use a careful figure. Past equity fund returns have often been 10–12% a year over long periods, debt funds 6–7%, but nothing is guaranteed.",
          },
        ],
      },
      ui: {
        ...SAVINGS_UI.en,
        mode: "Investment",
        modeSip: "Monthly SIP",
        modeLump: "Lump sum",
        amount: "Monthly amount",
        lumpAmount: "Amount invested",
        rate: "Expected return (yearly)",
        stepUp: "Yearly step-up",
        stepUpHint: "Raise the SIP by this much every year (0 for none)",
        tenure: "Invest for",
        value: "Expected value",
        gains: "Expected gains",
        share: "Gains are {p} of the final value.",
        colGains: "Gains so far",
        note: "Market returns vary. This shows the same return every year, not a promise.",
      },
    },
    hi: {
      page: {
        title: "SIP कैलकुलेटर: म्यूचुअल फ़ंड SIP और एकमुश्त निवेश का रिटर्न",
        description:
          "देखें हर महीने की SIP या एक बार का निवेश कितना बढ़ सकता है, सालाना स्टेप-अप और साल-दर-साल टेबल के साथ जिसे डाउनलोड कर सकते हैं। मुफ़्त, बिना लॉगिन।",
        h1: "SIP कैलकुलेटर",
        lead: "हर महीने की SIP या एकमुश्त निवेश सालों में कितना बढ़ सकता है।",
        howTo: [
          "हर महीने की SIP या एक बार का (एकमुश्त) निवेश चुनें।",
          "रकम, हर साल का अनुमानित रिटर्न और कितने साल, लिखें।",
          "चाहें तो हर साल SIP बढ़ाएँ (स्टेप-अप)।",
          "आख़िरी रकम, कमाई और साल-दर-साल टेबल देखें।",
        ],
        glance: {
          input: "हर महीने या एक बार की रकम, अनुमानित रिटर्न, साल, स्टेप-अप",
          output: "आख़िरी रकम, निवेश, कमाई, सालाना टेबल (CSV)",
          limits: "50 साल तक",
        },
        limitations: [
          "म्यूचुअल फ़ंड का रिटर्न तय नहीं होता: असल रिटर्न ऊपर-नीचे होता है। नतीजा हर साल एक जैसा रिटर्न मानता है।",
          "एग्ज़िट लोड, एक्सपेंस रेशियो और कमाई पर टैक्स शामिल नहीं है।",
        ],
        faq: [
          {
            q: "SIP की रकम कैसे निकलती है?",
            a: "हर किस्त महीने की शुरुआत में लगती है और हर महीने सालाना रिटर्न ÷ 12 से बढ़ती है, जैसे फ़ंड हाउस के कैलकुलेटर करते हैं। 12% पर 10 साल तक ₹5,000 महीना लगभग ₹11.6 लाख बनता है।",
          },
          {
            q: "स्टेप-अप SIP क्या है?",
            a: "हर साल महीने की रकम बढ़ाना, आमतौर पर आमदनी बढ़ने के साथ। ₹5,000 पर 10% स्टेप-अप से दूसरे साल ₹5,500 और तीसरे साल ₹6,050।",
          },
          {
            q: "कितना रिटर्न मानूँ?",
            a: "सावधानी वाला आँकड़ा लें। लंबे समय में इक्विटी फ़ंड का पुराना रिटर्न अक्सर 10–12% सालाना रहा है, डेट फ़ंड का 6–7%, पर कुछ भी पक्का नहीं।",
          },
        ],
      },
      ui: {
        ...SAVINGS_UI.hi,
        mode: "निवेश",
        modeSip: "हर महीने SIP",
        modeLump: "एकमुश्त",
        amount: "हर महीने की रकम",
        lumpAmount: "निवेश की रकम",
        rate: "अनुमानित रिटर्न (सालाना)",
        stepUp: "सालाना स्टेप-अप",
        stepUpHint: "हर साल SIP इतनी बढ़ाएँ (नहीं तो 0)",
        tenure: "कितने साल",
        value: "अनुमानित रकम",
        gains: "अनुमानित कमाई",
        share: "आख़िरी रकम का {p} कमाई है।",
        colGains: "अब तक कमाई",
        note: "बाज़ार का रिटर्न बदलता रहता है। यह हर साल एक जैसा रिटर्न दिखाता है, कोई वादा नहीं।",
      },
    },
  }),

  fd: withCommon({
    en: {
      page: {
        title: "FD Calculator: Fixed Deposit Maturity and Interest",
        description:
          "Fixed deposit maturity amount and interest for any period, compounded quarterly like most Indian banks, or monthly, half-yearly, yearly or simple. Free.",
        h1: "FD Calculator",
        lead: "What your fixed deposit will pay at maturity.",
        howTo: [
          "Enter the deposit amount and the bank's yearly interest rate.",
          "Enter the period in years or months.",
          "Choose how often interest is compounded (most banks: quarterly).",
          "See the maturity amount, the interest and a year-by-year table.",
        ],
        glance: {
          input: "Deposit, interest rate, period, compounding",
          output: "Maturity amount, interest, yearly table (CSV)",
          limits: "Up to 50 years",
        },
        limitations: [
          ESTIMATE_EN,
          "TDS on FD interest (when it crosses the yearly limit) and tax on it are not deducted.",
        ],
        faq: [
          {
            q: "How do banks calculate FD interest?",
            a: "Most banks compound every quarter: maturity = deposit × (1 + rate ÷ 4)^(4 × years). ₹1 lakh at 7% for 1 year becomes ₹1,07,186.",
          },
          {
            q: "What is the 'simple interest' option?",
            a: "For deposits that pay out interest every month or quarter instead of adding it back. The interest doesn't earn interest, so the total is lower.",
          },
          {
            q: "Is FD interest taxed?",
            a: "Yes, at your slab rate. The bank deducts TDS when the interest in a year crosses the limit, unless you give Form 15G/15H (now Form 121) where eligible.",
          },
        ],
      },
      ui: {
        ...SAVINGS_UI.en,
        ...COMPOUNDING_UI.en,
        amount: "Deposit amount",
        rate: "Interest rate (yearly)",
        compounding: "Interest compounded",
        cSimple: "Simple (paid out)",
        note: "Quarterly compounding is what most Indian banks use for FDs.",
      },
    },
    hi: {
      page: {
        title: "FD कैलकुलेटर: फ़िक्स्ड डिपॉज़िट मैच्योरिटी और ब्याज",
        description:
          "किसी भी अवधि के लिए फ़िक्स्ड डिपॉज़िट की मैच्योरिटी रकम और ब्याज, ज़्यादातर भारतीय बैंकों की तरह तिमाही चक्रवृद्धि, या मासिक, छमाही, सालाना या साधारण। मुफ़्त।",
        h1: "FD कैलकुलेटर",
        lead: "आपकी फ़िक्स्ड डिपॉज़िट मैच्योरिटी पर कितना देगी।",
        howTo: [
          "जमा रकम और बैंक की सालाना ब्याज दर लिखें।",
          "अवधि साल या महीनों में लिखें।",
          "ब्याज कितनी बार जुड़ता है, चुनें (ज़्यादातर बैंक: तिमाही)।",
          "मैच्योरिटी रकम, ब्याज और साल-दर-साल टेबल देखें।",
        ],
        glance: {
          input: "जमा रकम, ब्याज दर, अवधि, चक्रवृद्धि",
          output: "मैच्योरिटी रकम, ब्याज, सालाना टेबल (CSV)",
          limits: "50 साल तक",
        },
        limitations: [
          ESTIMATE_HI,
          "FD ब्याज पर TDS (सालाना सीमा पार होने पर) और उस पर टैक्स नहीं घटाया गया है।",
        ],
        faq: [
          {
            q: "बैंक FD का ब्याज कैसे निकालते हैं?",
            a: "ज़्यादातर बैंक हर तिमाही ब्याज जोड़ते हैं: मैच्योरिटी = जमा × (1 + दर ÷ 4)^(4 × साल)। 7% पर 1 साल के लिए ₹1 लाख ₹1,07,186 बनता है।",
          },
          {
            q: "'साधारण ब्याज' विकल्प क्या है?",
            a: "उन डिपॉज़िट के लिए जो ब्याज वापस जोड़ने की जगह हर महीने या तिमाही दे देते हैं। ब्याज पर ब्याज नहीं मिलता, इसलिए कुल रकम कम होती है।",
          },
          {
            q: "क्या FD के ब्याज पर टैक्स लगता है?",
            a: "हाँ, आपके स्लैब की दर से। साल में ब्याज सीमा पार करे तो बैंक TDS काटता है, जब तक आप (हक़दार होने पर) फ़ॉर्म 15G/15H (अब फ़ॉर्म 121) न दें।",
          },
        ],
      },
      ui: {
        ...SAVINGS_UI.hi,
        ...COMPOUNDING_UI.hi,
        amount: "जमा रकम",
        rate: "ब्याज दर (सालाना)",
        compounding: "ब्याज कब जुड़ता है",
        cSimple: "साधारण (भुगतान)",
        note: "ज़्यादातर भारतीय बैंक FD पर तिमाही चक्रवृद्धि इस्तेमाल करते हैं।",
      },
    },
  }),

  rd: withCommon({
    en: {
      page: {
        title: "RD Calculator: Recurring Deposit Maturity Value",
        description:
          "Recurring deposit maturity value for a fixed monthly deposit, compounded quarterly the way Indian banks and the post office do it. Year-by-year table. Free.",
        h1: "RD Calculator",
        lead: "What a fixed monthly deposit adds up to at maturity.",
        howTo: [
          "Enter the amount you deposit every month.",
          "Enter the yearly interest rate and the period.",
          "See the maturity value, the interest and a year-by-year table.",
        ],
        glance: {
          input: "Monthly deposit, interest rate, period",
          output: "Maturity value, interest, yearly table (CSV)",
          limits: "Up to 50 years",
        },
        limitations: [
          ESTIMATE_EN,
          "Assumes every instalment is paid on time; late instalments attract a penalty at most banks.",
        ],
        faq: [
          {
            q: "How is RD interest worked out?",
            a: "Each monthly deposit earns interest compounded every quarter for the months it stays in. The first deposit earns for the full period, the last for one month.",
          },
          {
            q: "RD or SIP?",
            a: "An RD gives a fixed, known return; a SIP in a mutual fund may earn more over long periods but can also fall. Many people keep both.",
          },
        ],
      },
      ui: {
        ...SAVINGS_UI.en,
        amount: "Monthly deposit",
        rate: "Interest rate (yearly)",
        note: "Interest compounded quarterly, as Indian banks and the post office do for RDs.",
      },
    },
    hi: {
      page: {
        title: "RD कैलकुलेटर: रेकरिंग डिपॉज़िट की मैच्योरिटी रकम",
        description:
          "हर महीने तय रकम जमा करने पर रेकरिंग डिपॉज़िट की मैच्योरिटी रकम, भारतीय बैंकों और डाकघर की तरह तिमाही चक्रवृद्धि से। साल-दर-साल टेबल। मुफ़्त।",
        h1: "RD कैलकुलेटर",
        lead: "हर महीने तय रकम जमा करने पर मैच्योरिटी पर कितना मिलेगा।",
        howTo: [
          "हर महीने जमा होने वाली रकम लिखें।",
          "सालाना ब्याज दर और अवधि लिखें।",
          "मैच्योरिटी रकम, ब्याज और साल-दर-साल टेबल देखें।",
        ],
        glance: {
          input: "हर महीने जमा, ब्याज दर, अवधि",
          output: "मैच्योरिटी रकम, ब्याज, सालाना टेबल (CSV)",
          limits: "50 साल तक",
        },
        limitations: [
          ESTIMATE_HI,
          "हर किस्त समय पर जमा मानी गई है; देर से जमा करने पर ज़्यादातर बैंक जुर्माना लेते हैं।",
        ],
        faq: [
          {
            q: "RD का ब्याज कैसे निकलता है?",
            a: "हर महीने की जमा रकम जितने महीने रहती है, उतने समय तिमाही चक्रवृद्धि ब्याज कमाती है। पहली किस्त पूरी अवधि का ब्याज कमाती है, आख़िरी एक महीने का।",
          },
          {
            q: "RD या SIP?",
            a: "RD में तय और पता रिटर्न मिलता है; म्यूचुअल फ़ंड की SIP लंबे समय में ज़्यादा कमा सकती है पर घट भी सकती है। कई लोग दोनों रखते हैं।",
          },
        ],
      },
      ui: {
        ...SAVINGS_UI.hi,
        amount: "हर महीने जमा",
        rate: "ब्याज दर (सालाना)",
        note: "तिमाही चक्रवृद्धि ब्याज, जैसे भारतीय बैंक और डाकघर RD पर देते हैं।",
      },
    },
  }),

  ppf: withCommon({
    en: {
      page: {
        title: "PPF Calculator: Public Provident Fund Maturity at 7.1%",
        description:
          "PPF balance after 15 years or more at the current 7.1% rate, with the interest credited each year. Deposit ₹500 to ₹1.5 lakh a year. Free.",
        h1: "PPF Calculator",
        lead: "Your Public Provident Fund balance after 15 years or more.",
        howTo: [
          "Enter what you deposit every year (₹500 to ₹1.5 lakh).",
          "Keep the rate at 7.1% or change it.",
          "Enter the years (15, or more if you extend in blocks of 5).",
          "See the maturity value and the interest year by year.",
        ],
        glance: {
          input: "Yearly deposit, interest rate, years",
          output: "Maturity value, interest, yearly table (CSV)",
          limits: "15 to 50 years; up to ₹1.5 lakh a year",
        },
        limitations: [
          "Assumes the deposit is made by 5 April each year, so it earns interest for the whole year.",
          "The government sets the PPF rate every quarter; 7.1% is the rate since April 2020.",
        ],
        faq: [
          {
            q: "How much can I put in PPF?",
            a: "At least ₹500 and at most ₹1.5 lakh in a financial year, in one go or in parts.",
          },
          {
            q: "Is PPF tax-free?",
            a: "In the old regime the deposit counts under 80C. The interest and the maturity amount are tax-free in both regimes.",
          },
          {
            q: "Why deposit before 5 April?",
            a: "PPF interest is worked out on the lowest balance between the 5th and the end of each month. Depositing by 5 April earns interest for all twelve months.",
          },
        ],
      },
      ui: {
        ...SAVINGS_UI.en,
        amount: "Yearly deposit",
        amountHint: "₹500 to ₹1,50,000",
        rate: "Interest rate (yearly)",
        tenureHint: "15 years, extendable in blocks of 5",
        note: "Interest credited at the end of each year, rounded to the rupee.",
      },
    },
    hi: {
      page: {
        title: "PPF कैलकुलेटर: 7.1% पर पब्लिक प्रोविडेंट फ़ंड मैच्योरिटी",
        description:
          "मौजूदा 7.1% दर पर 15 या ज़्यादा साल बाद PPF बैलेंस, हर साल जुड़ने वाले ब्याज के साथ। साल में ₹500 से ₹1.5 लाख जमा। मुफ़्त।",
        h1: "PPF कैलकुलेटर",
        lead: "15 या ज़्यादा साल बाद आपका पब्लिक प्रोविडेंट फ़ंड बैलेंस।",
        howTo: [
          "हर साल जमा होने वाली रकम लिखें (₹500 से ₹1.5 लाख)।",
          "दर 7.1% रहने दें या बदलें।",
          "साल लिखें (15, या 5-5 साल बढ़ाने पर ज़्यादा)।",
          "मैच्योरिटी रकम और साल-दर-साल ब्याज देखें।",
        ],
        glance: {
          input: "सालाना जमा, ब्याज दर, साल",
          output: "मैच्योरिटी रकम, ब्याज, सालाना टेबल (CSV)",
          limits: "15 से 50 साल; साल में ₹1.5 लाख तक",
        },
        limitations: [
          "मान लिया गया है कि हर साल 5 अप्रैल तक जमा होता है, ताकि पूरे साल ब्याज मिले।",
          "सरकार हर तिमाही PPF दर तय करती है; अप्रैल 2020 से दर 7.1% है।",
        ],
        faq: [
          {
            q: "PPF में कितना जमा कर सकते हैं?",
            a: "एक वित्त वर्ष में कम से कम ₹500 और ज़्यादा से ज़्यादा ₹1.5 लाख, एक बार में या किस्तों में।",
          },
          {
            q: "क्या PPF टैक्स-फ़्री है?",
            a: "पुरानी व्यवस्था में जमा रकम 80C में गिनी जाती है। ब्याज और मैच्योरिटी रकम दोनों व्यवस्थाओं में टैक्स-फ़्री है।",
          },
          {
            q: "5 अप्रैल से पहले जमा क्यों करें?",
            a: "PPF का ब्याज हर महीने की 5 तारीख से महीने के आख़िर तक के सबसे कम बैलेंस पर निकलता है। 5 अप्रैल तक जमा करने पर पूरे बारह महीने का ब्याज मिलता है।",
          },
        ],
      },
      ui: {
        ...SAVINGS_UI.hi,
        amount: "सालाना जमा",
        amountHint: "₹500 से ₹1,50,000",
        rate: "ब्याज दर (सालाना)",
        tenureHint: "15 साल, 5-5 साल बढ़ा सकते हैं",
        note: "ब्याज हर साल के आख़िर में जुड़ता है, पूरे रुपये तक।",
      },
    },
  }),

  interest: withCommon({
    en: {
      page: {
        title: "Byaj Calculator: Simple and Compound Interest Between Dates",
        description:
          "Work out interest (byaj) on money lent or borrowed between two dates, at a yearly rate or the desi way, ₹ per ₹100 per month. Simple or compound. Free.",
        h1: "Interest (Byaj) Calculator",
        lead: "Interest on money lent or borrowed, from one date to another.",
        howTo: [
          "Enter the amount (principal).",
          "Enter the rate: ₹ per ₹100 per month (like '₹2 byaj'), or % a year.",
          "Choose the start and end dates.",
          "Choose simple or compound interest and see the total.",
        ],
        glance: {
          input: "Amount, rate, start and end dates, simple or compound",
          output: "Time, interest, total to repay",
          limits: "Rates up to 120% a year",
        },
        limitations: [
          "Time is counted in calendar months plus days, a day being 1/30 of a month, as most moneylenders and shops count it. A bank may count days ÷ 365 and differ slightly.",
          "Charging very high interest can be illegal under state moneylending laws.",
        ],
        faq: [
          {
            q: "What does '₹2 byaj' mean as a yearly rate?",
            a: "₹2 per ₹100 every month: 2% a month, which is 24% a year. ₹1 is 12% a year, ₹1.5 is 18%.",
          },
          {
            q: "What is the difference between simple and compound interest?",
            a: "Simple interest is only on the amount lent. Compound interest is added to the amount at the end of each period (year, half-year, quarter or month), so later interest is charged on the interest too.",
          },
          {
            q: "How are part months counted?",
            a: "Whole calendar months are counted first, then the extra days as days ÷ 30 of a month. 1 January to 16 July is 6 months and 15 days, or 6.5 months.",
          },
        ],
      },
      ui: {
        ...COMPOUNDING_UI.en,
        principal: "Amount (principal)",
        rateIn: "Rate given as",
        per100: "₹ per ₹100 a month",
        yearly: "% a year",
        per100Rate: "Interest per ₹100 per month",
        equals: "= {p} a year",
        yearlyRate: "Interest rate (yearly)",
        equalsPer100: "= {amt} per ₹100 a month",
        from: "From",
        to: "To",
        kind: "Interest",
        simple: "Simple",
        interest: "Interest",
        span: "{y} years {m} months {d} days",
        time: "Time",
        total: "Total to repay",
        note: "Days are counted as days ÷ 30 of a month after whole months.",
      },
    },
    hi: {
      page: {
        title: "ब्याज कैलकुलेटर: दो तारीखों के बीच साधारण और चक्रवृद्धि ब्याज",
        description:
          "उधार दिए या लिए पैसे पर दो तारीखों के बीच ब्याज निकालें, सालाना दर से या देसी तरीके से, ₹100 पर महीने के ₹। साधारण या चक्रवृद्धि। मुफ़्त।",
        h1: "ब्याज कैलकुलेटर",
        lead: "उधार दिए या लिए पैसे पर एक तारीख से दूसरी तारीख तक का ब्याज।",
        howTo: [
          "रकम (मूलधन) लिखें।",
          "दर लिखें: ₹100 पर महीने के ₹ (जैसे '₹2 ब्याज'), या साल का %।",
          "शुरू और आख़िरी तारीख चुनें।",
          "साधारण या चक्रवृद्धि ब्याज चुनें और कुल रकम देखें।",
        ],
        glance: {
          input: "रकम, दर, शुरू और आख़िरी तारीख, साधारण या चक्रवृद्धि",
          output: "समय, ब्याज, कुल लौटाने की रकम",
          limits: "120% सालाना तक की दर",
        },
        limitations: [
          "समय पूरे महीनों और बचे दिनों में गिना जाता है, एक दिन = महीने का 1/30, जैसे ज़्यादातर साहूकार और दुकानदार गिनते हैं। बैंक दिन ÷ 365 गिन सकता है, तो थोड़ा फ़र्क़ आ सकता है।",
          "बहुत ज़्यादा ब्याज लेना राज्य के साहूकारी कानूनों में ग़ैरक़ानूनी हो सकता है।",
        ],
        faq: [
          {
            q: "'₹2 ब्याज' का सालाना दर में मतलब क्या है?",
            a: "हर महीने ₹100 पर ₹2: यानी 2% महीना, जो साल का 24% है। ₹1 मतलब 12% सालाना, ₹1.5 मतलब 18%।",
          },
          {
            q: "साधारण और चक्रवृद्धि ब्याज में क्या फ़र्क़ है?",
            a: "साधारण ब्याज सिर्फ़ उधार की रकम पर लगता है। चक्रवृद्धि में हर समय (साल, छमाही, तिमाही या महीने) के आख़िर में ब्याज रकम में जुड़ जाता है, तो आगे ब्याज पर भी ब्याज लगता है।",
          },
          {
            q: "अधूरे महीने कैसे गिने जाते हैं?",
            a: "पहले पूरे महीने गिने जाते हैं, फिर बचे दिन महीने के दिन ÷ 30 के हिसाब से। 1 जनवरी से 16 जुलाई = 6 महीने 15 दिन, यानी 6.5 महीने।",
          },
        ],
      },
      ui: {
        ...COMPOUNDING_UI.hi,
        principal: "रकम (मूलधन)",
        rateIn: "दर किस तरह",
        per100: "₹100 पर महीने के ₹",
        yearly: "साल का %",
        per100Rate: "₹100 पर हर महीने ब्याज",
        equals: "= {p} सालाना",
        yearlyRate: "ब्याज दर (सालाना)",
        equalsPer100: "= ₹100 पर महीने के {amt}",
        from: "से",
        to: "तक",
        kind: "ब्याज",
        simple: "साधारण",
        interest: "ब्याज",
        span: "{y} साल {m} महीने {d} दिन",
        time: "समय",
        total: "कुल लौटाने की रकम",
        note: "पूरे महीनों के बाद बचे दिन महीने के दिन ÷ 30 के हिसाब से गिने जाते हैं।",
      },
    },
  }),

  percentage: withCommon({
    en: {
      page: {
        title: "Percentage Calculator: % of a Number, % Change, Increase",
        description:
          "Find X% of a number, what percent one number is of another, the percentage change between two numbers, or a number after adding or taking off a percent. Free.",
        h1: "Percentage Calculator",
        lead: "Every everyday percentage sum in one place.",
        howTo: [
          "Choose what you want to find.",
          "Enter the two numbers.",
          "Read the answer and the sentence that explains it.",
        ],
        glance: {
          input: "Two numbers",
          output: "Percent of, what percent, % change, number after a % change",
        },
        limitations: [
          "Answers are rounded to 4 decimal places. For GST on prices use the GST calculator, for shop discounts the discount calculator.",
        ],
        faq: [
          {
            q: "How do I find a percentage of a number?",
            a: "Multiply the number by the percent and divide by 100. 15% of 2,000 = 2,000 × 15 ÷ 100 = 300.",
          },
          {
            q: "How is percentage change worked out?",
            a: "(New − old) ÷ old × 100. From 2,000 to 2,300 is a 15% rise; from 2,300 back to 2,000 is a 13.04% fall.",
          },
          {
            q: "How do I work out marks as a percentage?",
            a: "Choose 'X is what % of Y', enter your marks and the total marks. 432 out of 500 is 86.4%.",
          },
        ],
      },
      ui: {
        mode: "What do you want to find?",
        of: "X% of Y",
        whatPercent: "X is what % of Y",
        change: "% change from X to Y",
        apply: "Y plus or minus X%",
        ofA: "Percent (X)",
        ofB: "Of the number (Y)",
        whatPercentA: "The part (X)",
        whatPercentB: "The whole (Y)",
        changeA: "From (old value)",
        changeB: "To (new value)",
        applyA: "Percent to add (use − to take off)",
        applyB: "The number",
        ofSays: "{a}% of {b} is {v}.",
        whatPercentSays: "{a} is {v} of {b}.",
        changeSays: "From {a} to {b} is a change of {v} (a difference of {d}).",
        applySays: "{b} changed by {a}% is {v} (a difference of {d}).",
        result: "Answer",
        undefined: "No answer: that would mean dividing by zero.",
      },
    },
    hi: {
      page: {
        title: "प्रतिशत कैलकुलेटर: संख्या का %, % बदलाव, बढ़ोतरी",
        description:
          "किसी संख्या का X% निकालें, एक संख्या दूसरी का कितना प्रतिशत है, दो संख्याओं में प्रतिशत बदलाव, या प्रतिशत जोड़ने-घटाने के बाद संख्या। मुफ़्त।",
        h1: "प्रतिशत कैलकुलेटर",
        lead: "रोज़ के सारे प्रतिशत वाले हिसाब एक जगह।",
        howTo: [
          "चुनें कि क्या निकालना है।",
          "दोनों संख्याएँ लिखें।",
          "जवाब और उसे समझाने वाला वाक्य पढ़ें।",
        ],
        glance: {
          input: "दो संख्याएँ",
          output: "प्रतिशत, कितना प्रतिशत, % बदलाव, % बदलने के बाद संख्या",
        },
        limitations: [
          "जवाब दशमलव के 4 अंकों तक। कीमतों पर GST के लिए GST कैलकुलेटर, दुकान की छूट के लिए डिस्काउंट कैलकुलेटर इस्तेमाल करें।",
        ],
        faq: [
          {
            q: "किसी संख्या का प्रतिशत कैसे निकालें?",
            a: "संख्या को प्रतिशत से गुणा करें और 100 से भाग दें। 2,000 का 15% = 2,000 × 15 ÷ 100 = 300।",
          },
          {
            q: "प्रतिशत बदलाव कैसे निकलता है?",
            a: "(नई − पुरानी) ÷ पुरानी × 100। 2,000 से 2,300 = 15% बढ़ोतरी; 2,300 से वापस 2,000 = 13.04% कमी।",
          },
          {
            q: "नंबरों का प्रतिशत कैसे निकालें?",
            a: "'X, Y का कितना %' चुनें, अपने नंबर और कुल नंबर लिखें। 500 में से 432 = 86.4%।",
          },
        ],
      },
      ui: {
        mode: "क्या निकालना है?",
        of: "Y का X%",
        whatPercent: "X, Y का कितना %",
        change: "X से Y तक % बदलाव",
        apply: "Y में X% जोड़ें या घटाएँ",
        ofA: "प्रतिशत (X)",
        ofB: "किस संख्या का (Y)",
        whatPercentA: "हिस्सा (X)",
        whatPercentB: "पूरा (Y)",
        changeA: "पहले (पुरानी संख्या)",
        changeB: "अब (नई संख्या)",
        applyA: "जोड़ने का प्रतिशत (घटाने के लिए −)",
        applyB: "संख्या",
        ofSays: "{b} का {a}% = {v}।",
        whatPercentSays: "{a}, {b} का {v} है।",
        changeSays: "{a} से {b} तक बदलाव {v} है ({d} का फ़र्क़)।",
        applySays: "{b} में {a}% बदलाव से {v} ({d} का फ़र्क़)।",
        result: "जवाब",
        undefined: "जवाब नहीं: इसमें शून्य से भाग देना पड़ेगा।",
      },
    },
  }),

  age: withCommon({
    en: {
      page: {
        title: "Age Calculator: Exact Age in Years, Months and Days",
        description:
          "Find your exact age on any date in years, months and days, the day of the week you were born, and how many days are left to your next birthday. Free.",
        h1: "Age Calculator",
        lead: "Exact age on any date, for forms, exams and job applications.",
        howTo: [
          "Enter the date of birth.",
          "Change 'Age on' if a form asks for the age on a particular date.",
          "Read the age in years, months and days, and more.",
        ],
        glance: {
          input: "Date of birth, the date to count to",
          output: "Age in years, months and days, totals, weekday, next birthday",
        },
        limitations: ["Someone born on 29 February has birthdays on 28 February in other years."],
        faq: [
          {
            q: "How do I find my age on a cut-off date for an exam or job?",
            a: "Put the cut-off date in 'Age on'. For example, a form asking for age on 1 January 2027 needs that date, not today.",
          },
          {
            q: "How are months and days counted?",
            a: "Whole calendar months first, then the remaining days. From 31 January to 1 March is 1 month and 1 day.",
          },
        ],
      },
      ui: {
        birth: "Date of birth",
        on: "Age on",
        future: "The date of birth is after the 'Age on' date.",
        age: "Age",
        ageIs: "{y} years {m} months {d} days",
        totalMonths: "In months",
        totalWeeks: "In weeks",
        totalDays: "In days",
        bornOn: "Born on a",
        nextBirthday: "Next birthday",
        daysLeft: "Days left",
        today: "Today! Happy birthday 🎂",
        inDays: "{n} days (turns {age})",
      },
    },
    hi: {
      page: {
        title: "उम्र कैलकुलेटर: साल, महीने और दिन में सही उम्र",
        description:
          "किसी भी तारीख पर अपनी सही उम्र साल, महीने और दिन में जानें, जन्म के दिन कौन-सा वार था, और अगले जन्मदिन में कितने दिन बाकी हैं। मुफ़्त।",
        h1: "उम्र कैलकुलेटर",
        lead: "किसी भी तारीख पर सही उम्र, फ़ॉर्म, परीक्षा और नौकरी के आवेदन के लिए।",
        howTo: [
          "जन्म तिथि लिखें।",
          "अगर फ़ॉर्म किसी खास तारीख पर उम्र माँगे तो 'इस तारीख पर उम्र' बदलें।",
          "उम्र साल, महीने और दिन में और बाकी जानकारी देखें।",
        ],
        glance: {
          input: "जन्म तिथि, किस तारीख तक गिनना है",
          output: "साल, महीने और दिन में उम्र, कुल, वार, अगला जन्मदिन",
        },
        limitations: [
          "29 फ़रवरी को जन्मे लोगों का जन्मदिन दूसरे सालों में 28 फ़रवरी को माना गया है।",
        ],
        faq: [
          {
            q: "परीक्षा या नौकरी की कट-ऑफ़ तारीख पर उम्र कैसे निकालें?",
            a: "कट-ऑफ़ तारीख 'इस तारीख पर उम्र' में डालें। जैसे, फ़ॉर्म 1 जनवरी 2027 पर उम्र माँगे तो वही तारीख डालें, आज की नहीं।",
          },
          {
            q: "महीने और दिन कैसे गिने जाते हैं?",
            a: "पहले पूरे महीने, फिर बचे दिन। 31 जनवरी से 1 मार्च = 1 महीना 1 दिन।",
          },
        ],
      },
      ui: {
        birth: "जन्म तिथि",
        on: "इस तारीख पर उम्र",
        future: "जन्म तिथि 'इस तारीख पर उम्र' के बाद की है।",
        age: "उम्र",
        ageIs: "{y} साल {m} महीने {d} दिन",
        totalMonths: "महीनों में",
        totalWeeks: "हफ़्तों में",
        totalDays: "दिनों में",
        bornOn: "जन्म का वार",
        nextBirthday: "अगला जन्मदिन",
        daysLeft: "बाकी दिन",
        today: "आज! जन्मदिन मुबारक 🎂",
        inDays: "{n} दिन ({age} साल के होंगे)",
      },
    },
  }),

  "date-calculator": withCommon({
    en: {
      page: {
        title: "Date Calculator: Days Between Dates, Add or Subtract Days",
        description:
          "Count the days between two dates, with or without Sundays, or find the date a number of days, months or years before or after another. Due dates, notice periods, credit days. Free.",
        h1: "Date Calculator",
        lead: "Days between two dates, or a date plus or minus a period.",
        howTo: [
          "Choose 'Days between dates' or 'Add or subtract'.",
          "Enter the dates, or a start date and the days, months and years.",
          "Read the result: total days, without Sundays, or the new date.",
        ],
        glance: {
          input: "Two dates, or a date and a period",
          output: "Days, weeks, months; days without Sundays; the new date",
        },
        limitations: ["Public holidays are not known to the tool, only Sundays."],
        faq: [
          {
            q: "Should I count the end date?",
            a: "For a stay or a leave from 1 to 3 March, yes: that is 3 days. For 'how many days until', no: 1 to 3 March is 2 days away. Choose with 'Count the end date'.",
          },
          {
            q: "How do I find a due date 45 days after the bill date?",
            a: "Choose 'Add or subtract', enter the bill date and 45 days. Useful for credit periods and the MSME 45-day payment rule.",
          },
          {
            q: "What happens when I add a month to 31 January?",
            a: "It becomes the last day of February (28 or 29), because February has no 31st.",
          },
        ],
      },
      ui: {
        mode: "What do you want to do?",
        between: "Days between dates",
        add: "Add or subtract",
        from: "From",
        to: "To",
        includeEnd: "Count the end date too?",
        no: "No",
        yes: "Yes",
        start: "Start date",
        direction: "Add or subtract",
        plus: "Add (after)",
        minus: "Subtract (before)",
        years: "Years",
        months: "Months",
        days: "Days",
        result: "Result",
        daysIs: "{n} days",
        ymd: "Years, months, days",
        ymdIs: "{y} y {m} m {d} d",
        weeks: "Weeks",
        weeksIs: "{w} weeks {d} days",
        noSundays: "Without Sundays",
      },
    },
    hi: {
      page: {
        title: "तारीख कैलकुलेटर: दो तारीखों के बीच दिन, दिन जोड़ें या घटाएँ",
        description:
          "दो तारीखों के बीच दिन गिनें, रविवार के साथ या बिना, या किसी तारीख से इतने दिन, महीने या साल पहले या बाद की तारीख निकालें। ड्यू डेट, नोटिस पीरियड, उधारी के दिन। मुफ़्त।",
        h1: "तारीख कैलकुलेटर",
        lead: "दो तारीखों के बीच के दिन, या किसी तारीख में समय जोड़ना-घटाना।",
        howTo: [
          "'तारीखों के बीच दिन' या 'जोड़ें या घटाएँ' चुनें।",
          "तारीखें, या शुरू की तारीख और दिन, महीने, साल लिखें।",
          "नतीजा देखें: कुल दिन, बिना रविवार, या नई तारीख।",
        ],
        glance: {
          input: "दो तारीखें, या एक तारीख और समय",
          output: "दिन, हफ़्ते, महीने; बिना रविवार के दिन; नई तारीख",
        },
        limitations: ["टूल को सरकारी छुट्टियाँ नहीं पता, सिर्फ़ रविवार।"],
        faq: [
          {
            q: "क्या आख़िरी तारीख भी गिनूँ?",
            a: "1 से 3 मार्च तक रुकने या छुट्टी के लिए, हाँ: वह 3 दिन है। 'कितने दिन बाकी' के लिए नहीं: 1 से 3 मार्च 2 दिन दूर है। 'आख़िरी तारीख भी गिनें' से चुनें।",
          },
          {
            q: "बिल की तारीख के 45 दिन बाद की ड्यू डेट कैसे निकालें?",
            a: "'जोड़ें या घटाएँ' चुनें, बिल की तारीख और 45 दिन लिखें। उधारी के दिनों और MSME के 45 दिन वाले नियम के लिए काम का।",
          },
          {
            q: "31 जनवरी में एक महीना जोड़ने पर क्या होता है?",
            a: "फ़रवरी का आख़िरी दिन (28 या 29) आता है, क्योंकि फ़रवरी में 31 तारीख नहीं होती।",
          },
        ],
      },
      ui: {
        mode: "क्या करना है?",
        between: "तारीखों के बीच दिन",
        add: "जोड़ें या घटाएँ",
        from: "से",
        to: "तक",
        includeEnd: "आख़िरी तारीख भी गिनें?",
        no: "नहीं",
        yes: "हाँ",
        start: "शुरू की तारीख",
        direction: "जोड़ें या घटाएँ",
        plus: "जोड़ें (बाद)",
        minus: "घटाएँ (पहले)",
        years: "साल",
        months: "महीने",
        days: "दिन",
        result: "नतीजा",
        daysIs: "{n} दिन",
        ymd: "साल, महीने, दिन",
        ymdIs: "{y} साल {m} महीने {d} दिन",
        weeks: "हफ़्ते",
        weeksIs: "{w} हफ़्ते {d} दिन",
        noSundays: "बिना रविवार",
      },
    },
  }),
};
