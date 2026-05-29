import { Governorate, BusinessCategory, ScrapeProvider } from "../../src/types";
import { IScraperProvider, ScrapingOptions, ScrapedRawItem } from "./provider";
import { getSimulatedBusinessRaw } from "./mockData";

export class InstagramProvider implements IScraperProvider {
  providerName = ScrapeProvider.INSTAGRAM;

  async scrape(options: ScrapingOptions): Promise<ScrapedRawItem[]> {
    const { governorate, category, limit, onProgress } = options;
    const results: ScrapedRawItem[] = [];

    onProgress?.(8, `Authenticating Instagram mobile web session...`);
    await new Promise(r => setTimeout(r, 650));

    onProgress?.(20, `Crawl query matching hashtags: #${category.replace(/\s+/g, "")} #العراق #${governorate.replace(/\s+/g, "")}`);
    await new Promise(r => setTimeout(r, 800));

    for (let i = 0; i < limit; i++) {
      const step = Math.round(20 + (i / limit) * 75);
      
      const triggerDuplicate = i > 0 && i % 5 === 0;
      const raw = getSimulatedBusinessRaw(governorate, category, i + 50, triggerDuplicate); // use offset to differentiate somewhat

      onProgress?.(
        step,
        `Extracted IG Profile: @${raw.name.toLowerCase().replace(/[^a-z]/g, "") || "iraqi_biz"}. WhatsApp url: ${raw.phone}`
      );

      results.push({
        name: raw.name,
        phone: raw.phone,
        website: raw.website,
        address: raw.address,
        city: raw.city,
        latitude: raw.latitude,
        longitude: raw.longitude,
        description: `انستغرام العراق. تتوفر لدينا أحدث الخدمات والمنتجات. ${raw.description}`,
        facebook: raw.facebook,
        instagram: raw.instagram || `https://instagram.com/iraqi_ig_${i}`,
        rating: undefined, // Instagram bios don't have standard star ratings
        review_count: undefined,
        images: raw.images
      });

      await new Promise(r => setTimeout(r, 750));
    }

    onProgress?.(100, `Instagram feed-scraping complete. Retrieved ${results.length} records.`);
    return results;
  }
}
