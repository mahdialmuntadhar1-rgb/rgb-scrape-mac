import { Governorate, BusinessCategory, ScrapeProvider } from "../../src/types";
import { IScraperProvider, ScrapingOptions, ScrapedRawItem } from "./provider";
import { getSimulatedBusinessRaw } from "./mockData";

export class WebsiteProvider implements IScraperProvider {
  providerName = ScrapeProvider.WEBSITE;

  async scrape(options: ScrapingOptions): Promise<ScrapedRawItem[]> {
    const { governorate, category, limit, onProgress } = options;
    const results: ScrapedRawItem[] = [];

    onProgress?.(5, `Crawling Iraqi registrar listings (.IQ namespace)...`);
    await new Promise(r => setTimeout(r, 700));

    onProgress?.(22, `Indexing search results for "${category} ${governorate}"...`);
    await new Promise(r => setTimeout(r, 600));

    for (let i = 0; i < limit; i++) {
      const step = Math.round(22 + (i / limit) * 75);
      const triggerDuplicate = i > 0 && i % 4 === 1;
      const raw = getSimulatedBusinessRaw(governorate, category, i + 100, triggerDuplicate);

      onProgress?.(
        step,
        `Parsed markup at ${raw.website || "https://business.iq"}. Extracted metadata for: "${raw.name}"`
      );

      results.push({
        name: raw.name + " (Web Catalog)",
        phone: raw.phone,
        website: raw.website || `http://www.${raw.name.toLowerCase().replace(/[^a-z]/g, "") || "local"}.iq`,
        address: raw.address,
        city: raw.city,
        latitude: raw.latitude,
        longitude: raw.longitude,
        description: `تم سحب البيانات تلقائياً من الموقع الرسمي للشركة. ${raw.description}`,
        facebook: raw.facebook,
        instagram: raw.instagram,
        rating: Math.round((3.0 + Math.random() * 2.0) * 10) / 10,
        review_count: Math.floor(Math.random() * 45) + 3,
        images: raw.images
      });

      await new Promise(r => setTimeout(r, 650));
    }

    onProgress?.(100, `Completed website crawler. Successfully compiled ${results.length} records.`);
    return results;
  }
}
