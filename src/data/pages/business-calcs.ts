import type { Locale } from "../../lib/words";
import type { CompliancePage } from "./compliance";

const COMMON = {
  en: { copy: "Copy result", copied: "Copied!", csv: "Download CSV" },
  hi: { copy: "नतीजा कॉपी करें", copied: "कॉपी हो गया!", csv: "CSV डाउनलोड करें" },
};

export const withCommon = (
  pages: Record<Locale, CompliancePage>,
): Record<Locale, CompliancePage> => ({
  en: { ...pages.en, ui: { ...COMMON.en, ...pages.en.ui } },
  hi: { ...pages.hi, ui: { ...COMMON.hi, ...pages.hi.ui } },
});

const MARGIN_UI = {
  en: {
    cost: "Cost price (per unit)",
    costHint: "What you pay, before GST",
    know: "What do you know?",
    knowPrice: "Selling price",
    knowMargin: "Margin I want",
    knowMarkup: "Markup I want",
    price: "Selling price (before GST)",
    margin: "Margin",
    markup: "Markup",
    gst: "GST on the sale",
    noGst: "No GST",
    profit: "Profit per unit",
    priceOut: "Selling price",
    priceGst: "Price with GST",
    loss: "This is a loss: the selling price is below cost.",
    impossible: "A margin of 100% or more is not possible.",
  },
  hi: {
    cost: "लागत मूल्य (प्रति यूनिट)",
    costHint: "आप जो देते हैं, GST से पहले",
    know: "आपको क्या पता है?",
    knowPrice: "बिक्री मूल्य",
    knowMargin: "चाहा गया मार्जिन",
    knowMarkup: "चाहा गया मार्कअप",
    price: "बिक्री मूल्य (GST से पहले)",
    margin: "मार्जिन",
    markup: "मार्कअप",
    gst: "बिक्री पर GST",
    noGst: "GST नहीं",
    profit: "प्रति यूनिट मुनाफ़ा",
    priceOut: "बिक्री मूल्य",
    priceGst: "GST के साथ कीमत",
    loss: "यह घाटा है: बिक्री मूल्य लागत से कम है।",
    impossible: "100% या उससे ज़्यादा मार्जिन संभव नहीं है।",
  },
};

export const BUSINESS_PAGES: Record<string, Record<Locale, CompliancePage>> = {
  "upi-qr": withCommon({
    en: {
      page: {
        title: "UPI QR Code Generator with Amount: Free Scan & Pay QR",
        description:
          "Make a UPI payment QR for your UPI ID, with or without a fixed amount. Download a Scan & Pay card for your shop counter, or print it. Free, no login.",
        h1: "UPI QR Code Generator",
        lead: "Make a payment QR for your UPI ID. Customers scan it with any UPI app and pay you directly.",
        howTo: [
          "Enter your UPI ID (like shopname@okaxis) and the name customers should see.",
          "Add an amount for a fixed payment, or leave it empty so the customer types it.",
          "Download the Scan & Pay card as an image, or print it for your counter.",
        ],
        glance: {
          input: "UPI ID, name, optional amount and note",
          output: "QR code, Scan & Pay card (PNG), UPI link",
          limits: "Works with every UPI app (BHIM, PhonePe, Google Pay, Paytm…)",
        },
        limitations: [
          "The QR only holds your UPI ID and amount: money goes straight to your bank. We never see it.",
          "Test it with a ₹1 payment from your phone before you print it.",
        ],
        faq: [
          {
            q: "Is this QR safe? Can someone take money with it?",
            a: "A UPI QR can only receive money. To pay, the customer must open their own UPI app and enter their PIN. Nobody can take money from you by scanning it.",
          },
          {
            q: "Should I add an amount?",
            a: "Add an amount for one bill (the customer can't change it). Leave it empty for a counter QR, so each customer types what they owe.",
          },
          {
            q: "Does it charge any fee?",
            a: "This tool is free, and the customer never pays extra for UPI. Payments to a personal UPI ID have no charge. For a shop (merchant) UPI account, NPCI has announced a small fee on payments above ₹2,000, paid by the shop, with small shops left out. Ask your bank what applies to you. The money goes directly from the customer's bank to yours.",
          },
        ],
      },
      ui: {
        vpa: "Your UPI ID",
        vpaHint: "Like shopname@okaxis or 98xxxxxx@ybl",
        vpaInvalid: "This UPI ID doesn't look right. It should look like name@bank.",
        name: "Name shown to the payer",
        nameHint: "Your shop or full name",
        amount: "Amount (optional)",
        amountHint: "Empty = the customer types the amount",
        note: "Note (optional)",
        noteHint: "For example a bill number",
        scan: "Scan & pay with any UPI app",
        payTo: "Pay to",
        download: "Download card (PNG)",
        print: "Print",
        copyLink: "Copy UPI link",
        empty: "Enter your UPI ID to see your QR code.",
        loading: "Making QR…",
        test: "Pay ₹1 to it from your phone once before printing.",
        failed: "The QR could not be made. Check your internet and try again.",
      },
    },
    hi: {
      page: {
        title: "रकम के साथ UPI QR कोड जनरेटर: मुफ़्त Scan & Pay QR",
        description:
          "अपनी UPI ID का पेमेंट QR बनाएँ, तय रकम के साथ या बिना। दुकान के काउंटर के लिए Scan & Pay कार्ड डाउनलोड करें या प्रिंट करें। मुफ़्त, बिना लॉगिन।",
        h1: "UPI QR कोड जनरेटर",
        lead: "अपनी UPI ID का पेमेंट QR बनाएँ। ग्राहक किसी भी UPI ऐप से स्कैन करके सीधे आपको पैसे भेजते हैं।",
        howTo: [
          "अपनी UPI ID (जैसे shopname@okaxis) और ग्राहक को दिखने वाला नाम लिखें।",
          "तय भुगतान के लिए रकम लिखें, या खाली छोड़ें ताकि ग्राहक खुद रकम डाले।",
          "Scan & Pay कार्ड इमेज के रूप में डाउनलोड करें, या काउंटर के लिए प्रिंट करें।",
        ],
        glance: {
          input: "UPI ID, नाम, चाहें तो रकम और नोट",
          output: "QR कोड, Scan & Pay कार्ड (PNG), UPI लिंक",
          limits: "हर UPI ऐप के साथ चलता है (BHIM, PhonePe, Google Pay, Paytm…)",
        },
        limitations: [
          "QR में सिर्फ़ आपकी UPI ID और रकम होती है: पैसा सीधे आपके बैंक में जाता है। हम उसे कभी नहीं देखते।",
          "प्रिंट करने से पहले अपने फ़ोन से ₹1 भेजकर जाँच लें।",
        ],
        faq: [
          {
            q: "क्या यह QR सुरक्षित है? क्या कोई इससे पैसे निकाल सकता है?",
            a: "UPI QR से सिर्फ़ पैसे आ सकते हैं। पैसे भेजने के लिए ग्राहक को अपना UPI ऐप खोलकर अपना PIN डालना होता है। इसे स्कैन करके कोई आपसे पैसे नहीं ले सकता।",
          },
          {
            q: "क्या मुझे रकम डालनी चाहिए?",
            a: "किसी एक बिल के लिए रकम डालें (ग्राहक उसे बदल नहीं सकता)। काउंटर वाले QR के लिए खाली छोड़ें, ताकि हर ग्राहक अपनी रकम खुद डाले।",
          },
          {
            q: "क्या इसकी कोई फ़ीस है?",
            a: "यह टूल मुफ़्त है, और ग्राहक को UPI के लिए कभी कुछ ज़्यादा नहीं देना पड़ता। व्यक्तिगत UPI ID पर भुगतान का कोई चार्ज नहीं है। दुकान (मर्चेंट) UPI खाते के लिए NPCI ने ₹2,000 से ऊपर के भुगतान पर एक छोटी फ़ीस की घोषणा की है, जो दुकान देती है, और छोटी दुकानें इससे बाहर हैं। आप पर क्या लागू है, यह अपने बैंक से पूछें। पैसा ग्राहक के बैंक से सीधे आपके बैंक में जाता है।",
          },
        ],
      },
      ui: {
        vpa: "आपकी UPI ID",
        vpaHint: "जैसे shopname@okaxis या 98xxxxxx@ybl",
        vpaInvalid: "यह UPI ID सही नहीं लग रही। यह name@bank जैसी होनी चाहिए।",
        name: "भुगतान करने वाले को दिखने वाला नाम",
        nameHint: "आपकी दुकान या पूरा नाम",
        amount: "रकम (वैकल्पिक)",
        amountHint: "खाली = ग्राहक खुद रकम डालेगा",
        note: "नोट (वैकल्पिक)",
        noteHint: "जैसे बिल नंबर",
        scan: "किसी भी UPI ऐप से स्कैन करके भुगतान करें",
        payTo: "भुगतान पाने वाला",
        download: "कार्ड डाउनलोड करें (PNG)",
        print: "प्रिंट",
        copyLink: "UPI लिंक कॉपी करें",
        empty: "अपना QR कोड देखने के लिए अपनी UPI ID लिखें।",
        loading: "QR बन रहा है…",
        test: "प्रिंट करने से पहले एक बार अपने फ़ोन से ₹1 भेजकर देखें।",
        failed: "QR नहीं बन पाया। इंटरनेट जाँचें और फिर कोशिश करें।",
      },
    },
  }),

  "profit-margin": withCommon({
    en: {
      page: {
        title: "Profit Margin Calculator: Margin, Markup and Selling Price",
        description:
          "Find profit, margin % and markup % from cost and selling price, or the selling price for the margin you want. Adds GST to show the final price. Free.",
        h1: "Profit Margin Calculator",
        lead: "See how much you really earn on each sale, or set a selling price that gives the margin you want.",
        howTo: [
          "Enter what one unit costs you, before GST.",
          "Enter your selling price, or the margin or markup you want.",
          "Pick the GST rate to see the price your customer pays.",
        ],
        glance: {
          input: "Cost, and selling price or wanted margin/markup",
          output: "Profit, margin %, markup %, price with GST",
        },
        limitations: [
          "Margin is worked out on prices before GST: GST you collect is not your profit.",
          "Add your other costs (rent, transport, packing) to the cost price for a true margin.",
        ],
        faq: [
          {
            q: "What is the difference between margin and markup?",
            a: "Both use the same profit. Margin divides it by the selling price; markup divides it by the cost. Buying at ₹80 and selling at ₹100 is a 20% margin but a 25% markup.",
          },
          {
            q: "How do I price for a 30% margin?",
            a: "Divide the cost by (1 − 0.30). For a cost of ₹70, the price is ₹70 ÷ 0.70 = ₹100. Choose “Margin I want” above and the tool does this for you.",
          },
          {
            q: "Should I include GST in the margin?",
            a: "No. GST is collected for the government and paid onward, so work out margin on prices before GST. The tool shows the price with GST separately.",
          },
        ],
      },
      ui: MARGIN_UI.en,
    },
    hi: {
      page: {
        title: "प्रॉफ़िट मार्जिन कैलकुलेटर: मार्जिन, मार्कअप और बिक्री मूल्य",
        description:
          "लागत और बिक्री मूल्य से मुनाफ़ा, मार्जिन % और मार्कअप % निकालें, या चाहे गए मार्जिन के लिए बिक्री मूल्य। ग्राहक की कीमत के लिए GST भी जोड़ता है। मुफ़्त।",
        h1: "प्रॉफ़िट मार्जिन कैलकुलेटर",
        lead: "देखें कि हर बिक्री पर असल में कितना कमाते हैं, या ऐसा बिक्री मूल्य तय करें जिससे चाहा गया मार्जिन मिले।",
        howTo: [
          "एक यूनिट की लागत लिखें, GST से पहले।",
          "अपना बिक्री मूल्य लिखें, या चाहा गया मार्जिन या मार्कअप।",
          "ग्राहक की कुल कीमत देखने के लिए GST दर चुनें।",
        ],
        glance: {
          input: "लागत, और बिक्री मूल्य या चाहा गया मार्जिन/मार्कअप",
          output: "मुनाफ़ा, मार्जिन %, मार्कअप %, GST के साथ कीमत",
        },
        limitations: [
          "मार्जिन GST से पहले की कीमतों पर निकाला जाता है: आपका वसूला हुआ GST आपका मुनाफ़ा नहीं है।",
          "सही मार्जिन के लिए बाकी खर्च (किराया, ढुलाई, पैकिंग) भी लागत में जोड़ें।",
        ],
        faq: [
          {
            q: "मार्जिन और मार्कअप में क्या फ़र्क है?",
            a: "दोनों में मुनाफ़ा एक ही है। मार्जिन उसे बिक्री मूल्य से भाग देता है, मार्कअप लागत से। ₹80 में खरीदकर ₹100 में बेचना 20% मार्जिन है लेकिन 25% मार्कअप।",
          },
          {
            q: "30% मार्जिन के लिए कीमत कैसे तय करें?",
            a: "लागत को (1 − 0.30) से भाग दें। ₹70 की लागत पर कीमत ₹70 ÷ 0.70 = ₹100 होगी। ऊपर “चाहा गया मार्जिन” चुनें, टूल यह खुद कर देगा।",
          },
          {
            q: "क्या मार्जिन में GST शामिल करना चाहिए?",
            a: "नहीं। GST सरकार के लिए वसूला और आगे जमा किया जाता है, इसलिए मार्जिन GST से पहले की कीमतों पर निकालें। टूल GST वाली कीमत अलग दिखाता है।",
          },
        ],
      },
      ui: MARGIN_UI.hi,
    },
  }),

  markup: withCommon({
    en: {
      page: {
        title: "Markup Calculator: Selling Price from Cost + Markup %",
        description:
          "Add a markup % to your cost to get the selling price, see the margin it really gives, and the price with GST. For shops, wholesalers and distributors.",
        h1: "Markup Calculator",
        lead: "Add your markup to the cost and get the selling price, with the real margin and the price with GST.",
        howTo: [
          "Enter what one unit costs you, before GST.",
          "Enter your markup % (or switch to a selling price or margin).",
          "Pick the GST rate to see the price your customer pays.",
        ],
        glance: {
          input: "Cost and markup % (or selling price / margin)",
          output: "Selling price, profit, real margin %, price with GST",
        },
        limitations: [
          "Markup and margin are worked out on prices before GST.",
          "A 25% markup is only a 20% margin: don't confuse the two when you set prices.",
        ],
        faq: [
          {
            q: "How is markup calculated?",
            a: "Selling price = cost × (1 + markup %). A ₹200 item with a 30% markup sells for ₹260.",
          },
          {
            q: "Why is my margin lower than my markup?",
            a: "Markup is profit ÷ cost, margin is profit ÷ selling price. The selling price is bigger than the cost, so the margin is always the smaller number.",
          },
          {
            q: "What markup do I need for a 25% margin?",
            a: "33.33%. Markup = margin ÷ (1 − margin). Switch to “Margin I want” to get the price directly.",
          },
        ],
      },
      ui: MARGIN_UI.en,
    },
    hi: {
      page: {
        title: "मार्कअप कैलकुलेटर: लागत + मार्कअप % से बिक्री मूल्य",
        description:
          "लागत पर मार्कअप % जोड़कर बिक्री मूल्य निकालें, उससे असल में कितना मार्जिन मिलता है देखें, और GST वाली कीमत। दुकान, थोक और वितरकों के लिए।",
        h1: "मार्कअप कैलकुलेटर",
        lead: "लागत पर अपना मार्कअप जोड़ें और बिक्री मूल्य पाएँ, असली मार्जिन और GST वाली कीमत के साथ।",
        howTo: [
          "एक यूनिट की लागत लिखें, GST से पहले।",
          "अपना मार्कअप % लिखें (या बिक्री मूल्य / मार्जिन पर जाएँ)।",
          "ग्राहक की कुल कीमत देखने के लिए GST दर चुनें।",
        ],
        glance: {
          input: "लागत और मार्कअप % (या बिक्री मूल्य / मार्जिन)",
          output: "बिक्री मूल्य, मुनाफ़ा, असली मार्जिन %, GST के साथ कीमत",
        },
        limitations: [
          "मार्कअप और मार्जिन GST से पहले की कीमतों पर निकाले जाते हैं।",
          "25% मार्कअप सिर्फ़ 20% मार्जिन है: कीमत तय करते समय दोनों को मिलाएँ नहीं।",
        ],
        faq: [
          {
            q: "मार्कअप कैसे निकालते हैं?",
            a: "बिक्री मूल्य = लागत × (1 + मार्कअप %)। ₹200 की चीज़ पर 30% मार्कअप हो तो वह ₹260 में बिकेगी।",
          },
          {
            q: "मेरा मार्जिन मार्कअप से कम क्यों है?",
            a: "मार्कअप = मुनाफ़ा ÷ लागत, मार्जिन = मुनाफ़ा ÷ बिक्री मूल्य। बिक्री मूल्य लागत से बड़ा होता है, इसलिए मार्जिन हमेशा छोटा होता है।",
          },
          {
            q: "25% मार्जिन के लिए कितना मार्कअप चाहिए?",
            a: "33.33%। मार्कअप = मार्जिन ÷ (1 − मार्जिन)। सीधे कीमत पाने के लिए “चाहा गया मार्जिन” चुनें।",
          },
        ],
      },
      ui: MARGIN_UI.hi,
    },
  }),

  discount: withCommon({
    en: {
      page: {
        title: "Discount Calculator: Price After Discount, incl. 10+5% Offers",
        description:
          "Work out the price after a discount, including double discounts like 10+5%, how much you save, and the discount % between an MRP and a sale price.",
        h1: "Discount Calculator",
        lead: "Price after a discount, double discounts like 10+5%, or the discount % between two prices.",
        howTo: [
          "Enter the price (MRP).",
          "Enter the discount, like 10, or 10+5 for a discount on a discount.",
          "Or choose “Find the discount %” and enter the sale price.",
        ],
        glance: {
          input: "Price and discount % (or sale price)",
          output: "Final price, amount saved, total discount %, step by step",
          limits: "Up to 5 discounts in a row",
        },
        limitations: [
          "10+5% is not 15%: the second discount applies to the already reduced price (14.5% in total).",
        ],
        faq: [
          {
            q: "How does a 10+5% discount work?",
            a: "First 10% comes off the price, then 5% comes off the reduced price. On ₹1,000: ₹900 after 10%, then ₹855 after 5%. The total discount is 14.5%, not 15%.",
          },
          {
            q: "How do I find the discount percentage?",
            a: "Discount % = (price − sale price) ÷ price × 100. Choose “Find the discount %” above and enter both prices.",
          },
          {
            q: "Is discount given before or after GST?",
            a: "A discount shown on the invoice comes off the price before GST, and GST is charged on the discounted price. For MRP items (which include GST), the discount comes off the MRP.",
          },
        ],
      },
      ui: {
        mode: "What do you want to find?",
        modePrice: "Price after discount",
        modeRate: "Find the discount %",
        price: "Price (MRP)",
        discount: "Discount %",
        discountHint: "More than one? Write 10+5",
        sale: "Sale price",
        final: "Price after discount",
        saved: "You save",
        effective: "Total discount",
        steps: "Step by step",
        rateOut: "Discount",
        invalid: "Write percentages like 10 or 10+5 (up to 100% each).",
        notDiscount: "The sale price should be lower than the price.",
      },
    },
    hi: {
      page: {
        title: "डिस्काउंट कैलकुलेटर: डिस्काउंट के बाद कीमत, 10+5% ऑफ़र भी",
        description:
          "डिस्काउंट के बाद कीमत निकालें, 10+5% जैसे डबल डिस्काउंट के साथ, कितनी बचत हुई, और MRP व सेल कीमत के बीच डिस्काउंट %।",
        h1: "डिस्काउंट कैलकुलेटर",
        lead: "डिस्काउंट के बाद कीमत, 10+5% जैसे डबल डिस्काउंट, या दो कीमतों के बीच डिस्काउंट %।",
        howTo: [
          "कीमत (MRP) लिखें।",
          "डिस्काउंट लिखें, जैसे 10, या डिस्काउंट पर डिस्काउंट के लिए 10+5।",
          "या “डिस्काउंट % पता करें” चुनकर सेल कीमत लिखें।",
        ],
        glance: {
          input: "कीमत और डिस्काउंट % (या सेल कीमत)",
          output: "अंतिम कीमत, बचत, कुल डिस्काउंट %, हर कदम",
          limits: "एक के बाद एक 5 डिस्काउंट तक",
        },
        limitations: [
          "10+5% का मतलब 15% नहीं है: दूसरा डिस्काउंट घटी हुई कीमत पर लगता है (कुल 14.5%)।",
        ],
        faq: [
          {
            q: "10+5% डिस्काउंट कैसे लगता है?",
            a: "पहले कीमत से 10% कटता है, फिर घटी हुई कीमत से 5%। ₹1,000 पर: 10% के बाद ₹900, फिर 5% के बाद ₹855। कुल डिस्काउंट 14.5% है, 15% नहीं।",
          },
          {
            q: "डिस्काउंट प्रतिशत कैसे निकालें?",
            a: "डिस्काउंट % = (कीमत − सेल कीमत) ÷ कीमत × 100। ऊपर “डिस्काउंट % पता करें” चुनें और दोनों कीमतें लिखें।",
          },
          {
            q: "डिस्काउंट GST से पहले लगता है या बाद में?",
            a: "इनवॉइस पर दिखाया गया डिस्काउंट GST से पहले की कीमत से कटता है, और GST घटी हुई कीमत पर लगता है। MRP वाली चीज़ों (जिनमें GST शामिल है) पर डिस्काउंट MRP से कटता है।",
          },
        ],
      },
      ui: {
        mode: "आप क्या पता करना चाहते हैं?",
        modePrice: "डिस्काउंट के बाद कीमत",
        modeRate: "डिस्काउंट % पता करें",
        price: "कीमत (MRP)",
        discount: "डिस्काउंट %",
        discountHint: "एक से ज़्यादा? 10+5 लिखें",
        sale: "सेल कीमत",
        final: "डिस्काउंट के बाद कीमत",
        saved: "आपकी बचत",
        effective: "कुल डिस्काउंट",
        steps: "हर कदम",
        rateOut: "डिस्काउंट",
        invalid: "प्रतिशत 10 या 10+5 जैसे लिखें (हर एक 100% तक)।",
        notDiscount: "सेल कीमत असली कीमत से कम होनी चाहिए।",
      },
    },
  }),

  emi: withCommon({
    en: {
      page: {
        title: "EMI Calculator for Business, Home and Personal Loans",
        description:
          "Find your monthly EMI, total interest and total payment, with a year-wise and month-wise repayment schedule you can download. Reducing-balance method used by banks.",
        h1: "EMI Calculator",
        lead: "Monthly EMI, total interest and a full repayment schedule for any loan.",
        howTo: [
          "Enter the loan amount and the yearly interest rate.",
          "Enter the loan period in years or months.",
          "See the EMI and total interest; open the schedule or download it as CSV.",
        ],
        glance: {
          input: "Loan amount, interest rate, period",
          output: "EMI, total interest, total payment, schedule (CSV)",
          limits: "Up to 50 years",
        },
        limitations: [
          "Uses the reducing-balance method with a fixed rate. Floating-rate loans change when the rate changes.",
          "Processing fees, insurance and GST on fees are not included.",
        ],
        faq: [
          {
            q: "How is EMI calculated?",
            a: "EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is the loan, r the monthly rate (yearly rate ÷ 12) and n the number of months. Banks use this reducing-balance method.",
          },
          {
            q: "Why is the interest high in the first years?",
            a: "Interest is charged on the loan still outstanding. At the start most of it is outstanding, so more of each EMI goes to interest; later more goes to the principal.",
          },
          {
            q: "Does a shorter loan save interest?",
            a: "Yes. A shorter period means a higher EMI but much less total interest. Change the period above to compare.",
          },
        ],
      },
      ui: {
        amount: "Loan amount",
        rate: "Interest rate (yearly)",
        tenure: "Loan period",
        unit: "Period in",
        unitYears: "Years",
        unitMonths: "Months",
        years: "years",
        months: "months",
        emi: "Monthly EMI",
        interest: "Total interest",
        total: "Total payment",
        principal: "Loan amount",
        share: "Interest is {p} of everything you pay.",
        schedule: "Repayment schedule",
        byYear: "Year-wise",
        byMonth: "Month-wise",
        colYear: "Year",
        colMonth: "Month",
        colEmi: "EMI",
        colPrincipal: "Principal",
        colInterest: "Interest",
        colBalance: "Balance",
      },
    },
    hi: {
      page: {
        title: "बिज़नेस, होम और पर्सनल लोन के लिए EMI कैलकुलेटर",
        description:
          "अपनी मासिक EMI, कुल ब्याज और कुल भुगतान जानें, साल-दर-साल और महीने-दर-महीने शेड्यूल के साथ जिसे डाउनलोड कर सकते हैं। बैंकों वाला रिड्यूसिंग बैलेंस तरीका।",
        h1: "EMI कैलकुलेटर",
        lead: "किसी भी लोन की मासिक EMI, कुल ब्याज और पूरा भुगतान शेड्यूल।",
        howTo: [
          "लोन की रकम और सालाना ब्याज दर लिखें।",
          "लोन की अवधि साल या महीनों में लिखें।",
          "EMI और कुल ब्याज देखें; शेड्यूल खोलें या CSV में डाउनलोड करें।",
        ],
        glance: {
          input: "लोन रकम, ब्याज दर, अवधि",
          output: "EMI, कुल ब्याज, कुल भुगतान, शेड्यूल (CSV)",
          limits: "50 साल तक",
        },
        limitations: [
          "तय ब्याज दर के साथ रिड्यूसिंग बैलेंस तरीका। फ़्लोटिंग रेट लोन में दर बदलने पर EMI बदलती है।",
          "प्रोसेसिंग फ़ीस, बीमा और फ़ीस पर GST शामिल नहीं है।",
        ],
        faq: [
          {
            q: "EMI कैसे निकाली जाती है?",
            a: "EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), जहाँ P लोन है, r मासिक दर (सालाना दर ÷ 12) और n महीनों की संख्या। बैंक यही रिड्यूसिंग बैलेंस तरीका इस्तेमाल करते हैं।",
          },
          {
            q: "शुरू के सालों में ब्याज ज़्यादा क्यों होता है?",
            a: "ब्याज बकाया लोन पर लगता है। शुरुआत में ज़्यादातर लोन बकाया होता है, इसलिए EMI का बड़ा हिस्सा ब्याज में जाता है; बाद में ज़्यादा हिस्सा मूलधन में जाता है।",
          },
          {
            q: "क्या कम अवधि से ब्याज बचता है?",
            a: "हाँ। कम अवधि में EMI ज़्यादा होती है लेकिन कुल ब्याज बहुत कम। तुलना के लिए ऊपर अवधि बदलें।",
          },
        ],
      },
      ui: {
        amount: "लोन की रकम",
        rate: "ब्याज दर (सालाना)",
        tenure: "लोन की अवधि",
        unit: "अवधि",
        unitYears: "साल",
        unitMonths: "महीने",
        years: "साल",
        months: "महीने",
        emi: "मासिक EMI",
        interest: "कुल ब्याज",
        total: "कुल भुगतान",
        principal: "लोन की रकम",
        share: "आपके कुल भुगतान का {p} ब्याज है।",
        schedule: "भुगतान शेड्यूल",
        byYear: "साल-दर-साल",
        byMonth: "महीने-दर-महीने",
        colYear: "साल",
        colMonth: "महीना",
        colEmi: "EMI",
        colPrincipal: "मूलधन",
        colInterest: "ब्याज",
        colBalance: "बकाया",
      },
    },
  }),

  "break-even": withCommon({
    en: {
      page: {
        title: "Break-even Calculator: Units and Sales to Cover Costs",
        description:
          "Find how many units you must sell, and how much sales you need, to cover fixed costs like rent and salaries, plus what it takes to reach a profit target.",
        h1: "Break-even Calculator",
        lead: "How much you must sell each month before you start making a profit.",
        howTo: [
          "Enter your fixed costs for a month: rent, salaries, EMIs, electricity.",
          "Enter the selling price and the variable cost of one unit.",
          "Optionally add a profit target to see the sales you need for it.",
        ],
        glance: {
          input: "Fixed costs, price per unit, variable cost per unit",
          output: "Break-even units and sales, contribution, target sales",
        },
        limitations: [
          "Assumes one product (or an average price and cost) and costs that don't change with volume.",
        ],
        faq: [
          {
            q: "What is the break-even point?",
            a: "The sales at which you make neither profit nor loss: what each sale leaves over after its own cost (the contribution) has paid all your fixed costs.",
          },
          {
            q: "What are fixed and variable costs?",
            a: "Fixed costs stay the same however much you sell: rent, salaries, EMIs. Variable costs grow with each unit: raw material, packing, delivery, sales commission.",
          },
          {
            q: "How do I lower my break-even point?",
            a: "Raise the price, cut the variable cost per unit, or cut fixed costs. Each one makes every sale cover more of your fixed costs.",
          },
        ],
      },
      ui: {
        fixed: "Fixed costs (per month)",
        fixedHint: "Rent, salaries, EMIs, electricity…",
        price: "Selling price per unit",
        variable: "Variable cost per unit",
        variableHint: "Material, packing, delivery, commission",
        target: "Profit target per month (optional)",
        units: "Break-even units",
        sales: "Break-even sales",
        contribution: "Contribution per unit",
        ratio: "Contribution margin",
        targetUnits: "Units for your profit target",
        targetSales: "Sales for your profit target",
        never: "Each sale loses money: the price must be more than the variable cost.",
        unitsWord: "units",
      },
    },
    hi: {
      page: {
        title: "ब्रेक-ईवन कैलकुलेटर: लागत निकालने के लिए यूनिट और बिक्री",
        description:
          "जानें कि किराया और वेतन जैसी फ़िक्स्ड लागत निकालने के लिए कितनी यूनिट और कितनी बिक्री चाहिए, और मुनाफ़े के लक्ष्य तक पहुँचने के लिए कितनी।",
        h1: "ब्रेक-ईवन कैलकुलेटर",
        lead: "मुनाफ़ा शुरू होने से पहले आपको हर महीने कितना बेचना होगा।",
        howTo: [
          "एक महीने की फ़िक्स्ड लागत लिखें: किराया, वेतन, EMI, बिजली।",
          "एक यूनिट का बिक्री मूल्य और वेरिएबल लागत लिखें।",
          "चाहें तो मुनाफ़े का लक्ष्य जोड़ें और उसके लिए ज़रूरी बिक्री देखें।",
        ],
        glance: {
          input: "फ़िक्स्ड लागत, प्रति यूनिट कीमत, प्रति यूनिट वेरिएबल लागत",
          output: "ब्रेक-ईवन यूनिट और बिक्री, कंट्रीब्यूशन, लक्ष्य की बिक्री",
        },
        limitations: [
          "मानता है कि एक ही प्रोडक्ट है (या औसत कीमत और लागत) और लागत बिक्री के साथ नहीं बदलती।",
        ],
        faq: [
          {
            q: "ब्रेक-ईवन पॉइंट क्या है?",
            a: "वह बिक्री जहाँ न मुनाफ़ा होता है न घाटा: हर बिक्री अपनी लागत के बाद जो बचाती है (कंट्रीब्यूशन), उससे पूरी फ़िक्स्ड लागत निकल जाती है।",
          },
          {
            q: "फ़िक्स्ड और वेरिएबल लागत क्या है?",
            a: "फ़िक्स्ड लागत बिक्री कम-ज़्यादा होने पर नहीं बदलती: किराया, वेतन, EMI। वेरिएबल लागत हर यूनिट के साथ बढ़ती है: कच्चा माल, पैकिंग, डिलीवरी, कमीशन।",
          },
          {
            q: "ब्रेक-ईवन पॉइंट कैसे कम करें?",
            a: "कीमत बढ़ाएँ, प्रति यूनिट वेरिएबल लागत घटाएँ, या फ़िक्स्ड लागत घटाएँ। हर एक से हर बिक्री फ़िक्स्ड लागत का बड़ा हिस्सा निकालती है।",
          },
        ],
      },
      ui: {
        fixed: "फ़िक्स्ड लागत (प्रति माह)",
        fixedHint: "किराया, वेतन, EMI, बिजली…",
        price: "प्रति यूनिट बिक्री मूल्य",
        variable: "प्रति यूनिट वेरिएबल लागत",
        variableHint: "माल, पैकिंग, डिलीवरी, कमीशन",
        target: "प्रति माह मुनाफ़े का लक्ष्य (वैकल्पिक)",
        units: "ब्रेक-ईवन यूनिट",
        sales: "ब्रेक-ईवन बिक्री",
        contribution: "प्रति यूनिट कंट्रीब्यूशन",
        ratio: "कंट्रीब्यूशन मार्जिन",
        targetUnits: "मुनाफ़े के लक्ष्य के लिए यूनिट",
        targetSales: "मुनाफ़े के लक्ष्य के लिए बिक्री",
        never: "हर बिक्री पर घाटा है: कीमत वेरिएबल लागत से ज़्यादा होनी चाहिए।",
        unitsWord: "यूनिट",
      },
    },
  }),

  depreciation: withCommon({
    en: {
      page: {
        title: "Depreciation Calculator: SLM and WDV with Income-tax Rates",
        description:
          "Year-by-year depreciation by the straight-line or written-down value method, with Income-tax Act rates, the half rate for assets used under 180 days, and CSV download.",
        h1: "Depreciation Calculator",
        lead: "How much an asset depreciates each year, by the straight-line or the written-down value method.",
        howTo: [
          "Choose the method: straight line (your books) or written-down value (Income-tax).",
          "Enter the asset cost, and its life and residual value, or the asset type for the tax rate.",
          "Tick the half-rate box if it was used for less than 180 days in its first year.",
        ],
        glance: {
          input: "Cost, method, life or rate, residual value",
          output: "Year-wise depreciation and closing value (CSV)",
          limits: "Up to 50 years",
        },
        limitations: [
          "For tax, depreciation is worked out on the whole block of assets of the same rate, not one asset; additions and sales during the year change it.",
          "Additional depreciation on new plant and machinery is not included.",
        ],
        faq: [
          {
            q: "What is the difference between SLM and WDV?",
            a: "Straight line (SLM) writes off the same amount every year. Written-down value (WDV) takes a fixed % of the value left, so it is higher in early years. Income-tax uses WDV; company books often use SLM.",
          },
          {
            q: "What is the half-rate rule?",
            a: "Under the Income-tax Act, 2025 (section 33), an asset bought and put to use for less than 180 days in a tax year gets only half the normal rate that year. The full rate applies from the next year.",
          },
          {
            q: "What rate applies to computers and furniture?",
            a: "Commonly 40% for computers and software, 10% for furniture and fittings, 15% for general plant and machinery and cars, and 5% or 10% for buildings. Pick the asset type above.",
          },
        ],
      },
      ui: {
        method: "Method",
        slm: "Straight line (books)",
        wdv: "Written-down value (Income-tax)",
        cost: "Asset cost",
        residual: "Residual value",
        residualHint: "What it will be worth at the end (often 5% of cost)",
        life: "Useful life",
        years: "years",
        asset: "Asset type",
        custom: "Other rate",
        rate: "Rate",
        "building-res": "Residential building (5%)",
        building: "Other building (10%)",
        furniture: "Furniture and fittings (10%)",
        plant: "Plant and machinery (15%)",
        car: "Motor car (15%)",
        computer: "Computers and software (40%)",
        intangible: "Patents, licences, know-how (25%)",
        half: "Used for less than 180 days in the first year (half rate)",
        show: "Years to show",
        total: "Total depreciation",
        valueAfter: "Value after {n} years",
        table: "Depreciation schedule",
        colYear: "Year",
        colOpening: "Opening value",
        colDep: "Depreciation",
        colClosing: "Closing value",
      },
    },
    hi: {
      page: {
        title: "डेप्रिसिएशन कैलकुलेटर: इनकम टैक्स दरों के साथ SLM और WDV",
        description:
          "स्ट्रेट-लाइन या WDV तरीके से साल-दर-साल डेप्रिसिएशन (मूल्यह्रास), इनकम टैक्स दरों, 180 दिन से कम इस्तेमाल पर आधी दर और CSV डाउनलोड के साथ।",
        h1: "डेप्रिसिएशन कैलकुलेटर",
        lead: "किसी संपत्ति का हर साल कितना डेप्रिसिएशन (मूल्यह्रास) होता है, स्ट्रेट-लाइन या WDV तरीके से।",
        howTo: [
          "तरीका चुनें: स्ट्रेट-लाइन (आपके खाते) या WDV (इनकम टैक्स)।",
          "संपत्ति की लागत लिखें, और उसकी उम्र व बची कीमत, या टैक्स दर के लिए संपत्ति का प्रकार।",
          "अगर पहले साल 180 दिन से कम इस्तेमाल हुई तो आधी दर वाला बॉक्स चुनें।",
        ],
        glance: {
          input: "लागत, तरीका, उम्र या दर, बची कीमत",
          output: "साल-दर-साल डेप्रिसिएशन और बची कीमत (CSV)",
          limits: "50 साल तक",
        },
        limitations: [
          "टैक्स में डेप्रिसिएशन एक दर वाली सभी संपत्तियों के पूरे ब्लॉक पर निकलता है, एक संपत्ति पर नहीं; साल में खरीद-बिक्री से यह बदलता है।",
          "नए प्लांट और मशीनरी पर अतिरिक्त डेप्रिसिएशन शामिल नहीं है।",
        ],
        faq: [
          {
            q: "SLM और WDV में क्या फ़र्क है?",
            a: "स्ट्रेट-लाइन (SLM) में हर साल एक जैसी रकम घटती है। WDV में बची कीमत का तय % घटता है, इसलिए शुरू के सालों में ज़्यादा। इनकम टैक्स WDV इस्तेमाल करता है; कंपनियों के खाते अक्सर SLM।",
          },
          {
            q: "आधी दर वाला नियम क्या है?",
            a: "इनकम टैक्स अधिनियम, 2025 (धारा 33) के तहत, जो संपत्ति टैक्स साल में खरीदकर 180 दिन से कम इस्तेमाल हुई, उस पर उस साल सामान्य दर की आधी दर मिलती है। अगले साल से पूरी दर।",
          },
          {
            q: "कंप्यूटर और फ़र्नीचर पर कौन सी दर लगती है?",
            a: "आम तौर पर कंप्यूटर और सॉफ़्टवेयर पर 40%, फ़र्नीचर पर 10%, सामान्य प्लांट-मशीनरी और कार पर 15%, और इमारतों पर 5% या 10%। ऊपर संपत्ति का प्रकार चुनें।",
          },
        ],
      },
      ui: {
        method: "तरीका",
        slm: "स्ट्रेट-लाइन (खाते)",
        wdv: "WDV (इनकम टैक्स)",
        cost: "संपत्ति की लागत",
        residual: "बची कीमत (रेज़िडुअल वैल्यू)",
        residualHint: "अंत में उसकी कीमत (अक्सर लागत का 5%)",
        life: "उपयोगी उम्र",
        years: "साल",
        asset: "संपत्ति का प्रकार",
        custom: "दूसरी दर",
        rate: "दर",
        "building-res": "रिहायशी इमारत (5%)",
        building: "दूसरी इमारत (10%)",
        furniture: "फ़र्नीचर और फ़िटिंग (10%)",
        plant: "प्लांट और मशीनरी (15%)",
        car: "मोटर कार (15%)",
        computer: "कंप्यूटर और सॉफ़्टवेयर (40%)",
        intangible: "पेटेंट, लाइसेंस, नो-हाउ (25%)",
        half: "पहले साल 180 दिन से कम इस्तेमाल (आधी दर)",
        show: "कितने साल दिखाएँ",
        total: "कुल डेप्रिसिएशन",
        valueAfter: "{n} साल बाद कीमत",
        table: "डेप्रिसिएशन शेड्यूल",
        colYear: "साल",
        colOpening: "शुरुआती कीमत",
        colDep: "डेप्रिसिएशन",
        colClosing: "बची कीमत",
      },
    },
  }),
};
