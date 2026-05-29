export enum Governorate {
  BAGHDAD = "Baghdad",
  BASRA = "Basra",
  NINEVEH = "Nineveh",
  ERBIL = "Erbil",
  SULAYMANIYAH = "Sulaymaniyah",
  DUHOK = "Duhok",
  KIRKUK = "Kirkuk",
  NAJAF = "Najaf",
  KARBALA = "Karbala",
  BABIL = "Babil",
  DIYALA = "Diyala",
  ANBAR = "Anbar",
  WASIT = "Wasit",
  MAYSAN = "Maysan",
  DHI_QAR = "Dhi Qar",
  MUTHANNA = "Muthanna",
  SALAH_AL_DIN = "Salah al-Din",
  QADISIYYAH = "Qadisiyyah",
  HALABJA = "Halabja"
}

export enum BusinessCategory {
  RESTAURANTS = "Restaurants",
  CAFES = "Cafes",
  HOTELS = "Hotels",
  HOSPITALS = "Hospitals",
  CLINICS = "Clinics",
  PHARMACIES = "Pharmacies",
  GYMS = "Gyms",
  SCHOOLS = "Schools",
  UNIVERSITIES = "Universities",
  CLOTHING_STORES = "Clothing Stores",
  ELECTRONICS = "Electronics",
  SUPERMARKETS = "Supermarkets",
  CAR_SERVICES = "Car Services",
  BEAUTY_SALONS = "Beauty Salons",
  REAL_ESTATE = "Real Estate",
  TOURISM = "Tourism",
  BAKERIES = "Bakeries",
  FAST_FOOD = "Fast Food",
  GOVERNMENT_SERVICES = "Government Services",
  BANKS = "Banks",
  MOBILE_SHOPS = "Mobile Shops",
  FURNITURE = "Furniture",
  CONSTRUCTION = "Construction",
  PHOTOGRAPHY = "Photography",
  DELIVERY_SERVICES = "Delivery Services"
}

export enum ScrapeProvider {
  GOOGLE_MAPS = "googleMaps",
  FACEBOOK = "facebook",
  INSTAGRAM = "instagram",
  WEBSITE = "website",
  LOCAL_DIRECTORY = "localDirectory"
}

export enum JobStatus {
  PENDING = "PENDING",
  RUNNING = "RUNNING",
  PAUSED = "PAUSED",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
  CANCELLED = "CANCELLED"
}

export interface ScrapeJob {
  id: string;
  governorate: Governorate;
  category: BusinessCategory;
  source: ScrapeProvider;
  status: JobStatus;
  progress: number;
  total_limit: number;
  duplicates_found: number;
  records_collected: number;
  error_count: number;
  logs: string[];
  created_at: string;
  updated_at: string;
}

export interface BusinessImage {
  id: string;
  url: string;
  created_at: string;
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  whatsapp?: string;
  website?: string;
}

export interface Business {
  id: string;
  business_name: string;
  slug: string;
  description: string;
  phone: string;
  whatsapp?: string;
  website?: string;
  email?: string;
  governorate: Governorate;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  category: BusinessCategory;
  subcategory?: string;
  rating?: number;
  review_count?: number;
  operating_hours?: string;
  images: string[];
  social_links: SocialLinks;
  verified: boolean;
  source: ScrapeProvider;
  scraped_at: string;
  updated_at: string;
}

export interface DuplicateFlag {
  id: string;
  source_id: string; // The candidate business in moderation
  existing_id: string; // Already in DB
  confidence: number; // 0 to 100
  reason: string; // name matching, phone matching, location matching
  checked: boolean;
  resolved_status?: "merged" | "dismissed";
}

export interface ReviewItem {
  id: string;
  business_name: string;
  phone: string;
  whatsapp?: string;
  website?: string;
  email?: string;
  governorate: Governorate;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  category: BusinessCategory;
  subcategory?: string;
  description: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  duplicates: DuplicateFlag[];
  scraped_at: string;
  source: ScrapeProvider;
}
