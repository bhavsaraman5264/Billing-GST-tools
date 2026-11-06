import type { Locale } from "../../lib/words";
import type { CompliancePage } from "./compliance";
import type { ToolPageContent } from "./types";

const COMMON_LIMITS = {
  en: [
    "This is a general format. Check it against your company policy, and ask a lawyer or CA for anything unusual.",
    "Issue letters only with true details. A false employment document can be a criminal offence.",
  ],
  hi: [
    "यह एक सामान्य फ़ॉर्मेट है। इसे अपनी कंपनी की नीति से मिला लें, और किसी खास मामले में वकील या CA से पूछें।",
    "पत्र केवल सही जानकारी के साथ जारी करें। नौकरी का झूठा दस्तावेज़ आपराधिक अपराध हो सकता है।",
  ],
};

const COMMON_UI = {
  en: {
    company: "Company",
    companyName: "Company name",
    companyAddress: "Company address",
    refNo: "Reference number",
    letterDate: "Letter date",
    logo: "Add logo",
    employee: "Employee",
    empName: "Employee name",
    empCode: "Employee code",
    empAddress: "Employee address",
    designation: "Designation",
    department: "Department",
    job: "Job details",
    joiningDate: "Date of joining",
    lastWorkingDay: "Last working day",
    resignationDate: "Resignation date",
    offerValidUntil: "Accept offer by",
    location: "Place of work",
    probationMonths: "Probation (months)",
    noticeDays: "Notice period (days)",
    workingHours: "Working hours",
    workingHoursHint: "9:30 AM to 6:30 PM, Monday to Saturday",
    purpose: "Purpose",
    purposeHint: "a home loan application",
    goodConduct: "Say work and conduct were satisfactory",
    duesCleared: "Say handover and dues are complete",
    earnings: "Monthly salary",
    deductions: "Monthly deductions",
    label: "Name",
    amount: "Amount",
    remove: "Remove",
    addLine: "Add line",
    defBasic: "Basic",
    defHra: "HRA",
    defSpecial: "Special allowance",
    defPf: "Provident fund (PF)",
    defPt: "Professional tax",
    signing: "Signing",
    signatoryName: "Signatory name",
    signatoryTitle: "Signatory designation",
    extra: "Extra terms or remarks",
    extraHint: "Optional. Each line becomes its own paragraph.",
    signature: "Add signature",
    preview: "Letter preview",
    fixFirst: "Fill these to download:",
    err_companyName: "Company name",
    err_employeeName: "Employee name",
    err_designation: "Designation",
    err_joiningDate: "Date of joining",
    err_lastWorkingDay: "Last working day",
    err_signatoryName: "Signatory name",
    err_payMissing: "Salary amounts",
    err_lastBeforeJoining: "Last working day should not be before the date of joining.",
    warn_lowWageShare:
      "Basic + DA is below 50% of gross. Under the Code on Wages, the extra allowances count as wages for PF and gratuity.",
    warn_offerExpired: "The accept-by date is before the letter date.",
    warn_resignationAfterLastDay: "The resignation date is after the last working day.",
    warn_netNegative: "Deductions are more than the gross salary.",
    working: "Making PDF…",
  },
  hi: {
    company: "कंपनी",
    companyName: "कंपनी का नाम",
    companyAddress: "कंपनी का पता",
    refNo: "संदर्भ संख्या",
    letterDate: "पत्र की तारीख",
    logo: "लोगो जोड़ें",
    employee: "कर्मचारी",
    empName: "कर्मचारी का नाम",
    empCode: "कर्मचारी कोड",
    empAddress: "कर्मचारी का पता",
    designation: "पद",
    department: "विभाग",
    job: "नौकरी की जानकारी",
    joiningDate: "जॉइनिंग तारीख",
    lastWorkingDay: "आखिरी कार्य दिवस",
    resignationDate: "इस्तीफ़े की तारीख",
    offerValidUntil: "ऑफ़र स्वीकार करने की अंतिम तारीख",
    location: "कार्यस्थल",
    probationMonths: "परिवीक्षा (महीने)",
    noticeDays: "नोटिस अवधि (दिन)",
    workingHours: "काम के घंटे",
    workingHoursHint: "सुबह 9:30 से शाम 6:30, सोमवार से शनिवार",
    purpose: "उद्देश्य",
    purposeHint: "होम लोन आवेदन",
    goodConduct: "काम और आचरण संतोषजनक लिखें",
    duesCleared: "काम का हस्तांतरण और बकाया पूरा लिखें",
    earnings: "मासिक वेतन",
    deductions: "मासिक कटौती",
    label: "नाम",
    amount: "राशि",
    remove: "हटाएँ",
    addLine: "लाइन जोड़ें",
    defBasic: "बेसिक",
    defHra: "HRA",
    defSpecial: "विशेष भत्ता",
    defPf: "भविष्य निधि (PF)",
    defPt: "प्रोफ़ेशनल टैक्स",
    signing: "हस्ताक्षर",
    signatoryName: "हस्ताक्षरकर्ता का नाम",
    signatoryTitle: "हस्ताक्षरकर्ता का पद",
    extra: "अतिरिक्त शर्तें या टिप्पणी",
    extraHint: "वैकल्पिक। हर लाइन अलग पैराग्राफ़ बनेगी।",
    signature: "हस्ताक्षर जोड़ें",
    preview: "पत्र का प्रीव्यू",
    fixFirst: "डाउनलोड के लिए ये भरें:",
    err_companyName: "कंपनी का नाम",
    err_employeeName: "कर्मचारी का नाम",
    err_designation: "पद",
    err_joiningDate: "जॉइनिंग तारीख",
    err_lastWorkingDay: "आखिरी कार्य दिवस",
    err_signatoryName: "हस्ताक्षरकर्ता का नाम",
    err_payMissing: "वेतन की राशि",
    err_lastBeforeJoining: "आखिरी कार्य दिवस जॉइनिंग तारीख से पहले नहीं हो सकता।",
    warn_lowWageShare:
      "बेसिक + DA कुल वेतन के 50% से कम है। वेतन संहिता में ज़्यादा भत्ते PF और ग्रेच्युटी के लिए वेतन गिने जाते हैं।",
    warn_offerExpired: "स्वीकार करने की अंतिम तारीख पत्र की तारीख से पहले है।",
    warn_resignationAfterLastDay: "इस्तीफ़े की तारीख आखिरी कार्य दिवस के बाद है।",
    warn_netNegative: "कटौती कुल वेतन से ज़्यादा है।",
    working: "PDF बन रहा है…",
  },
};

type Copy = Omit<ToolPageContent, "limitations"> & { limitations?: string[] };

function letter(
  en: Copy,
  hi: Copy,
  uiEn: Record<string, string>,
  uiHi: Record<string, string>,
): Record<Locale, CompliancePage> {
  return {
    en: {
      page: { ...en, limitations: [...(en.limitations ?? []), ...COMMON_LIMITS.en] },
      ui: { ...COMMON_UI.en, ...uiEn },
    },
    hi: {
      page: { ...hi, limitations: [...(hi.limitations ?? []), ...COMMON_LIMITS.hi] },
      ui: { ...COMMON_UI.hi, ...uiHi },
    },
  };
}

export const HR_LETTER_PAGES: Record<string, Record<Locale, CompliancePage>> = {
  "offer-letter": letter(
    {
      title: "Offer Letter Format: Free Job Offer Letter Generator (PDF)",
      description:
        "Make a job offer letter with CTC breakup, joining date, probation, notice period and an acceptance section. Free PDF in English or Hindi, no login.",
      h1: "Offer Letter",
      lead: "Make a clear job offer letter with the salary breakup and a place for the candidate to accept.",
      howTo: [
        "Enter the company, candidate and job details.",
        "Add the monthly salary components. The yearly CTC is worked out for you.",
        "Check the preview and download the PDF.",
      ],
      glance: { input: "Company, candidate, job, salary", output: "PDF offer letter" },
      faq: [
        {
          q: "What is the difference between an offer letter and an appointment letter?",
          a: "An offer letter proposes the job before joining. An appointment letter confirms the job and gives the full terms, usually on or after joining.",
        },
        {
          q: "How is CTC worked out here?",
          a: "CTC here is the total of the monthly components you enter, multiplied by 12. If employer PF or a bonus is part of your CTC, add it as a line.",
        },
      ],
    },
    {
      title: "ऑफ़र लेटर फ़ॉर्मेट: मुफ़्त जॉब ऑफ़र लेटर जनरेटर (PDF)",
      description:
        "CTC ब्योरे, जॉइनिंग तारीख, परिवीक्षा, नोटिस अवधि और स्वीकृति वाला जॉब ऑफ़र लेटर बनाएँ। हिंदी या अंग्रेज़ी में मुफ़्त PDF, बिना लॉगिन।",
      h1: "ऑफ़र लेटर",
      lead: "वेतन के ब्योरे और उम्मीदवार की स्वीकृति वाला साफ़ जॉब ऑफ़र लेटर बनाएँ।",
      howTo: [
        "कंपनी, उम्मीदवार और नौकरी की जानकारी भरें।",
        "वेतन के मासिक घटक जोड़ें। सालाना CTC अपने आप निकल जाएगा।",
        "प्रीव्यू देखें और PDF डाउनलोड करें।",
      ],
      glance: { input: "कंपनी, उम्मीदवार, नौकरी, वेतन", output: "PDF ऑफ़र लेटर" },
      faq: [
        {
          q: "ऑफ़र लेटर और नियुक्ति पत्र में क्या अंतर है?",
          a: "ऑफ़र लेटर जॉइनिंग से पहले नौकरी का प्रस्ताव होता है। नियुक्ति पत्र नौकरी की पुष्टि करता है और पूरी शर्तें बताता है, आम तौर पर जॉइनिंग पर या उसके बाद।",
        },
        {
          q: "यहाँ CTC कैसे निकलता है?",
          a: "यहाँ CTC आपके लिखे मासिक घटकों का जोड़ × 12 है। अगर नियोक्ता का PF या बोनस आपके CTC में है, तो उसे अलग लाइन में जोड़ें।",
        },
      ],
    },
    { download: "Download offer letter (PDF)" },
    { download: "ऑफ़र लेटर डाउनलोड करें (PDF)" },
  ),
  "appointment-letter": letter(
    {
      title: "Appointment Letter Format: Free Generator with Terms (PDF)",
      description:
        "Make an appointment letter with salary breakup, probation, working hours, notice period, leave and confidentiality terms. Free PDF in English or Hindi.",
      h1: "Appointment Letter",
      lead: "Make a joining letter that sets out the salary and the main terms of employment.",
      howTo: [
        "Enter the company, employee and job details.",
        "Add the monthly salary components and any extra terms.",
        "Check the preview and download the PDF. Keep a copy signed by the employee.",
      ],
      glance: { input: "Company, employee, job, salary, terms", output: "PDF appointment letter" },
      limitations: [
        "Standing orders, state rules or your industry may need more terms. Add them under extra terms.",
      ],
      faq: [
        {
          q: "Is an appointment letter mandatory in India?",
          a: "The labour codes that took effect on 21 November 2025 make written appointment letters a legal duty for covered establishments. Coverage depends on your establishment and the rules that apply to it, so confirm with your CA or lawyer.",
        },
        {
          q: "Can I add my own clauses?",
          a: "Yes. Each line under extra terms is added as its own numbered term.",
        },
      ],
    },
    {
      title: "नियुक्ति पत्र फ़ॉर्मेट: शर्तों के साथ मुफ़्त जनरेटर (PDF)",
      description:
        "वेतन ब्योरे, परिवीक्षा, काम के घंटे, नोटिस अवधि, छुट्टी और गोपनीयता की शर्तों वाला नियुक्ति पत्र बनाएँ। हिंदी या अंग्रेज़ी में मुफ़्त PDF।",
      h1: "नियुक्ति पत्र",
      lead: "वेतन और नौकरी की मुख्य शर्तों वाला नियुक्ति पत्र बनाएँ।",
      howTo: [
        "कंपनी, कर्मचारी और नौकरी की जानकारी भरें।",
        "वेतन के मासिक घटक और कोई अतिरिक्त शर्त जोड़ें।",
        "प्रीव्यू देखें और PDF डाउनलोड करें। कर्मचारी के हस्ताक्षर वाली कॉपी रखें।",
      ],
      glance: { input: "कंपनी, कर्मचारी, नौकरी, वेतन, शर्तें", output: "PDF नियुक्ति पत्र" },
      limitations: [
        "स्थायी आदेश, राज्य के नियम या आपके उद्योग के लिए और शर्तें ज़रूरी हो सकती हैं। उन्हें अतिरिक्त शर्तों में जोड़ें।",
      ],
      faq: [
        {
          q: "क्या भारत में नियुक्ति पत्र अनिवार्य है?",
          a: "21 नवंबर 2025 से लागू लेबर कोड में दायरे में आने वाले प्रतिष्ठानों के लिए लिखित नियुक्ति पत्र देना कानूनी ज़िम्मेदारी है। दायरा आपके प्रतिष्ठान और उस पर लागू नियमों पर निर्भर है, इसलिए अपने CA या वकील से पुष्टि करें।",
        },
        {
          q: "क्या मैं अपनी शर्तें जोड़ सकता हूँ?",
          a: "हाँ। अतिरिक्त शर्तों की हर लाइन अलग क्रमांकित शर्त के रूप में जुड़ती है।",
        },
      ],
    },
    { download: "Download appointment letter (PDF)" },
    { download: "नियुक्ति पत्र डाउनलोड करें (PDF)" },
  ),
  "experience-letter": letter(
    {
      title: "Experience Letter Format: Free Certificate Generator (PDF)",
      description:
        "Make a work experience letter with dates of service, total length of service and last designation, worked out for you. Free PDF in English or Hindi.",
      h1: "Experience Letter",
      lead: "Make an experience certificate with the service dates and total length of service.",
      howTo: [
        "Enter the company and employee details.",
        "Enter the joining date and last working day. The length of service is worked out for you.",
        "Check the preview and download the PDF.",
      ],
      glance: { input: "Company, employee, service dates", output: "PDF experience letter" },
      faq: [
        {
          q: "What should an experience letter include?",
          a: "The employee's name, dates of service, last designation and the company's signature. Remarks on work and conduct are common but optional.",
        },
        {
          q: "How is the length of service counted?",
          a: "Both the joining date and the last working day are counted. 1 April 2024 to 31 March 2026 is 2 years.",
        },
      ],
    },
    {
      title: "अनुभव प्रमाण पत्र फ़ॉर्मेट: मुफ़्त जनरेटर (PDF)",
      description:
        "सेवा की तारीखों, कुल सेवा अवधि और अंतिम पद के साथ कार्य अनुभव प्रमाण पत्र बनाएँ। अवधि अपने आप निकलती है। हिंदी या अंग्रेज़ी में मुफ़्त PDF।",
      h1: "अनुभव प्रमाण पत्र",
      lead: "सेवा की तारीखों और कुल सेवा अवधि के साथ अनुभव प्रमाण पत्र बनाएँ।",
      howTo: [
        "कंपनी और कर्मचारी की जानकारी भरें।",
        "जॉइनिंग तारीख और आखिरी कार्य दिवस लिखें। सेवा अवधि अपने आप निकल जाएगी।",
        "प्रीव्यू देखें और PDF डाउनलोड करें।",
      ],
      glance: { input: "कंपनी, कर्मचारी, सेवा की तारीखें", output: "PDF अनुभव प्रमाण पत्र" },
      faq: [
        {
          q: "अनुभव प्रमाण पत्र में क्या होना चाहिए?",
          a: "कर्मचारी का नाम, सेवा की तारीखें, अंतिम पद और कंपनी के हस्ताक्षर। काम और आचरण की टिप्पणी आम है पर वैकल्पिक है।",
        },
        {
          q: "सेवा अवधि कैसे गिनी जाती है?",
          a: "जॉइनिंग तारीख और आखिरी कार्य दिवस, दोनों गिने जाते हैं। 1 अप्रैल 2024 से 31 मार्च 2026 तक 2 साल होते हैं।",
        },
      ],
    },
    { download: "Download experience letter (PDF)" },
    { download: "अनुभव प्रमाण पत्र डाउनलोड करें (PDF)" },
  ),
  "relieving-letter": letter(
    {
      title: "Relieving Letter Format: Free Generator for Employers (PDF)",
      description:
        "Make a relieving letter that confirms the resignation, last working day and last designation, with an optional dues line. Free PDF in English or Hindi.",
      h1: "Relieving Letter",
      lead: "Confirm an employee's exit with the resignation date and last working day.",
      howTo: [
        "Enter the company and employee details.",
        "Enter the joining date, last working day and resignation date.",
        "Check the preview and download the PDF.",
      ],
      glance: { input: "Company, employee, exit dates", output: "PDF relieving letter" },
      limitations: [
        "Keep the dues line on only after the handover and full and final settlement are complete.",
      ],
      faq: [
        {
          q: "What is the difference between a relieving letter and an experience letter?",
          a: "A relieving letter confirms the employee has left and been released from duties. An experience letter certifies the period and role, usually for future employers.",
        },
        {
          q: "When should a relieving letter be issued?",
          a: "Usually on or soon after the last working day, once the handover is done.",
        },
      ],
    },
    {
      title: "कार्यमुक्ति पत्र (रिलीविंग लेटर) फ़ॉर्मेट: मुफ़्त जनरेटर (PDF)",
      description:
        "इस्तीफ़े, आखिरी कार्य दिवस और अंतिम पद की पुष्टि करने वाला कार्यमुक्ति पत्र बनाएँ, बकाया की वैकल्पिक लाइन के साथ। हिंदी या अंग्रेज़ी में मुफ़्त PDF।",
      h1: "कार्यमुक्ति पत्र",
      lead: "इस्तीफ़े की तारीख और आखिरी कार्य दिवस के साथ कर्मचारी के जाने की पुष्टि करें।",
      howTo: [
        "कंपनी और कर्मचारी की जानकारी भरें।",
        "जॉइनिंग तारीख, आखिरी कार्य दिवस और इस्तीफ़े की तारीख लिखें।",
        "प्रीव्यू देखें और PDF डाउनलोड करें।",
      ],
      glance: { input: "कंपनी, कर्मचारी, जाने की तारीखें", output: "PDF कार्यमुक्ति पत्र" },
      limitations: [
        "बकाया वाली लाइन तभी रखें जब हस्तांतरण और फ़ुल एंड फ़ाइनल सेटलमेंट पूरा हो चुका हो।",
      ],
      faq: [
        {
          q: "कार्यमुक्ति पत्र और अनुभव प्रमाण पत्र में क्या अंतर है?",
          a: "कार्यमुक्ति पत्र पुष्टि करता है कि कर्मचारी ज़िम्मेदारियों से मुक्त हो चुका है। अनुभव प्रमाण पत्र अवधि और पद प्रमाणित करता है, आम तौर पर अगली नौकरी के लिए।",
        },
        {
          q: "कार्यमुक्ति पत्र कब देना चाहिए?",
          a: "आम तौर पर आखिरी कार्य दिवस पर या उसके तुरंत बाद, जब काम का हस्तांतरण हो जाए।",
        },
      ],
    },
    { download: "Download relieving letter (PDF)" },
    { download: "कार्यमुक्ति पत्र डाउनलोड करें (PDF)" },
  ),
  "salary-certificate": letter(
    {
      title: "Salary Certificate Format: Free Generator for Loans (PDF)",
      description:
        "Make a salary certificate with earnings, deductions and net pay in words, for bank loans, visas and rentals. Free PDF in English or Hindi, no login.",
      h1: "Salary Certificate",
      lead: "Certify an employee's current salary with earnings, deductions and net pay.",
      howTo: [
        "Enter the company and employee details and the purpose.",
        "Add the monthly earnings and deductions.",
        "Check the preview and download the PDF.",
      ],
      glance: { input: "Company, employee, salary, purpose", output: "PDF salary certificate" },
      limitations: ["Banks and embassies may ask for their own format or a company stamp."],
      faq: [
        {
          q: "What is the difference between a salary slip and a salary certificate?",
          a: "A salary slip shows the pay for one month. A salary certificate is a signed statement of the employee's current salary, usually for a bank or an embassy.",
        },
        {
          q: "Who signs a salary certificate?",
          a: "Usually someone authorised by the company, such as HR, accounts or a director.",
        },
      ],
    },
    {
      title: "वेतन प्रमाण पत्र फ़ॉर्मेट: लोन के लिए मुफ़्त जनरेटर (PDF)",
      description:
        "बैंक लोन, वीज़ा और किराये के लिए कमाई, कटौती और शब्दों में शुद्ध वेतन वाला वेतन प्रमाण पत्र बनाएँ। हिंदी या अंग्रेज़ी में मुफ़्त PDF, बिना लॉगिन।",
      h1: "वेतन प्रमाण पत्र",
      lead: "कमाई, कटौती और शुद्ध वेतन के साथ कर्मचारी का मौजूदा वेतन प्रमाणित करें।",
      howTo: [
        "कंपनी, कर्मचारी और उद्देश्य की जानकारी भरें।",
        "मासिक कमाई और कटौती जोड़ें।",
        "प्रीव्यू देखें और PDF डाउनलोड करें।",
      ],
      glance: { input: "कंपनी, कर्मचारी, वेतन, उद्देश्य", output: "PDF वेतन प्रमाण पत्र" },
      limitations: ["बैंक और दूतावास अपना फ़ॉर्मेट या कंपनी की मोहर माँग सकते हैं।"],
      faq: [
        {
          q: "सैलरी स्लिप और वेतन प्रमाण पत्र में क्या अंतर है?",
          a: "सैलरी स्लिप एक महीने का वेतन दिखाती है। वेतन प्रमाण पत्र कर्मचारी के मौजूदा वेतन का हस्ताक्षरित विवरण है, आम तौर पर बैंक या दूतावास के लिए।",
        },
        {
          q: "वेतन प्रमाण पत्र पर कौन हस्ताक्षर करता है?",
          a: "आम तौर पर कंपनी का अधिकृत व्यक्ति, जैसे HR, अकाउंट्स या डायरेक्टर।",
        },
      ],
    },
    { download: "Download salary certificate (PDF)" },
    { download: "वेतन प्रमाण पत्र डाउनलोड करें (PDF)" },
  ),
};
