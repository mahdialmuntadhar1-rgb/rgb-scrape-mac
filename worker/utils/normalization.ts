/**
 * Iraqi Business Platform Data Normalization utilities
 * Standardizes Arabic/Kurdish characters, cleans phone numbers to standard format,
 * and validates spatial coordinates.
 */

/**
 * Standardizes any Iraqi phone format into the official +9647XXXXXXXXX layout
 * Mobile networks in Iraq:
 * - AsiaCell: 077X / 77X
 * - Zain Iraq: 078X, 079X / 78X, 79X
 * - Korek Telecom: 075X / 75X
 */
export function normalizeIraqiPhone(phoneStr: string): string {
  if (!phoneStr) return "";
  
  // 1. Remove all spaces, dashes, parentheses and non-numeric characters except +
  let cleaned = phoneStr.replace(/[^\d+]/g, "");
  
  // 2. Replace Arabic-Indic numerals with standard Western numerals (e.g., ٠١٢٣٤٥٦٧٨٩ to 0123456789)
  const arabicNumerals = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  const standardNumerals = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  for (let i = 0; i < 10; i++) {
    cleaned = cleaned.replaceAll(arabicNumerals[i], standardNumerals[i]);
  }
  
  // 3. Normalize prefix
  if (cleaned.startsWith("+964")) {
    cleaned = cleaned.replace("+964", "");
  }
  if (cleaned.startsWith("00964")) {
    cleaned = cleaned.replace("00964", "");
  }
  if (cleaned.startsWith("964")) {
    cleaned = cleaned.replace("964", "");
  }
  
  // If we have a leading zero (e.g. 0770...), trim it
  if (cleaned.startsWith("0")) {
    cleaned = cleaned.substring(1);
  }
  
  // Ensure we have a valid Iraqi mobile number block (typically 10 digits starting with 77, 78, 79, 75)
  // Standard mobile is 77xxxxxxxx, 78xxxxxxxx, etc.
  if (cleaned.length >= 9) {
    return `+964${cleaned}`;
  }
  
  // Fallback if formatting doesn't yield a valid mobile
  return phoneStr.trim();
}

/**
 * Normalizes Arabic text for index matching
 * - Conforms Arabic Alefs (إ, أ, آ, ٱ) -> (ا)
 * - Conforms Teh Marbuta (ة) -> Heh (ه)
 * - Conforms Arabic Yeh (ي) and Kurdish Yeh (ى) -> (ي)
 * - Trims extra whitespaces
 */
export function normalizeArabicText(text: string): string {
  if (!text) return "";
  let normalized = text.trim();
  
  // Lowercase
  normalized = normalized.toLowerCase();
  
  // Normalize Alefs
  normalized = normalized.replace(/[أإآٱ]/g, "ا");
  
  // Normalize Teh Marbuta to Heh
  normalized = normalized.replace(/ة/g, "ه");
  
  // Normalize Kurdish Yeh and standard Arabic Alif Maksura/Yeh to standard Arabic Yeh
  normalized = normalized.replace(/[ىي]/g, "ي");
  
  // Remove diacritics (Tashkeel: Fatha, Damma, Kasra, Shadda, Sukun, Tanween)
  normalized = normalized.replace(/[\u064B-\u0652]/g, "");
  
  // Remove redundant whitespaces
  normalized = normalized.replace(/\s+/g, " ");
  
  return normalized;
}

/**
 * Normalizes website URLs (adds protocol standard, removes trailing slashes)
 */
export function normalizeUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  let cleaned = url.trim().toLowerCase();
  if (cleaned === "" || cleaned === "n/a" || cleaned === "null") return undefined;
  
  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = "https://" + cleaned;
  }
  
  try {
    const parsed = new URL(cleaned);
    // Remove www or trailing slashes
    let hostname = parsed.hostname;
    if (hostname.startsWith("www.")) {
      hostname = hostname.substring(4);
    }
    return `${parsed.protocol}//${hostname}${parsed.pathname === "/" ? "" : parsed.pathname}`;
  } catch {
    return cleaned;
  }
}

/**
 * Bounds checker for spatial GPS coords matching Iraq boundaries
 * Approximate Iraq range:
 * - Latitude: 29.0° N to 37.5° N
 * - Longitude: 38.5° E to 48.5° E
 */
export function validateIraqiCoordinates(lat: number, lng: number): { valid: boolean; lat: number; lng: number } {
  // Baghdad defaults as safe fallback coordinates
  const BAGHDAD_LAT = 33.3128;
  const BAGHDAD_LNG = 44.3615;
  
  if (isNaN(lat) || isNaN(lng)) {
    return { valid: false, lat: BAGHDAD_LAT, lng: BAGHDAD_LNG };
  }
  
  const isLatOk = lat >= 28.5 && lat <= 38.0;
  const isLngOk = lng >= 38.0 && lng <= 49.0;
  
  if (isLatOk && isLngOk) {
    return { valid: true, lat, lng };
  }
  
  return { valid: false, lat: BAGHDAD_LAT, lng: BAGHDAD_LNG };
}

/**
 * Create a clean slug from business name
 */
export function generateSlug(name: string): string {
  const norm = normalizeArabicText(name);
  return norm
    .replace(/[^a-zA-Z0-9\u0600-\u06FF\s]/g, "") // Keep alphanumeric + Arabic charts
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}
