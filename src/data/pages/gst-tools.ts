import type { LocalizedPage } from "./types";

const GST2_FAQ_EN = {
  q: "What are the GST rates under GST 2.0?",
  a: "From 22 September 2025, most goods and services fall in two main slabs: 5% and 18%. A 40% rate applies to a short list of luxury and sin goods. Some items are at 0%, gold and silver at 3%, and rough diamonds at 0.25%. Always check the rate for your HSN code.",
};
const GST2_FAQ_HI = {
  q: "GST 2.0 में GST दरें क्या हैं?",
  a: "22 सितंबर 2025 से ज़्यादातर सामान और सेवाएँ दो मुख्य स्लैब में हैं: 5% और 18%। कुछ लग्ज़री और हानिकारक सामान पर 40% लगता है। कुछ चीज़ों पर 0%, सोना-चाँदी पर 3% और कच्चे हीरे पर 0.25% है। अपने HSN कोड की दर ज़रूर जाँचें।",
};

export const GST_CALCULATOR: LocalizedPage = {
  en: {
    title: "GST Calculator: Add or Remove GST Online (GST 2.0 Rates)",
    description:
      "Free GST calculator with GST 2.0 rates (5%, 18%, 40%). Add or remove GST from any price and see the CGST, SGST and IGST breakup instantly.",
    h1: "GST Calculator",
    lead: "Enter an amount, pick the GST rate and see the full tax breakup instantly.",
    howTo: [
      "Type the amount in rupees.",
      "Pick the GST rate, or choose Other to type any rate.",
      "Choose whether the amount is before GST or already includes GST, and whether the sale is in the same state or another state.",
    ],
    glance: {
      input: "Amount, GST rate, same or other state",
      output: "Base amount, CGST, SGST or IGST, total, amount in words",
      limits: "Up to ₹1,000 crore",
    },
    limitations: [
      "The GST rate depends on your item's HSN or SAC code. This tool does not pick the rate for you.",
      "When CGST and SGST are worked out separately, each is rounded to the nearest paisa, so the total can differ from the full rate by 1 paisa.",
    ],
    faq: [
      GST2_FAQ_EN,
      {
        q: "How do I add GST to a price?",
        a: "Multiply the price by the GST rate. For ₹1,000 at 18%, GST is ₹180 and the total is ₹1,180.",
      },
      {
        q: "How do I remove GST from a price that already includes it?",
        a: "Divide the price by (1 + rate). For ₹1,180 at 18%: 1,180 ÷ 1.18 = ₹1,000 before GST, so GST is ₹180.",
      },
      {
        q: "When do I charge CGST + SGST and when IGST?",
        a: "If the seller and the place of supply are in the same state, charge CGST and SGST at half the rate each. If they are in different states, charge IGST at the full rate.",
      },
    ],
  },
  hi: {
    title: "GST कैलकुलेटर: ऑनलाइन GST जोड़ें या घटाएँ (GST 2.0 दरें)",
    description:
      "GST 2.0 दरों (5%, 18%, 40%) के साथ मुफ़्त GST कैलकुलेटर। किसी भी दाम में GST जोड़ें या घटाएँ और तुरंत CGST, SGST और IGST देखें।",
    h1: "GST कैलकुलेटर",
    lead: "राशि डालें, GST दर चुनें और तुरंत पूरा टैक्स हिसाब देखें।",
    howTo: [
      "रुपये में राशि लिखें।",
      "GST दर चुनें, या कोई भी दर लिखने के लिए 'अन्य' चुनें।",
      "चुनें कि राशि GST से पहले की है या GST सहित, और बिक्री उसी राज्य में है या दूसरे राज्य में।",
    ],
    glance: {
      input: "राशि, GST दर, उसी या दूसरे राज्य",
      output: "मूल राशि, CGST, SGST या IGST, कुल, शब्दों में राशि",
      limits: "₹1,000 करोड़ तक",
    },
    limitations: [
      "GST दर आपके सामान के HSN या SAC कोड पर निर्भर करती है। यह टूल दर खुद नहीं चुनता।",
      "CGST और SGST अलग-अलग निकालने पर दोनों नज़दीकी पैसे तक राउंड होते हैं, इसलिए कुल में 1 पैसे का अंतर हो सकता है।",
    ],
    faq: [
      GST2_FAQ_HI,
      {
        q: "किसी दाम में GST कैसे जोड़ें?",
        a: "दाम को GST दर से गुणा करें। ₹1,000 पर 18% GST ₹180 है, और कुल ₹1,180।",
      },
      {
        q: "GST सहित दाम से GST कैसे निकालें?",
        a: "दाम को (1 + दर) से भाग दें। ₹1,180 पर 18%: 1,180 ÷ 1.18 = ₹1,000 GST से पहले, यानी GST ₹180।",
      },
      {
        q: "CGST + SGST कब लगता है और IGST कब?",
        a: "विक्रेता और सप्लाई की जगह एक ही राज्य में हों तो CGST और SGST (दोनों आधी-आधी दर) लगता है। अलग राज्य हों तो पूरी दर पर IGST लगता है।",
      },
    ],
  },
};

export const REVERSE_GST: LocalizedPage = {
  en: {
    title: "Reverse GST Calculator: Find Price Before GST from MRP",
    description:
      "Free reverse GST calculator. Enter an MRP or GST-inclusive price to get the base price and GST amount, with CGST, SGST or IGST, at GST 2.0 rates.",
    h1: "Reverse GST Calculator",
    lead: "Have a price that already includes GST? Find the price before GST and the tax inside it.",
    howTo: [
      "Type the MRP or the GST-inclusive price.",
      "Pick the GST rate that applies to the item.",
      "Read the price before GST and the CGST/SGST or IGST inside it.",
    ],
    glance: {
      input: "GST-inclusive price, GST rate",
      output: "Price before GST, GST amount, breakup",
      limits: "Up to ₹1,000 crore",
    },
    limitations: [
      "MRP can include other charges or cess. Remove them first for an exact result.",
      "The price before GST is rounded to the nearest paisa. The GST is the exact remainder, so the two always add up to the price you typed.",
    ],
    faq: [
      {
        q: "What is the reverse GST formula?",
        a: "Price before GST = Inclusive price × 100 ÷ (100 + GST rate). GST = Inclusive price − Price before GST.",
      },
      {
        q: "How much GST is in an MRP of ₹1,180 at 18%?",
        a: "₹1,180 × 100 ÷ 118 = ₹1,000, so the GST inside is ₹180 (₹90 CGST + ₹90 SGST within the state).",
      },
      GST2_FAQ_EN,
    ],
  },
  hi: {
    title: "रिवर्स GST कैलकुलेटर: MRP से GST से पहले का दाम निकालें",
    description:
      "मुफ़्त रिवर्स GST कैलकुलेटर। MRP या GST सहित दाम डालें और GST 2.0 दरों पर मूल दाम, GST और CGST, SGST या IGST पाएँ।",
    h1: "रिवर्स GST कैलकुलेटर",
    lead: "क्या दाम में GST पहले से जुड़ा है? GST से पहले का दाम और उसमें छुपा टैक्स निकालें।",
    howTo: [
      "MRP या GST सहित दाम लिखें।",
      "सामान पर लगने वाली GST दर चुनें।",
      "GST से पहले का दाम और उसके अंदर का CGST/SGST या IGST देखें।",
    ],
    glance: {
      input: "GST सहित दाम, GST दर",
      output: "GST से पहले का दाम, GST राशि, ब्रेकअप",
      limits: "₹1,000 करोड़ तक",
    },
    limitations: [
      "MRP में दूसरे चार्ज या सेस भी हो सकते हैं। सही नतीजे के लिए पहले उन्हें हटा दें।",
      "GST से पहले का दाम नज़दीकी पैसे तक राउंड होता है। GST बाकी बची राशि है, इसलिए दोनों मिलकर हमेशा आपके लिखे दाम के बराबर होते हैं।",
    ],
    faq: [
      {
        q: "रिवर्स GST का फ़ॉर्मूला क्या है?",
        a: "GST से पहले का दाम = GST सहित दाम × 100 ÷ (100 + GST दर)। GST = GST सहित दाम − GST से पहले का दाम।",
      },
      {
        q: "18% पर ₹1,180 के MRP में कितना GST है?",
        a: "₹1,180 × 100 ÷ 118 = ₹1,000, यानी अंदर GST ₹180 है (उसी राज्य में ₹90 CGST + ₹90 SGST)।",
      },
      GST2_FAQ_HI,
    ],
  },
};

export const GSTIN_VALIDATOR: LocalizedPage = {
  en: {
    title: "GSTIN Validator & State Code Finder: Check GST Number Format",
    description:
      "Check any GSTIN's format and checksum for free, and decode its state, state code and PAN. Check many GSTINs at once. Works offline.",
    h1: "GSTIN Validator & State Code",
    lead: "Check a GST number's structure and checksum, and see which state and PAN it belongs to.",
    howTo: [
      "Type or paste a 15-character GSTIN. Spaces and small letters are fine.",
      "See right away if the format and the last check character are correct.",
      "To check many numbers, switch to Many GSTINs and paste one per line.",
    ],
    glance: {
      input: "One GSTIN, or up to 500 (one per line)",
      output: "Valid or invalid, state, state code, PAN",
      limits: "Checks structure only, not registration status",
    },
    limitations: [
      "A GSTIN can have a correct format and still be cancelled or fake. Search it on the official GST portal to confirm the taxpayer's name and status.",
      "This tool does not connect to the GST network, so it works offline and never sends the numbers you type.",
    ],
    faq: [
      {
        q: "What does each part of a GSTIN mean?",
        a: "Digits 1–2 are the state code, characters 3–12 are the PAN, character 13 is the registration number for that PAN in the state, character 14 is 'Z' by default, and character 15 is a check character.",
      },
      {
        q: "How is the last character of a GSTIN calculated?",
        a: "It is a checksum worked out from the first 14 characters using a base-36 formula. If one character is typed wrong, the checksum almost always fails, which catches typing mistakes.",
      },
      {
        q: "Does a valid result mean the business is registered?",
        a: "No. It only means the number is well formed. Check the GST portal for the legal name and whether the registration is active.",
      },
    ],
  },
  hi: {
    title: "GSTIN वैलिडेटर और स्टेट कोड: GST नंबर का फ़ॉर्मेट जाँचें",
    description:
      "किसी भी GSTIN का फ़ॉर्मेट और चेकसम मुफ़्त में जाँचें, और उसका राज्य, स्टेट कोड और PAN देखें। एक साथ कई GSTIN जाँचें। ऑफ़लाइन भी चलता है।",
    h1: "GSTIN वैलिडेटर और स्टेट कोड",
    lead: "GST नंबर की बनावट और चेकसम जाँचें, और देखें कि वह किस राज्य और PAN का है।",
    howTo: [
      "15 अक्षर का GSTIN लिखें या पेस्ट करें। स्पेस और छोटे अक्षर चलेंगे।",
      "तुरंत देखें कि फ़ॉर्मेट और आख़िरी जाँच अक्षर सही है या नहीं।",
      "कई नंबर जाँचने के लिए 'कई GSTIN' चुनें और हर लाइन में एक पेस्ट करें।",
    ],
    glance: {
      input: "एक GSTIN, या 500 तक (हर लाइन में एक)",
      output: "सही या गलत, राज्य, स्टेट कोड, PAN",
      limits: "सिर्फ़ बनावट जाँचता है, रजिस्ट्रेशन स्टेटस नहीं",
    },
    limitations: [
      "GSTIN का फ़ॉर्मेट सही होने पर भी वह रद्द या नकली हो सकता है। नाम और स्टेटस के लिए आधिकारिक GST पोर्टल पर खोजें।",
      "यह टूल GST नेटवर्क से नहीं जुड़ता, इसलिए ऑफ़लाइन चलता है और आपके नंबर कहीं नहीं भेजता।",
    ],
    faq: [
      {
        q: "GSTIN के हर हिस्से का क्या मतलब है?",
        a: "अंक 1–2 स्टेट कोड हैं, अक्षर 3–12 PAN हैं, अक्षर 13 उस राज्य में उस PAN का रजिस्ट्रेशन नंबर है, अक्षर 14 आम तौर पर 'Z' होता है, और अक्षर 15 जाँच अक्षर (चेकसम) है।",
      },
      {
        q: "GSTIN का आख़िरी अक्षर कैसे बनता है?",
        a: "यह पहले 14 अक्षरों से base-36 फ़ॉर्मूले से बना चेकसम है। एक भी अक्षर गलत लिखा हो तो चेकसम लगभग हमेशा फ़ेल होता है, जिससे टाइपिंग की गलती पकड़ी जाती है।",
      },
      {
        q: "सही नतीजे का मतलब क्या व्यापार रजिस्टर्ड है?",
        a: "नहीं। इसका मतलब सिर्फ़ इतना है कि नंबर की बनावट सही है। क़ानूनी नाम और रजिस्ट्रेशन चालू है या नहीं, यह GST पोर्टल पर देखें।",
      },
    ],
  },
};

export const AMOUNT_IN_WORDS: LocalizedPage = {
  en: {
    title: "Amount in Words: Rupees to Words in Lakh & Crore (English, Hindi)",
    description:
      "Convert any amount in rupees to words for invoices and cheques, in the Indian lakh and crore system. English and Hindi, with paise.",
    h1: "Amount in Words",
    lead: "Write any rupee amount in words, the way it goes on an invoice or cheque.",
    howTo: [
      "Type the amount. Commas and the ₹ sign are fine.",
      "Read the amount in English and Hindi words, in lakh and crore.",
      "Tap Copy to paste it into your invoice or cheque.",
    ],
    glance: {
      input: "Amount up to 2 decimal places",
      output: "Words in English and Hindi",
      limits: "Below ₹1,00,000 crore",
    },
    limitations: [
      'Paise are written separately ("and Fifty Paise"). Amounts are not rounded.',
      'Some banks prefer "Rupees … Only" on cheques, which is the format used here.',
    ],
    faq: [
      {
        q: "How do I write 1,25,000 in words?",
        a: "Rupees One Lakh Twenty Five Thousand Only. In Hindi: एक लाख पच्चीस हज़ार रुपये मात्र.",
      },
      {
        q: "Why lakh and crore instead of million?",
        a: "Indian invoices and cheques use the Indian numbering system: 1 lakh = 1,00,000 and 1 crore = 1,00,00,000.",
      },
    ],
  },
  hi: {
    title: "राशि शब्दों में: रुपये को लाख-करोड़ में शब्दों में लिखें (हिंदी, अंग्रेज़ी)",
    description:
      "इनवॉइस और चेक के लिए किसी भी रुपये की राशि को भारतीय लाख-करोड़ प्रणाली में शब्दों में बदलें। हिंदी और अंग्रेज़ी, पैसे के साथ।",
    h1: "राशि शब्दों में",
    lead: "किसी भी राशि को शब्दों में लिखें, जैसे इनवॉइस या चेक पर लिखी जाती है।",
    howTo: [
      "राशि लिखें। कॉमा और ₹ चिह्न चलेंगे।",
      "लाख और करोड़ में अंग्रेज़ी और हिंदी शब्द देखें।",
      "कॉपी दबाएँ और इनवॉइस या चेक में पेस्ट करें।",
    ],
    glance: {
      input: "2 दशमलव तक की राशि",
      output: "अंग्रेज़ी और हिंदी शब्द",
      limits: "₹1,00,000 करोड़ से कम",
    },
    limitations: [
      'पैसे अलग से लिखे जाते हैं ("और पचास पैसे")। राशि राउंड नहीं होती।',
      'कई बैंक चेक पर "Rupees … Only" पसंद करते हैं, यहाँ वही फ़ॉर्मेट है।',
    ],
    faq: [
      {
        q: "1,25,000 को शब्दों में कैसे लिखें?",
        a: "एक लाख पच्चीस हज़ार रुपये मात्र। अंग्रेज़ी में: Rupees One Lakh Twenty Five Thousand Only.",
      },
      {
        q: "मिलियन की जगह लाख और करोड़ क्यों?",
        a: "भारतीय इनवॉइस और चेक में भारतीय संख्या प्रणाली चलती है: 1 लाख = 1,00,000 और 1 करोड़ = 1,00,00,000।",
      },
    ],
  },
};
