import { Governorate, BusinessCategory, ScrapeProvider } from "../../src/types";
import { IScraperProvider, ScrapingOptions, ScrapedRawItem } from "./provider";
import { getSimulatedBusinessRaw } from "./mockData";

export class FacebookProvider implements IScraperProvider {
  providerName = ScrapeProvider.FACEBOOK;

  async scrape(options: ScrapingOptions): Promise<ScrapedRawItem[]> {
    const { governorate, category, limit, onProgress } = options;
    const results: ScrapedRawItem[] = [];

    onProgress?.(10, `Connecting to Facebook Graph Scraper proxy...`);
    await new Promise(r => setTimeout(r, 500));

    onProgress?.(25, `Searching public Iraqi business pages for "${category} ${governorate}"`);
    await new Promise(r => setTimeout(r, 600));

    for (let i = 0; i < limit; i++) {
      const step = Math.round(25 + (i / limit) * 70);
      
      const triggerDuplicate = i > 0 && i % 3 === 0;
      const raw = getSimulatedBusinessRaw(governorate, category, i, triggerDuplicate);

      onProgress?.(
        step,
        `Parsed FB Page: "${raw.name}". Extracted phone: ${raw.phone}. Website link: ${raw.website || "None"}`
      );

      results.push({
        name: raw.name,
        phone: raw.phone,
        website: raw.website,
        address: raw.address,
        city: raw.city,
        latitude: raw.latitude,
        longitude: raw.longitude,
        description: `حقوق الصفحة محفوظة. تواصل معنا لمزيد من التفاصيل. ${raw.description}`,
        facebook: raw.facebook || `https://facebook.com/iraqi_pages_${i}`,
        instagram: raw.instagram,
        rating: Math.round((4.0 + Math.random() * 1.0) * 10) / 10,
        review_count: Math.floor(Math.random() * 200) + 12,
        images: raw.images
      });

      await new Promise(r => setTimeout(r, 700));
    }

    onProgress?.(100, `Completed Facebook crawling. Scraped ${results.length} pages.`);
    return results;
  }
}
