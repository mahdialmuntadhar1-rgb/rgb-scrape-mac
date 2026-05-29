import { Governorate, BusinessCategory } from "../../src/types";

// Base coordinates for each Iraqi governorate
export const GOVERNORATE_COORDS: Record<Governorate, { lat: number; lng: number; city: string }> = {
  [Governorate.BAGHDAD]: { lat: 33.3128, lng: 44.3615, city: "Baghdad" },
  [Governorate.BASRA]: { lat: 30.5081, lng: 47.7835, city: "Basra" },
  [Governorate.NINEVEH]: { lat: 36.3513, lng: 43.1593, city: "Mosul" },
  [Governorate.ERBIL]: { lat: 36.1901, lng: 44.0093, city: "Erbil" },
  [Governorate.SULAYMANIYAH]: { lat: 35.5617, lng: 45.4351, city: "Sulaymaniyah" },
  [Governorate.DUHOK]: { lat: 36.8679, lng: 42.9984, city: "Duhok" },
  [Governorate.KIRKUK]: { lat: 35.4687, lng: 44.3922, city: "Kirkuk" },
  [Governorate.NAJAF]: { lat: 31.9961, lng: 44.3211, city: "Najaf" },
  [Governorate.KARBALA]: { lat: 32.6160, lng: 44.0249, city: "Karbala" },
  [Governorate.BABIL]: { lat: 32.4815, lng: 44.4172, city: "Hillah" },
  [Governorate.DIYALA]: { lat: 33.7435, lng: 44.6468, city: "Baqubah" },
  [Governorate.ANBAR]: { lat: 33.4244, lng: 43.3023, city: "Ramadi" },
  [Governorate.WASIT]: { lat: 32.5021, lng: 45.8172, city: "Kut" },
  [Governorate.MAYSAN]: { lat: 31.8398, lng: 47.1451, city: "Amarah" },
  [Governorate.DHI_QAR]: { lat: 31.0471, lng: 46.2571, city: "Nasiriyah" },
  [Governorate.MUTHANNA]: { lat: 31.3135, lng: 45.2891, city: "Samawah" },
  [Governorate.SALAH_AL_DIN]: { lat: 34.6000, lng: 43.6817, city: "Tikrit" },
  [Governorate.QADISIYYAH]: { lat: 31.9904, lng: 44.9255, city: "Diwaniyah" },
  [Governorate.HALABJA]: { lat: 35.1778, lng: 45.9861, city: "Halabja" }
};

// Culturally accurate business name structures based on categories
const NAMES_BY_CATEGORY: Record<string, { ar: string[]; en: string[] }> = {
  [BusinessCategory.RESTAURANTS]: {
    ar: ["مطعم السندباد", "مطعم حدائق بغداد", "مطعم زرزور", "مطعم صمد", "مطعم بعلبك", "مطعم الشاطئ", "مطعم قصر النخيل", "مطعم كباب اربيل"],
    en: ["Sinbad Restaurant", "Baghdad Gardens Restaurant", "Zarzour Grill", "Samad Iraqi Restaurant", "Baalbek Bistro", "The Beach Restaurant", "Palm Palace Restaurant", "Erbil Kebab House"]
  },
  [BusinessCategory.CAFES]: {
    ar: ["مقهى الشابندر", "كافيه رضا علوان", "مقهى البيروتي", "كافيه ليالي بغداد", "مقهى الروضة", "كافيه كلاودز", "ركن القهوة"],
    en: ["Shahbandar Cafe", "Rida Alwan Coffee", "Al-Beiruti Cafe", "Baghdad Nights Cafe", "Al-Rawda Traditional Cafe", "Clouds Coffee Lounge", "The Coffee Nook"]
  },
  [BusinessCategory.HOTELS]: {
    ar: ["فندق عشتار شيراتون", "فندق فلسطين الدولي", "فندق بابل روتانا", "فندق منصور ميليا", "فندق روتانا اربيل", "فندق قصر البصرة"],
    en: ["Ishtar Sheraton Hotel", "Palestine International Hotel", "Babylon Rotana", "Mansour Melia Hotel", "Erbil Rotana Hotel", "Basra Palace Hotel"]
  },
  [BusinessCategory.HOSPITALS]: {
    ar: ["مستشفى اليرموك التعليمي", "مستشفى ابن النفيس", "مستشفى الكندي", "مستشفى القمة التخصصي", "مستشفى العلوية للولادة"],
    en: ["Yarmouk Teaching Hospital", "Ibn Al-Nafees Hospital", "Al-Kindi Hospital", "Peak Specialty Hospital", "Al-Alwiyah Maternity Hospital"]
  },
  [BusinessCategory.SUPERMARKETS]: {
    ar: ["سوبرماركت العائلة", "اسواق الرافدين", "هايبرماركت النخيل", "اسواق الهلال", "العلوة سنتر"],
    en: ["Family Supermarket", "Al-Rafidain Markets", "Palm Hypermarket", "Crescent Food Store", "Al-Alwa Center"]
  },
  [BusinessCategory.BANKS]: {
    ar: ["مصرف الرافدين", "مصرف الرشيد", "المصرف العراقي للتجارة TBI", "مصرف بغداد الدولي", "مصرف اشور"],
    en: ["Rafidain Bank", "Rasheed Bank", "Trade Bank of Iraq (TBI)", "Bank of Baghdad", "Ashur International Bank"]
  },
  [BusinessCategory.SCHOOLS]: {
    ar: ["مدرسة دجلة النموذجية", "ثانوية المتميزين", "المدرسة العراقية الدولية", "ثانوية العقيدة للبنات"],
    en: ["Tigris Model School", "Distinguished High School", "Iraq International School", "Al-Aqeeda Girls School"]
  }
};

// Default structures for unmapped categories
const DEFAULT_NAMES = {
  ar: ["معرض الرافدين", "شركة بابل التجارية", "مجمع النخيل", "مكتب دجلة", "اسواق الهلال"],
  en: ["Al-Rafidain Showroom", "Babylon Trading Company", "Palm Plaza Complex", "Tigris Office", "Crescent Markets"]
};

/**
 * Helper to generate random phone numbers in regular ways or slightly dirty ways to test normalization.
 */
export function generateRandomPhone(): string {
  const networks = ["770", "771", "772", "780", "781", "782", "750", "751"];
  const net = networks[Math.floor(Math.random() * networks.length)];
  const digits = Array.from({ length: 7 }, () => Math.floor(Math.random() * 10)).join("");
  
  const coin = Math.random();
  if (coin < 0.25) {
    // Dirty format: spaces, leading zero (e.g. 0770 123 4567)
    return `0${net} ${digits.substring(0, 3)} ${digits.substring(3)}`;
  } else if (coin < 0.5) {
    // International prefix without plus (e.g. 9647801234567)
    return `964${net}${digits}`;
  } else if (coin < 0.7) {
    // Bracketed / hyphens (e.g. +964 (750)-123-456)
    return `+964 (${net})-${digits.substring(0, 3)}-${digits.substring(3)}`;
  } else {
    // Standard local standard (07802341235)
    return `0${net}${digits}`;
  }
}

/**
 * Simulates scraping items to produce a full list
 */
export function getSimulatedBusinessRaw(
  governorate: Governorate,
  category: BusinessCategory,
  index: number,
  duplicateSeed: boolean = false
): {
  name: string;
  phone: string;
  website?: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  description: string;
  facebook?: string;
  instagram?: string;
  rating?: number;
  review_count?: number;
  images: string[];
} {
  const coordInfo = GOVERNORATE_COORDS[governorate];
  
  // Choose templates
  const templates = NAMES_BY_CATEGORY[category] || DEFAULT_NAMES;
  const arName = templates.ar[index % templates.ar.length] + ` - فرع ${index + 1}`;
  const enName = templates.en[index % templates.en.length] + ` Branch ${index + 1}`;
  
  // Alternate Arabic/English business names
  const business_name = Math.random() > 0.4 ? arName : enName;
  
  // Slight offsets for maps plotting
  const offsetLat = (Math.random() - 0.5) * 0.05;
  const offsetLng = (Math.random() - 0.5) * 0.05;
  const lat = coordInfo.lat + offsetLat;
  const lng = coordInfo.lng + offsetLng;
  
  // Specific street landmarks in Iraq
  const streets = ["شارع الكرادة داخل", "شارع الربيعي", "شارع المنصور الرئيسي", "شارع فلسطين", "شارع السعدون", "محلة 102", "قرب ساحة التحرير", "شارع المستنصرية", "طريق المطار"];
  const street = streets[Math.floor(Math.random() * streets.length)];
  const address = `${coordInfo.city}, ${street}, العراق`;

  // Standardize description
  const description = `افضل ${category} يقدم خدمات مميزة ومصنف بجودة عالية في محافظة ${governorate}، العراق. تتوفر لدينا خدمة توصيل وخدمة عملاء على مدار الساعة.`;

  // Slug names
  const cleanId = business_name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const website = Math.random() > 0.3 ? `https://www.${cleanId || "iraqibusiness"}.iq` : undefined;
  
  // Pre-seed duplicates purposefully
  // If duplicateSeed is true, we output a static phone number and highly overlapping coordinates to test duplicates!
  const phone = duplicateSeed ? "07709999999" : generateRandomPhone();
  const finalLat = duplicateSeed ? coordInfo.lat + 0.001 : lat;
  const finalLng = duplicateSeed ? coordInfo.lng + 0.001 : lng;
  const finalName = duplicateSeed ? templates.ar[0] : business_name;

  return {
    name: finalName,
    phone,
    website,
    address,
    city: coordInfo.city,
    latitude: finalLat,
    longitude: finalLng,
    description,
    facebook: Math.random() > 0.4 ? `https://facebook.com/${cleanId || "iraqibusiness"}` : undefined,
    instagram: Math.random() > 0.5 ? `https://instagram.com/${cleanId || "iraqibusiness"}` : undefined,
    rating: Math.round((3.5 + Math.random() * 1.5) * 10) / 10,
    review_count: Math.floor(Math.random() * 100) + 5,
    images: [
      `https://picsum.photos/seed/${cleanId || "iraq"}/800/600`,
      `https://picsum.photos/seed/${cleanId}2/800/600`
    ]
  };
}
