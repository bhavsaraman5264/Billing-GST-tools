/**
 * Indicative GST rates for common goods and services, before and after GST 2.0
 * (56th GST Council; effective 22 September 2025). This is a curated starter list, not the
 * full tariff. Rates depend on exact description, conditions and notifications, so the UI
 * always tells people to confirm with the CBIC rate notifications.
 *
 * Rates are in basis points. `oldBp` is the rate before 22 Sep 2025 (excluding cess).
 */
export interface HsnItem {
  code: string;
  en: string;
  hi: string;
  oldBp: number;
  newBp: number;
  /** Short note shown under the item, e.g. a condition. */
  note?: { en: string; hi: string };
}

export const HSN_ITEMS: readonly HsnItem[] = [
  // Food and daily needs
  { code: "0401", en: "UHT milk", hi: "UHT दूध", oldBp: 500, newBp: 0 },
  { code: "0405", en: "Butter, ghee, dairy spreads", hi: "मक्खन, घी", oldBp: 1200, newBp: 500 },
  {
    code: "0406",
    en: "Cheese, paneer (pre-packaged)",
    hi: "चीज़, पनीर (पैक्ड)",
    oldBp: 1200,
    newBp: 500,
    note: { en: "Pre-packaged, labelled paneer is now 0%.", hi: "पैक्ड, लेबल वाला पनीर अब 0% है।" },
  },
  { code: "1006", en: "Rice (loose, unbranded)", hi: "चावल (खुला)", oldBp: 0, newBp: 0 },
  { code: "1902", en: "Pasta, noodles", hi: "पास्ता, नूडल्स", oldBp: 1200, newBp: 500 },
  {
    code: "1905",
    en: "Biscuits, pastries, cakes",
    hi: "बिस्किट, पेस्ट्री, केक",
    oldBp: 1800,
    newBp: 500,
  },
  {
    code: "1905",
    en: "Roti, chapati, khakhra, pizza bread",
    hi: "रोटी, चपाती, खाखरा, पिज़्ज़ा ब्रेड",
    oldBp: 500,
    newBp: 0,
  },
  { code: "1806", en: "Chocolates, cocoa products", hi: "चॉकलेट", oldBp: 1800, newBp: 500 },
  {
    code: "2106",
    en: "Namkeen, bhujia, mixtures (packaged)",
    hi: "नमकीन, भुजिया (पैक्ड)",
    oldBp: 1200,
    newBp: 500,
  },
  {
    code: "2201",
    en: "Packaged drinking water (20 L)",
    hi: "पैक्ड पीने का पानी (20 ली.)",
    oldBp: 1200,
    newBp: 500,
  },
  {
    code: "2202",
    en: "Aerated / sugary soft drinks",
    hi: "कोल्ड ड्रिंक (एरेटेड)",
    oldBp: 2800,
    newBp: 4000,
    note: { en: "Earlier 28% plus compensation cess.", hi: "पहले 28% + सेस।" },
  },
  {
    code: "2106",
    en: "Pan masala",
    hi: "पान मसाला",
    oldBp: 2800,
    newBp: 4000,
    note: { en: "Earlier 28% plus cess.", hi: "पहले 28% + सेस।" },
  },
  // Personal care
  { code: "3305", en: "Hair oil, shampoo", hi: "बालों का तेल, शैम्पू", oldBp: 1800, newBp: 500 },
  {
    code: "3306",
    en: "Toothpaste, tooth powder",
    hi: "टूथपेस्ट, दंत मंजन",
    oldBp: 1800,
    newBp: 500,
  },
  { code: "3401", en: "Toilet soap (bars)", hi: "नहाने का साबुन", oldBp: 1800, newBp: 500 },
  { code: "9603", en: "Toothbrush", hi: "टूथब्रश", oldBp: 1800, newBp: 500 },
  // Health
  {
    code: "3004",
    en: "Medicines (most)",
    hi: "दवाइयाँ (ज़्यादातर)",
    oldBp: 1200,
    newBp: 500,
    note: { en: "Some life-saving drugs are now 0%.", hi: "कुछ जीवन-रक्षक दवाइयाँ अब 0% हैं।" },
  },
  { code: "9025", en: "Clinical thermometer", hi: "थर्मामीटर", oldBp: 1800, newBp: 500 },
  {
    code: "9027",
    en: "Glucometer and test strips",
    hi: "ग्लूकोमीटर और टेस्ट स्ट्रिप",
    oldBp: 1200,
    newBp: 500,
  },
  { code: "9004", en: "Spectacles, corrective glasses", hi: "चश्मा", oldBp: 1200, newBp: 500 },
  // Education
  { code: "4820", en: "Exercise books, notebooks", hi: "कॉपी, नोटबुक", oldBp: 1200, newBp: 0 },
  { code: "9609", en: "Pencils, crayons", hi: "पेंसिल, क्रेयॉन", oldBp: 1200, newBp: 0 },
  { code: "4016", en: "Erasers", hi: "रबर (इरेज़र)", oldBp: 500, newBp: 0 },
  { code: "4905", en: "Maps, charts, globes", hi: "नक्शे, चार्ट, ग्लोब", oldBp: 1200, newBp: 0 },
  // Home and electronics
  { code: "8415", en: "Air conditioners", hi: "एयर कंडीशनर", oldBp: 2800, newBp: 1800 },
  {
    code: "8528",
    en: "Televisions, monitors, projectors",
    hi: "टीवी, मॉनिटर, प्रोजेक्टर",
    oldBp: 2800,
    newBp: 1800,
  },
  { code: "8422", en: "Dishwashers", hi: "डिशवॉशर", oldBp: 2800, newBp: 1800 },
  { code: "8452", en: "Sewing machines", hi: "सिलाई मशीन", oldBp: 1200, newBp: 500 },
  { code: "8517", en: "Mobile phones", hi: "मोबाइल फ़ोन", oldBp: 1800, newBp: 1800 },
  { code: "8471", en: "Laptops, computers", hi: "लैपटॉप, कंप्यूटर", oldBp: 1800, newBp: 1800 },
  // Clothing and footwear
  {
    code: "61–62",
    en: "Readymade garments up to ₹2,500 per piece",
    hi: "₹2,500 तक के रेडीमेड कपड़े",
    oldBp: 1200,
    newBp: 500,
    note: {
      en: "Up to ₹1,000 was already 5%. Above ₹2,500 is 18%.",
      hi: "₹1,000 तक पहले भी 5% था। ₹2,500 से ऊपर 18%।",
    },
  },
  {
    code: "6401–6405",
    en: "Footwear up to ₹2,500 per pair",
    hi: "₹2,500 तक के जूते-चप्पल",
    oldBp: 1200,
    newBp: 500,
    note: { en: "Up to ₹1,000 was already 5%.", hi: "₹1,000 तक पहले भी 5% था।" },
  },
  // Vehicles and machinery
  {
    code: "8703",
    en: "Small cars (petrol ≤1200cc / diesel ≤1500cc, ≤4 m)",
    hi: "छोटी कारें (≤4 मी.)",
    oldBp: 2800,
    newBp: 1800,
    note: { en: "Earlier 28% plus cess.", hi: "पहले 28% + सेस।" },
  },
  {
    code: "8703",
    en: "Large / luxury cars",
    hi: "बड़ी / लग्ज़री कारें",
    oldBp: 2800,
    newBp: 4000,
    note: { en: "Earlier 28% plus cess.", hi: "पहले 28% + सेस।" },
  },
  {
    code: "8711",
    en: "Motorcycles up to 350cc",
    hi: "350cc तक की मोटरसाइकिल",
    oldBp: 2800,
    newBp: 1800,
  },
  {
    code: "8711",
    en: "Motorcycles above 350cc",
    hi: "350cc से ऊपर की मोटरसाइकिल",
    oldBp: 2800,
    newBp: 4000,
  },
  { code: "8712", en: "Bicycles", hi: "साइकिल", oldBp: 1200, newBp: 500 },
  { code: "8701", en: "Tractors", hi: "ट्रैक्टर", oldBp: 1200, newBp: 500 },
  {
    code: "8432",
    en: "Farm machinery (soil, harvesting)",
    hi: "खेती की मशीनें",
    oldBp: 1200,
    newBp: 500,
  },
  // Construction and energy
  { code: "2523", en: "Cement", hi: "सीमेंट", oldBp: 2800, newBp: 1800 },
  {
    code: "2515",
    en: "Marble and granite blocks",
    hi: "मार्बल और ग्रेनाइट ब्लॉक",
    oldBp: 1200,
    newBp: 500,
  },
  {
    code: "8541",
    en: "Solar cells and modules",
    hi: "सोलर सेल और मॉड्यूल",
    oldBp: 1200,
    newBp: 500,
  },
  { code: "2701", en: "Coal", hi: "कोयला", oldBp: 500, newBp: 1800 },
  // Precious metals
  { code: "7108", en: "Gold", hi: "सोना", oldBp: 300, newBp: 300 },
  { code: "7106", en: "Silver", hi: "चाँदी", oldBp: 300, newBp: 300 },
  { code: "7102", en: "Rough diamonds", hi: "कच्चे हीरे", oldBp: 25, newBp: 25 },
  // Services (SAC)
  {
    code: "9971",
    en: "Individual life and health insurance",
    hi: "व्यक्तिगत जीवन और स्वास्थ्य बीमा",
    oldBp: 1800,
    newBp: 0,
  },
  {
    code: "9963",
    en: "Hotel rooms up to ₹7,500 a night",
    hi: "₹7,500 तक के होटल कमरे",
    oldBp: 1200,
    newBp: 500,
    note: { en: "5% without input tax credit.", hi: "5% बिना इनपुट टैक्स क्रेडिट।" },
  },
  { code: "9963", en: "Restaurant service", hi: "रेस्टोरेंट सेवा", oldBp: 500, newBp: 500 },
  {
    code: "9997",
    en: "Gym, salon, barber, yoga",
    hi: "जिम, सैलून, नाई, योग",
    oldBp: 1800,
    newBp: 500,
    note: { en: "5% without input tax credit.", hi: "5% बिना इनपुट टैक्स क्रेडिट।" },
  },
  {
    code: "9996",
    en: "Online gaming, betting, casinos",
    hi: "ऑनलाइन गेमिंग, सट्टा, कैसीनो",
    oldBp: 2800,
    newBp: 4000,
  },
  {
    code: "9983",
    en: "Professional and IT services",
    hi: "प्रोफ़ेशनल और IT सेवाएँ",
    oldBp: 1800,
    newBp: 1800,
  },
  {
    code: "9965",
    en: "Goods transport (GTA), forward charge with ITC",
    hi: "माल ढुलाई (GTA), ITC के साथ",
    oldBp: 1200,
    newBp: 1800,
    note: { en: "GTA can also pay 5% without ITC.", hi: "GTA बिना ITC के 5% भी चुन सकता है।" },
  },
];

/** Case-insensitive search by HSN code prefix or words in either language. */
export function searchHsn(query: string, items: readonly HsnItem[] = HSN_ITEMS): HsnItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...items];
  const words = q.split(/\s+/);
  return items.filter((it) => {
    const hay = `${it.code} ${it.en} ${it.hi}`.toLowerCase();
    return /^\d/.test(q)
      ? it.code.replace(/–.*/, "").startsWith(q.slice(0, 4)) || hay.includes(q)
      : words.every((w) => hay.includes(w));
  });
}
