import type { DocType } from "../../lib/documents/types";
import type { LocalizedPage } from "./types";
import { buildDocPage } from "./doc-page-builder";
import { MORE_DOCUMENT_PAGES } from "./documents-more";

const CORE_DOCUMENT_PAGES = {
  invoice: buildDocPage({
    en: {
      title: "Free GST Invoice Generator: Tax Invoice PDF, No Login",
      description:
        "Make a GST tax invoice online for free. Automatic CGST/SGST or IGST, HSN codes, UPI QR, Hindi or English, A4 or thermal print. No signup, no watermark.",
      h1: "GST Invoice Generator",
      lead: "Make a GST-ready tax invoice in a minute. CGST/SGST or IGST is worked out from the states.",
      noun: "invoice",
      faq: [
        {
          q: "What must a GST tax invoice show?",
          a: "Supplier name, address and GSTIN; a serial number up to 16 characters; date; buyer name, address and GSTIN (if registered); place of supply; HSN/SAC; quantity, value and discount; taxable value; GST rate and amount (CGST/SGST or IGST); total in figures and words; reverse charge note; and a signature.",
        },
        {
          q: "When is IGST charged instead of CGST and SGST?",
          a: "IGST applies when the supplier's state and the place of supply are different. If they are the same, CGST and SGST are charged at half the rate each. This tool picks the right one from the states you choose.",
        },
        {
          q: "How many copies of a tax invoice are needed?",
          a: "For goods: original for the recipient, duplicate for the transporter and triplicate for the supplier. For services: original and duplicate. Choose the copies before downloading.",
        },
      ],
    },
    hi: {
      title: "मुफ़्त GST इनवॉइस जनरेटर: टैक्स इनवॉइस PDF, बिना लॉगिन",
      description:
        "मुफ़्त में ऑनलाइन GST टैक्स इनवॉइस बनाएँ। अपने आप CGST/SGST या IGST, HSN कोड, UPI QR, हिंदी या अंग्रेज़ी, A4 या थर्मल प्रिंट। न साइनअप, न वॉटरमार्क।",
      h1: "GST इनवॉइस जनरेटर",
      lead: "एक मिनट में GST वाला टैक्स इनवॉइस बनाएँ। राज्यों के हिसाब से CGST/SGST या IGST अपने आप।",
      noun: "इनवॉइस",
      faq: [
        {
          q: "GST टैक्स इनवॉइस में क्या-क्या होना चाहिए?",
          a: "विक्रेता का नाम, पता और GSTIN; 16 अक्षर तक का क्रम नंबर; तारीख; ख़रीदार का नाम, पता और GSTIN (अगर रजिस्टर्ड है); सप्लाई का स्थान; HSN/SAC; मात्रा, मूल्य और छूट; कर योग्य मूल्य; GST दर और राशि (CGST/SGST या IGST); अंकों और शब्दों में कुल; रिवर्स चार्ज; और हस्ताक्षर।",
        },
        {
          q: "CGST और SGST की जगह IGST कब लगता है?",
          a: "जब विक्रेता का राज्य और सप्लाई का स्थान अलग हों तो IGST लगता है। एक ही हों तो CGST और SGST आधी-आधी दर पर। यह टूल आपके चुने राज्यों से सही टैक्स चुनता है।",
        },
        {
          q: "टैक्स इनवॉइस की कितनी प्रतियाँ चाहिए?",
          a: "सामान के लिए: मूल ख़रीदार के लिए, द्वितीय ट्रांसपोर्टर के लिए और तृतीय विक्रेता के लिए। सेवाओं के लिए: मूल और द्वितीय। डाउनलोड से पहले प्रतियाँ चुनें।",
        },
      ],
    },
  }),
  bill_of_supply: buildDocPage({
    en: {
      title: "Bill of Supply Format: Free Non-GST Bill Generator",
      description:
        "Free bill of supply for composition dealers, exempt goods and unregistered sellers. No tax shown, with the required declaration. PDF in English or Hindi.",
      h1: "Bill of Supply / Non-GST Bill",
      lead: "For composition dealers and exempt supplies, where you cannot charge GST on the bill.",
      noun: "bill",
      faq: [
        {
          q: "Who issues a bill of supply?",
          a: "Composition dealers, and registered sellers supplying exempt (nil-rated) goods or services. Unregistered sellers can also use it as a simple non-GST bill.",
        },
        {
          q: "Can I show GST on a bill of supply?",
          a: "No. A bill of supply never shows or collects tax. Composition dealers must print a line saying they cannot collect tax on supplies; this tool adds it.",
        },
      ],
    },
    hi: {
      title: "बिल ऑफ़ सप्लाई फ़ॉर्मेट: मुफ़्त बिना GST बिल जनरेटर",
      description:
        "कंपोज़िशन डीलर, छूट वाले सामान और बिना रजिस्ट्रेशन वाले विक्रेताओं के लिए मुफ़्त बिल ऑफ़ सप्लाई। बिना टैक्स, ज़रूरी घोषणा के साथ। हिंदी या अंग्रेज़ी PDF।",
      h1: "बिल ऑफ़ सप्लाई / बिना GST बिल",
      lead: "कंपोज़िशन डीलर और छूट वाली सप्लाई के लिए, जहाँ बिल पर GST नहीं लगा सकते।",
      noun: "बिल",
      faq: [
        {
          q: "बिल ऑफ़ सप्लाई कौन जारी करता है?",
          a: "कंपोज़िशन डीलर, और छूट वाले (निल-रेटेड) सामान या सेवा देने वाले रजिस्टर्ड विक्रेता। बिना रजिस्ट्रेशन वाले विक्रेता इसे सादे बिल की तरह भी इस्तेमाल कर सकते हैं।",
        },
        {
          q: "क्या बिल ऑफ़ सप्लाई पर GST दिखा सकते हैं?",
          a: "नहीं। बिल ऑफ़ सप्लाई पर कभी टैक्स नहीं दिखता। कंपोज़िशन डीलर को यह लाइन छापनी होती है कि वे टैक्स नहीं वसूल सकते; यह टूल उसे जोड़ देता है।",
        },
      ],
    },
  }),
  challan: buildDocPage({
    en: {
      title: "Delivery Challan Format: Free Online Challan Generator (PDF)",
      description:
        "Make a delivery challan for job work, supply on approval or branch transfer. Vehicle number, transporter, triplicate copies, A4 or thermal. Free, no login.",
      h1: "Delivery Challan",
      lead: "Send goods without a sale: job work, approval, exhibition or branch transfer.",
      noun: "challan",
      faq: [
        {
          q: "When is a delivery challan used instead of an invoice?",
          a: "When goods move without a sale: sending for job work, supply on approval, moving stock between branches, or when the quantity is not known at the time of dispatch (such as liquid gas).",
        },
        {
          q: "How many copies of a delivery challan are needed?",
          a: "Three: original for the consignee, duplicate for the transporter and triplicate for the consignor. Triplicate is selected by default.",
        },
        {
          q: "Do I need to show GST on a challan?",
          a: "Usually not, because there is no sale. You can switch on 'Add GST' to show the value with tax if your buyer or transporter needs it.",
        },
      ],
    },
    hi: {
      title: "डिलीवरी चालान फ़ॉर्मेट: मुफ़्त ऑनलाइन चालान जनरेटर (PDF)",
      description:
        "जॉब वर्क, अप्रूवल पर सप्लाई या ब्रांच ट्रांसफ़र के लिए डिलीवरी चालान बनाएँ। गाड़ी नंबर, ट्रांसपोर्टर, तीन प्रतियाँ, A4 या थर्मल। मुफ़्त, बिना लॉगिन।",
      h1: "डिलीवरी चालान",
      lead: "बिना बिक्री माल भेजें: जॉब वर्क, अप्रूवल, प्रदर्शनी या ब्रांच ट्रांसफ़र।",
      noun: "चालान",
      faq: [
        {
          q: "इनवॉइस की जगह डिलीवरी चालान कब इस्तेमाल होता है?",
          a: "जब माल बिना बिक्री के जाता है: जॉब वर्क के लिए, अप्रूवल पर, ब्रांचों के बीच स्टॉक भेजने पर, या जब भेजते समय मात्रा पता न हो।",
        },
        {
          q: "डिलीवरी चालान की कितनी प्रतियाँ चाहिए?",
          a: "तीन: मूल माल पाने वाले के लिए, द्वितीय ट्रांसपोर्टर के लिए और तृतीय भेजने वाले के लिए। तीन प्रतियाँ पहले से चुनी रहती हैं।",
        },
        {
          q: "क्या चालान पर GST दिखाना ज़रूरी है?",
          a: "आम तौर पर नहीं, क्योंकि बिक्री नहीं होती। ज़रूरत हो तो 'GST जोड़ें' चालू करके टैक्स सहित मूल्य दिखा सकते हैं।",
        },
      ],
    },
  }),
  credit_note: buildDocPage({
    en: {
      title: "Credit Note Format under GST: Free Credit Note Generator",
      description:
        "Issue a GST credit note for sales returns, discounts or a lower price. Links to the original invoice, with CGST/SGST or IGST. Free PDF, no login.",
      h1: "Credit Note",
      lead: "Reduce an earlier invoice for returned goods, a discount or a price cut.",
      noun: "credit note",
      faq: [
        {
          q: "When do I issue a credit note?",
          a: "When the taxable value or tax on an invoice was too high: goods returned, a discount given after the sale, a price cut, or poor quality.",
        },
        {
          q: "What should a credit note include?",
          a: "Its own number and date, the original invoice number and date, the buyer's details and GSTIN, the reduced value and the tax being reversed.",
        },
      ],
    },
    hi: {
      title: "GST क्रेडिट नोट फ़ॉर्मेट: मुफ़्त क्रेडिट नोट जनरेटर",
      description:
        "माल वापसी, छूट या कम दाम पर GST क्रेडिट नोट जारी करें। मूल इनवॉइस के साथ, CGST/SGST या IGST। मुफ़्त PDF, बिना लॉगिन।",
      h1: "क्रेडिट नोट",
      lead: "माल वापसी, छूट या दाम घटने पर पुराने इनवॉइस की राशि घटाएँ।",
      noun: "क्रेडिट नोट",
      faq: [
        {
          q: "क्रेडिट नोट कब जारी करते हैं?",
          a: "जब इनवॉइस में कर योग्य मूल्य या टैक्स ज़्यादा था: माल वापसी, बिक्री के बाद छूट, दाम घटना, या खराब क्वालिटी।",
        },
        {
          q: "क्रेडिट नोट में क्या होना चाहिए?",
          a: "उसका अपना नंबर और तारीख, मूल इनवॉइस नंबर और तारीख, ख़रीदार का विवरण और GSTIN, घटाई गई राशि और वापस लिया गया टैक्स।",
        },
      ],
    },
  }),
  debit_note: buildDocPage({
    en: {
      title: "Debit Note Format under GST: Free Debit Note Generator",
      description:
        "Issue a GST debit note when the price or quantity goes up after an invoice. Links to the original invoice. Free PDF in English or Hindi.",
      h1: "Debit Note",
      lead: "Increase an earlier invoice when the price, quantity or tax goes up.",
      noun: "debit note",
      faq: [
        {
          q: "When do I issue a debit note?",
          a: "When the taxable value or tax on an invoice was too low, for example the price was revised upward or extra quantity was supplied.",
        },
        {
          q: "Is a debit note the same as a purchase return?",
          a: "Some businesses call the note they raise on a supplier for returns a 'debit note'. Under GST, a debit note is issued by the supplier to increase an invoice; returns are covered by a credit note from the supplier.",
        },
      ],
    },
    hi: {
      title: "GST डेबिट नोट फ़ॉर्मेट: मुफ़्त डेबिट नोट जनरेटर",
      description:
        "इनवॉइस के बाद दाम या मात्रा बढ़ने पर GST डेबिट नोट जारी करें। मूल इनवॉइस के साथ। हिंदी या अंग्रेज़ी में मुफ़्त PDF।",
      h1: "डेबिट नोट",
      lead: "दाम, मात्रा या टैक्स बढ़ने पर पुराने इनवॉइस की राशि बढ़ाएँ।",
      noun: "डेबिट नोट",
      faq: [
        {
          q: "डेबिट नोट कब जारी करते हैं?",
          a: "जब इनवॉइस में कर योग्य मूल्य या टैक्स कम था, जैसे दाम बढ़ाया गया या ज़्यादा माल दिया गया।",
        },
        {
          q: "क्या डेबिट नोट और ख़रीद वापसी एक ही हैं?",
          a: "कुछ व्यापारी सप्लायर को माल लौटाने पर बनाए नोट को 'डेबिट नोट' कहते हैं। GST में डेबिट नोट विक्रेता इनवॉइस बढ़ाने के लिए जारी करता है; वापसी के लिए विक्रेता क्रेडिट नोट देता है।",
        },
      ],
    },
  }),
  quotation: buildDocPage({
    en: {
      title: "Quotation Format: Free Online Quotation Generator (PDF)",
      description:
        "Make a professional quotation with GST, validity date, terms and your logo. Turn it into an invoice in one click. Free, no login, Hindi or English.",
      h1: "Quotation Generator",
      lead: "Send a clear price quote with GST and a validity date, then turn it into an invoice.",
      noun: "quotation",
      faq: [
        {
          q: "What should a quotation include?",
          a: "Your business details, the customer, item description, quantity, rate, GST, total, validity date, and terms like delivery time and payment terms.",
        },
        {
          q: "Can I convert a quotation into an invoice?",
          a: "Yes. Below the preview, tap 'Make: GST Invoice Generator'. Items and customer details are copied into a new invoice.",
        },
      ],
    },
    hi: {
      title: "कोटेशन फ़ॉर्मेट: मुफ़्त ऑनलाइन कोटेशन जनरेटर (PDF)",
      description:
        "GST, वैधता तारीख, शर्तों और अपने लोगो के साथ प्रोफ़ेशनल कोटेशन बनाएँ। एक क्लिक में इनवॉइस में बदलें। मुफ़्त, बिना लॉगिन, हिंदी या अंग्रेज़ी।",
      h1: "कोटेशन जनरेटर",
      lead: "GST और वैधता तारीख के साथ साफ़ भाव भेजें, फिर उसे इनवॉइस में बदलें।",
      noun: "कोटेशन",
      faq: [
        {
          q: "कोटेशन में क्या होना चाहिए?",
          a: "आपके व्यापार का विवरण, ग्राहक, सामान का विवरण, मात्रा, दर, GST, कुल, वैधता तारीख, और डिलीवरी व भुगतान जैसी शर्तें।",
        },
        {
          q: "क्या कोटेशन को इनवॉइस में बदल सकते हैं?",
          a: "हाँ। प्रीव्यू के नीचे 'बनाएँ: GST इनवॉइस जनरेटर' दबाएँ। सामान और ग्राहक नए इनवॉइस में कॉपी हो जाते हैं।",
        },
      ],
    },
  }),
  estimate: buildDocPage({
    en: {
      title: "Estimate Format: Free Cost Estimate Generator (with or without GST)",
      description:
        "Make a cost estimate for a job or project, with or without GST. Validity date, terms, logo. Convert to a quotation or invoice. Free PDF.",
      h1: "Estimate Generator",
      lead: "Give a customer a rough cost for a job or project, with or without GST.",
      noun: "estimate",
      faq: [
        {
          q: "What is the difference between an estimate and a quotation?",
          a: "An estimate is an approximate cost that can change. A quotation is a fixed price offer, valid until a date. Both can be turned into an invoice here.",
        },
        {
          q: "Can I make an estimate without GST?",
          a: "Yes. Switch off 'Add GST' in document details.",
        },
      ],
    },
    hi: {
      title: "एस्टीमेट फ़ॉर्मेट: मुफ़्त खर्च अनुमान जनरेटर (GST के साथ या बिना)",
      description:
        "किसी काम या प्रोजेक्ट का अनुमानित खर्च बनाएँ, GST के साथ या बिना। वैधता तारीख, शर्तें, लोगो। कोटेशन या इनवॉइस में बदलें। मुफ़्त PDF।",
      h1: "एस्टीमेट जनरेटर",
      lead: "ग्राहक को किसी काम या प्रोजेक्ट का अनुमानित खर्च दें, GST के साथ या बिना।",
      noun: "एस्टीमेट",
      faq: [
        {
          q: "एस्टीमेट और कोटेशन में क्या अंतर है?",
          a: "एस्टीमेट अनुमानित खर्च है जो बदल सकता है। कोटेशन तय दाम का ऑफ़र है, जो एक तारीख तक मान्य रहता है। दोनों को यहाँ इनवॉइस में बदल सकते हैं।",
        },
        {
          q: "क्या बिना GST का एस्टीमेट बना सकते हैं?",
          a: "हाँ। दस्तावेज़ की जानकारी में 'GST जोड़ें' बंद कर दें।",
        },
      ],
    },
  }),
  proforma: buildDocPage({
    en: {
      title: "Proforma Invoice Format: Free Proforma Invoice Generator",
      description:
        "Make a proforma invoice for advance payment, bank or import paperwork. GST, UPI QR and bank details. Convert to a tax invoice later. Free PDF.",
      h1: "Proforma Invoice",
      lead: "An advance bill for payment or bank and import paperwork, before the real tax invoice.",
      noun: "proforma",
      faq: [
        {
          q: "Is a proforma invoice a tax invoice?",
          a: "No. It is an offer or advance bill and is not recorded as a sale. Issue a tax invoice when the goods are supplied; you can convert this proforma into one.",
        },
        {
          q: "Why add bank and UPI details?",
          a: "Proformas are usually sent to collect an advance. The UPI QR lets the customer pay the exact amount by scanning.",
        },
      ],
    },
    hi: {
      title: "प्रोफ़ॉर्मा इनवॉइस फ़ॉर्मेट: मुफ़्त प्रोफ़ॉर्मा इनवॉइस जनरेटर",
      description:
        "एडवांस भुगतान, बैंक या इम्पोर्ट कागज़ के लिए प्रोफ़ॉर्मा इनवॉइस बनाएँ। GST, UPI QR और बैंक विवरण। बाद में टैक्स इनवॉइस में बदलें। मुफ़्त PDF।",
      h1: "प्रोफ़ॉर्मा इनवॉइस",
      lead: "असली टैक्स इनवॉइस से पहले, भुगतान या बैंक/इम्पोर्ट कागज़ के लिए एडवांस बिल।",
      noun: "प्रोफ़ॉर्मा",
      faq: [
        {
          q: "क्या प्रोफ़ॉर्मा इनवॉइस टैक्स इनवॉइस है?",
          a: "नहीं। यह ऑफ़र या एडवांस बिल है, बिक्री में दर्ज नहीं होता। माल देने पर टैक्स इनवॉइस जारी करें; इस प्रोफ़ॉर्मा को उसमें बदल सकते हैं।",
        },
        {
          q: "बैंक और UPI विवरण क्यों जोड़ें?",
          a: "प्रोफ़ॉर्मा अक्सर एडवांस लेने के लिए भेजा जाता है। UPI QR से ग्राहक स्कैन करके सही राशि भेज सकता है।",
        },
      ],
    },
  }),
  cash_memo: buildDocPage({
    en: {
      title: "Cash Memo Format: Free Cash Bill Generator (Thermal Print)",
      description:
        "Make a quick cash memo for shop sales. Prints on 80mm or 58mm thermal printers, with UPI QR, in Hindi or English. Free, no login.",
      h1: "Cash Memo",
      lead: "A quick retail bill for cash or UPI sales at the counter. Great on thermal printers.",
      noun: "memo",
      faq: [
        {
          q: "What is a cash memo?",
          a: "A simple bill for a cash sale, mostly used by shops. Registered businesses selling to consumers can switch on GST to make it a tax bill.",
        },
        {
          q: "Will it print on my thermal printer?",
          a: "Choose Thermal 80mm or 58mm as the paper. The PDF is sized to the roll width, so it prints from any printer app that can print a PDF.",
        },
      ],
    },
    hi: {
      title: "कैश मेमो फ़ॉर्मेट: मुफ़्त कैश बिल जनरेटर (थर्मल प्रिंट)",
      description:
        "दुकान की बिक्री के लिए तुरंत कैश मेमो बनाएँ। 80mm या 58mm थर्मल प्रिंटर पर, UPI QR के साथ, हिंदी या अंग्रेज़ी में। मुफ़्त, बिना लॉगिन।",
      h1: "कैश मेमो",
      lead: "काउंटर पर नकद या UPI बिक्री के लिए तुरंत बनने वाला बिल। थर्मल प्रिंटर पर बढ़िया।",
      noun: "मेमो",
      faq: [
        {
          q: "कैश मेमो क्या है?",
          a: "नकद बिक्री का सादा बिल, ज़्यादातर दुकानों में। ग्राहकों को बेचने वाले रजिस्टर्ड व्यापारी GST चालू करके इसे टैक्स बिल बना सकते हैं।",
        },
        {
          q: "क्या यह मेरे थर्मल प्रिंटर पर छपेगा?",
          a: "पेपर में थर्मल 80mm या 58mm चुनें। PDF रोल की चौड़ाई का बनता है, इसलिए PDF प्रिंट करने वाले किसी भी प्रिंटर ऐप से छप जाता है।",
        },
      ],
    },
  }),
  receipt: buildDocPage({
    en: {
      title: "Payment Receipt Format: Free Money Receipt Generator (PDF)",
      description:
        "Make a payment receipt for money received by cash, UPI, bank transfer or cheque, against an invoice. Amount in words, Hindi or English. Free PDF.",
      h1: "Payment Receipt",
      lead: "Give proof of money received by cash, UPI, bank or cheque.",
      noun: "receipt",
      faq: [
        {
          q: "What should a payment receipt include?",
          a: "Receipt number and date, who paid, the amount in figures and words, payment mode and reference (UPI or cheque number), what it is for (such as an invoice number), and your signature.",
        },
        {
          q: "Is a payment receipt the same as a GST receipt voucher?",
          a: "No. A receipt voucher under GST is issued for an advance and shows tax. This receipt is a simple acknowledgement of money received.",
        },
      ],
    },
    hi: {
      title: "पेमेंट रसीद फ़ॉर्मेट: मुफ़्त पैसे की रसीद जनरेटर (PDF)",
      description:
        "नकद, UPI, बैंक ट्रांसफ़र या चेक से मिले पैसे की रसीद बनाएँ, इनवॉइस के बदले। शब्दों में राशि, हिंदी या अंग्रेज़ी। मुफ़्त PDF।",
      h1: "पेमेंट रसीद",
      lead: "नकद, UPI, बैंक या चेक से मिले पैसे का सबूत दें।",
      noun: "रसीद",
      faq: [
        {
          q: "पेमेंट रसीद में क्या होना चाहिए?",
          a: "रसीद नंबर और तारीख, किसने भुगतान किया, अंकों और शब्दों में राशि, भुगतान का तरीका और रेफ़रेंस (UPI या चेक नंबर), किस लिए (जैसे इनवॉइस नंबर), और आपके हस्ताक्षर।",
        },
        {
          q: "क्या पेमेंट रसीद और GST रसीद वाउचर एक ही हैं?",
          a: "नहीं। GST में रसीद वाउचर एडवांस के लिए जारी होता है और उसमें टैक्स दिखता है। यह रसीद मिले पैसे की सादी पावती है।",
        },
      ],
    },
  }),
} satisfies Partial<Record<DocType, LocalizedPage>>;

export const DOCUMENT_PAGES: Record<DocType, LocalizedPage> = {
  ...CORE_DOCUMENT_PAGES,
  ...MORE_DOCUMENT_PAGES,
};
