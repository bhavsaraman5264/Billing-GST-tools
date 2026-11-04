import type { LocalizedPage } from "./types";
import { buildDocPage } from "./doc-page-builder";

/** Page copy for the second batch of document tools (same engine). */
export const MORE_DOCUMENT_PAGES = {
  purchase_order: buildDocPage({
    en: {
      title: "Purchase Order Format: Free PO Generator with GST (PDF)",
      description:
        "Make a purchase order for your supplier with items, agreed rates, GST, delivery date and terms. Free PDF in English or Hindi, no login.",
      h1: "Purchase Order",
      lead: "Order goods from a supplier with agreed rates, GST and a delivery date.",
      noun: "PO",
      faq: [
        {
          q: "What should a purchase order include?",
          a: "PO number and date, your business and the vendor, item descriptions with quantity and agreed rate, GST, delivery date and address, and payment terms.",
        },
        {
          q: "Is a purchase order a GST document?",
          a: "No. It is a commercial order. The supplier issues the tax invoice when the goods are supplied.",
        },
      ],
    },
    hi: {
      title: "पर्चेज़ ऑर्डर फ़ॉर्मेट: GST के साथ मुफ़्त PO जनरेटर (PDF)",
      description:
        "अपने सप्लायर के लिए सामान, तय दाम, GST, डिलीवरी तारीख और शर्तों के साथ पर्चेज़ ऑर्डर बनाएँ। हिंदी या अंग्रेज़ी में मुफ़्त PDF, बिना लॉगिन।",
      h1: "पर्चेज़ ऑर्डर",
      lead: "तय दाम, GST और डिलीवरी तारीख के साथ सप्लायर से माल मँगाएँ।",
      noun: "PO",
      faq: [
        {
          q: "पर्चेज़ ऑर्डर में क्या होना चाहिए?",
          a: "PO नंबर और तारीख, आपका व्यापार और सप्लायर, मात्रा और तय दर के साथ सामान, GST, डिलीवरी की तारीख और पता, और भुगतान की शर्तें।",
        },
        {
          q: "क्या पर्चेज़ ऑर्डर GST दस्तावेज़ है?",
          a: "नहीं। यह व्यापारिक ऑर्डर है। माल देने पर सप्लायर टैक्स इनवॉइस जारी करता है।",
        },
      ],
    },
  }),
  work_order: buildDocPage({
    en: {
      title: "Work Order Format: Free Work Order Generator for Contractors",
      description:
        "Give a job to a contractor with scope, quantities, rates, GST and completion date. Free PDF work order in English or Hindi.",
      h1: "Work Order",
      lead: "Give a job to a contractor with the scope of work, rates and a completion date.",
      noun: "work order",
      faq: [
        {
          q: "What is a work order?",
          a: "A written order to a contractor or service provider describing the work, quantities, rates and timeline. Running bills are later raised against it.",
        },
        {
          q: "Should GST be shown on a work order?",
          a: "It is optional. Showing GST helps both sides agree on the total cost. Switch 'Add GST' on or off in document details.",
        },
      ],
    },
    hi: {
      title: "वर्क ऑर्डर फ़ॉर्मेट: ठेकेदारों के लिए मुफ़्त वर्क ऑर्डर जनरेटर",
      description:
        "काम का विवरण, मात्रा, दर, GST और पूरा होने की तारीख के साथ ठेकेदार को काम दें। हिंदी या अंग्रेज़ी में मुफ़्त PDF वर्क ऑर्डर।",
      h1: "वर्क ऑर्डर",
      lead: "काम के विवरण, दर और पूरा होने की तारीख के साथ ठेकेदार को काम दें।",
      noun: "वर्क ऑर्डर",
      faq: [
        {
          q: "वर्क ऑर्डर क्या है?",
          a: "ठेकेदार या सेवा देने वाले को लिखित ऑर्डर, जिसमें काम, मात्रा, दर और समय लिखा हो। बाद में इसके बदले रनिंग बिल बनते हैं।",
        },
        {
          q: "क्या वर्क ऑर्डर पर GST दिखाना चाहिए?",
          a: "वैकल्पिक है। GST दिखाने से दोनों पक्ष कुल लागत पर सहमत रहते हैं। दस्तावेज़ की जानकारी में 'GST जोड़ें' चालू या बंद करें।",
        },
      ],
    },
  }),
  export_invoice: buildDocPage({
    en: {
      title: "Export Invoice Format under LUT: Free USD/EUR Invoice Generator",
      description:
        "Make an export invoice in USD, EUR or other currencies under LUT without IGST, with INR value, port of loading and destination. Free PDF.",
      h1: "Export Invoice (LUT)",
      lead: "Invoice a foreign buyer in their currency, under LUT without IGST, with the INR value shown.",
      noun: "export invoice",
      faq: [
        {
          q: "What must an export invoice under LUT say?",
          a: '"Supply meant for export under LUT without payment of IGST", the LUT/ARN number, the buyer\'s foreign address, currency, port of loading and destination country. This tool adds the declaration.',
        },
        {
          q: "Which exchange rate should I use?",
          a: "For GST, the value is usually converted at the rate notified by CBIC under customs for the date of the shipping bill. Enter that rate to show the INR value.",
        },
      ],
    },
    hi: {
      title: "LUT के तहत एक्सपोर्ट इनवॉइस फ़ॉर्मेट: मुफ़्त USD/EUR इनवॉइस जनरेटर",
      description:
        "USD, EUR या दूसरी मुद्रा में LUT के तहत बिना IGST एक्सपोर्ट इनवॉइस बनाएँ, INR मूल्य, लदान बंदरगाह और गंतव्य के साथ। मुफ़्त PDF।",
      h1: "एक्सपोर्ट इनवॉइस (LUT)",
      lead: "विदेशी ख़रीदार को उसकी मुद्रा में, LUT के तहत बिना IGST, INR मूल्य के साथ बिल करें।",
      noun: "एक्सपोर्ट इनवॉइस",
      faq: [
        {
          q: "LUT वाले एक्सपोर्ट इनवॉइस में क्या लिखना होता है?",
          a: '"LUT के तहत बिना IGST भुगतान के निर्यात हेतु सप्लाई", LUT/ARN नंबर, ख़रीदार का विदेशी पता, मुद्रा, लदान बंदरगाह और गंतव्य देश। यह टूल घोषणा जोड़ देता है।',
        },
        {
          q: "कौन सी विनिमय दर इस्तेमाल करें?",
          a: "GST के लिए आम तौर पर शिपिंग बिल की तारीख की CBIC (कस्टम) अधिसूचित दर से बदलते हैं। INR मूल्य दिखाने के लिए वही दर लिखें।",
        },
      ],
    },
  }),
  freelancer_invoice: buildDocPage({
    en: {
      title: "Freelancer Invoice Format with TDS 194J: Free Generator",
      description:
        "Invoice clients for professional or design work with TDS u/s 194J shown and net payable worked out. With or without GST. Free PDF.",
      h1: "Freelancer Invoice",
      lead: "Bill clients for your work, with TDS (Section 194J) and the net amount you will receive.",
      noun: "invoice",
      faq: [
        {
          q: "How much TDS is deducted on freelance fees?",
          a: "Usually 10% under Section 194J for professional services, or 2% for technical services, once the yearly payment crosses the threshold. TDS is worked out on the fee before GST.",
        },
        {
          q: "Do freelancers need GST?",
          a: "Only if your yearly turnover is above ₹20 lakh (₹10 lakh in some states), or you export services. Without GST registration, keep 'Add GST' off.",
        },
      ],
    },
    hi: {
      title: "TDS 194J के साथ फ़्रीलांसर इनवॉइस फ़ॉर्मेट: मुफ़्त जनरेटर",
      description:
        "प्रोफ़ेशनल या डिज़ाइन काम के लिए धारा 194J TDS और शुद्ध देय राशि के साथ इनवॉइस बनाएँ। GST के साथ या बिना। मुफ़्त PDF।",
      h1: "फ़्रीलांसर इनवॉइस",
      lead: "अपने काम का बिल बनाएँ, TDS (धारा 194J) और मिलने वाली शुद्ध राशि के साथ।",
      noun: "इनवॉइस",
      faq: [
        {
          q: "फ़्रीलांस फ़ीस पर कितना TDS कटता है?",
          a: "आम तौर पर प्रोफ़ेशनल सेवाओं पर धारा 194J में 10%, तकनीकी सेवाओं पर 2%, जब साल का भुगतान सीमा पार करे। TDS GST से पहले की फ़ीस पर लगता है।",
        },
        {
          q: "क्या फ़्रीलांसर को GST चाहिए?",
          a: "सिर्फ़ तब जब सालाना टर्नओवर ₹20 लाख (कुछ राज्यों में ₹10 लाख) से ज़्यादा हो, या आप सेवा निर्यात करते हों। बिना GST रजिस्ट्रेशन के 'GST जोड़ें' बंद रखें।",
        },
      ],
    },
  }),
  bilty: buildDocPage({
    en: {
      title: "Bilty / LR Format: Free Lorry Receipt Generator for Transporters",
      description:
        "Make a transport bilty (lorry receipt) with consignor, consignee, route, vehicle, packages, weight and freight (paid / to pay). Free PDF, triplicate copies.",
      h1: "Transport LR / Bilty",
      lead: "A lorry receipt for goods you carry: route, vehicle, packages, weight and freight.",
      noun: "LR",
      faq: [
        {
          q: "What is a bilty or LR?",
          a: "A lorry receipt issued by a transporter when goods are booked. It shows consignor, consignee, route, packages, weight and freight, and is needed to take delivery.",
        },
        {
          q: "Who pays GST on freight?",
          a: "For a goods transport agency (GTA), GST on freight is usually paid by a registered recipient under reverse charge. A GTA can also opt to charge GST itself; switch on 'Add GST' then.",
        },
      ],
    },
    hi: {
      title: "बिल्टी / LR फ़ॉर्मेट: ट्रांसपोर्टरों के लिए मुफ़्त लॉरी रसीद",
      description:
        "माल भेजने वाले, पाने वाले, रूट, गाड़ी, पैकेज, वज़न और भाड़े (पेड / टू पे) के साथ बिल्टी बनाएँ। मुफ़्त PDF, तीन प्रतियाँ।",
      h1: "ट्रांसपोर्ट LR / बिल्टी",
      lead: "आपके ले जाए माल की लॉरी रसीद: रूट, गाड़ी, पैकेज, वज़न और भाड़ा।",
      noun: "LR",
      faq: [
        {
          q: "बिल्टी या LR क्या है?",
          a: "माल बुक होने पर ट्रांसपोर्टर की दी गई लॉरी रसीद। इसमें माल भेजने वाला, पाने वाला, रूट, पैकेज, वज़न और भाड़ा होता है, और डिलीवरी लेने के लिए ज़रूरी है।",
        },
        {
          q: "भाड़े पर GST कौन देता है?",
          a: "GTA (माल ढुलाई एजेंसी) के भाड़े पर आम तौर पर रजिस्टर्ड प्राप्तकर्ता रिवर्स चार्ज में GST देता है। GTA खुद भी GST ले सकता है; तब 'GST जोड़ें' चालू करें।",
        },
      ],
    },
  }),
  ra_bill: buildDocPage({
    en: {
      title: "RA Bill Format: Free Running Account Bill for Contractors",
      description:
        "Make a contractor's running account (RA) bill with previous, current and cumulative quantities, GST and retention money. Free PDF.",
      h1: "Contractor RA Bill",
      lead: "Bill the work done since the last bill, with previous and cumulative quantities and retention.",
      noun: "RA bill",
      faq: [
        {
          q: "What is a running account bill?",
          a: "An interim bill a contractor raises for work completed so far under a work order. Each RA bill charges only the quantity done since the last bill, and shows the cumulative total.",
        },
        {
          q: "What is retention money?",
          a: "A percentage (often 5–10%) the client holds back from each bill as security, released after the defect liability period.",
        },
      ],
    },
    hi: {
      title: "RA बिल फ़ॉर्मेट: ठेकेदारों के लिए मुफ़्त रनिंग अकाउंट बिल",
      description:
        "पिछली, मौजूदा और कुल मात्रा, GST और रिटेंशन राशि के साथ ठेकेदार का रनिंग अकाउंट (RA) बिल बनाएँ। मुफ़्त PDF।",
      h1: "ठेकेदार RA बिल",
      lead: "पिछले बिल के बाद हुए काम का बिल, पिछली और कुल मात्रा और रिटेंशन के साथ।",
      noun: "RA बिल",
      faq: [
        {
          q: "रनिंग अकाउंट बिल क्या है?",
          a: "वर्क ऑर्डर के तहत अब तक हुए काम का बीच का बिल। हर RA बिल में सिर्फ़ पिछले बिल के बाद की मात्रा लगती है, और कुल मात्रा दिखती है।",
        },
        {
          q: "रिटेंशन राशि क्या है?",
          a: "हर बिल से ग्राहक द्वारा रोका गया प्रतिशत (अक्सर 5–10%), सुरक्षा के रूप में, जो डिफ़ेक्ट लायबिलिटी अवधि के बाद लौटाया जाता है।",
        },
      ],
    },
  }),
} satisfies Record<string, LocalizedPage>;
