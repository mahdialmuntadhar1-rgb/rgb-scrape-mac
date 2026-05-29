import { Governorate, BusinessCategory, ScrapeProvider } from "../../src/types";

export interface ScrapedRawItem {
  name: string;
  phone: string;
  website?: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  description?: string;
  facebook?: string;
  instagram?: string;
  whatsapp?: string;
  email?: string;
  rating?: number;
  review_count?: number;
  operating_hours?: string;
  images: string[];
}

export interface ScrapingOptions {
  governorate: Governorate;
  category: BusinessCategory;
  limit: number;
  onProgress?: (progress: number, logMessage: string) => void;
}

export interface IScraperProvider {
  providerName: ScrapeProvider;
  scrape(options: ScrapingOptions): Promise<ScrapedRawItem[]>;
}
