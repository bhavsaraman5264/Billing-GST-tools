import type { LocalizedPage, ToolPageContent } from "./types";

/** The phone app build says "this app, on this phone" where the website says "this browser". */
const APP = import.meta.env.PUBLIC_APP === "1";

/** Steps and limits shared by every document tool; each page adds its own intro and FAQ. */
const COMMON = {
  en: {
    howTo: (doc: string) => [
      `Fill in your business and the customer. Tap "Save as my business" once and it fills in next time.`,
      `Add items with quantity and rate. Totals, GST and amount in words update as you type.`,
      `Pick the bill language (English or Hindi), paper (A4, A5 or thermal) and copies.`,
      `Tap Download PDF, Share (WhatsApp) or Print. Your ${doc} number is added automatically.`,
    ],
    glance: {
      input: "Form: business, customer, items",
      output: "PDF: A4, A5, 80mm or 58mm thermal",
      limits: "Logo and signature up to 2 MB each",
    },
    limitations: [
      "This is not a government e-invoice (IRN). Businesses above the e-invoicing turnover limit must also report invoices on the IRP.",
      APP
        ? "Drafts and your saved business details stay in this app, on this phone only. Clearing the app's storage removes them."
        : "Drafts and your saved business details stay in this browser only. Clearing browser data removes them.",
    ],
    privacyFaq: {
      q: "Is my data uploaded anywhere?",
      a: APP
        ? "No. The PDF is made on your phone. Your business, customers and amounts never leave it."
        : "No. The PDF is made in your browser. Your business, customers and amounts never leave your device.",
    },
    hindiFaq: {
      q: "Can I print the bill in Hindi?",
      a: "Yes. Choose Hindi as the bill language. Labels, amount in words and dates print in Hindi, and you can type item names in Hindi too.",
    },
  },
  hi: {
    howTo: (doc: string) => [
      `अपने व्यापार और ग्राहक की जानकारी भरें। एक बार "अपने व्यापार के रूप में सेव करें" दबाएँ, अगली बार अपने आप भर जाएगा।`,
      `मात्रा और दर के साथ सामान जोड़ें। कुल, GST और शब्दों में राशि लिखते-लिखते अपडेट होते हैं।`,
      `बिल की भाषा (हिंदी या अंग्रेज़ी), पेपर (A4, A5 या थर्मल) और प्रतियाँ चुनें।`,
      `PDF डाउनलोड, शेयर (WhatsApp) या प्रिंट दबाएँ। ${doc} नंबर अपने आप जुड़ जाता है।`,
    ],
    glance: {
      input: "फ़ॉर्म: व्यापार, ग्राहक, सामान",
      output: "PDF: A4, A5, 80mm या 58mm थर्मल",
      limits: "लोगो और हस्ताक्षर 2 MB तक",
    },
    limitations: [
      "यह सरकारी ई-इनवॉइस (IRN) नहीं है। ई-इनवॉइस सीमा से ज़्यादा टर्नओवर वाले व्यापारियों को IRP पर भी इनवॉइस रिपोर्ट करना होता है।",
      APP
        ? "ड्राफ़्ट और सेव की गई जानकारी सिर्फ़ इसी फ़ोन की इस ऐप में रहती है। ऐप का स्टोरेज साफ़ करने पर हट जाती है।"
        : "ड्राफ़्ट और सेव की गई जानकारी सिर्फ़ इसी ब्राउज़र में रहती है। ब्राउज़र डेटा साफ़ करने पर हट जाती है।",
    ],
    privacyFaq: {
      q: "क्या मेरा डेटा कहीं अपलोड होता है?",
      a: APP
        ? "नहीं। PDF आपके फ़ोन पर ही बनता है। आपका व्यापार, ग्राहक और राशि फ़ोन से बाहर नहीं जाते।"
        : "नहीं। PDF आपके ब्राउज़र में बनता है। आपका व्यापार, ग्राहक और राशि आपके डिवाइस से बाहर नहीं जाते।",
    },
    hindiFaq: {
      q: "क्या बिल हिंदी में प्रिंट हो सकता है?",
      a: "हाँ। बिल की भाषा में हिंदी चुनें। लेबल, शब्दों में राशि और तारीख हिंदी में छपते हैं, और सामान के नाम भी हिंदी में लिख सकते हैं।",
    },
  },
};

export interface Spec {
  en: {
    title: string;
    description: string;
    h1: string;
    lead: string;
    noun: string;
    faq: { q: string; a: string }[];
  };
  hi: {
    title: string;
    description: string;
    h1: string;
    lead: string;
    noun: string;
    faq: { q: string; a: string }[];
  };
}

export function buildDocPage(spec: Spec): LocalizedPage {
  const page = (l: "en" | "hi"): ToolPageContent => ({
    title: spec[l].title,
    description: spec[l].description,
    h1: spec[l].h1,
    lead: spec[l].lead,
    howTo: COMMON[l].howTo(spec[l].noun),
    glance: COMMON[l].glance,
    limitations: COMMON[l].limitations,
    faq: [...spec[l].faq, COMMON[l].hindiFaq, COMMON[l].privacyFaq],
  });
  return { en: page("en"), hi: page("hi") };
}
