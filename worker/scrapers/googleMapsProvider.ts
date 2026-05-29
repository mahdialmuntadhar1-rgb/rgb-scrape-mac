import { Governorate, BusinessCategory, ScrapeProvider } from "../../src/types";
import { IScraperProvider, ScrapingOptions, ScrapedRawItem } from "./provider";
import { getSimulatedBusinessRaw } from "./mockData";

export class GoogleMapsProvider implements IScraperProvider {
  providerName = ScrapeProvider.GOOGLE_MAPS;

  async scrape(options: ScrapingOptions): Promise<ScrapedRawItem[]> {
    const { governorate, category, limit, onProgress } = options;
    const results: ScrapedRawItem[] = [];

    onProgress?.(5, `Initializing Google Maps search query: "${category} in ${governorate}"`);
    await new Promise(r => setTimeout(r, 600));

    onProgress?.(15, `Bypassing Consent & Loading Maps Viewport around ${governorate} Centroid...`);
    await new Promise(r => setTimeout(r, 700));

    // Scrape loop
    for (let i = 0; i < limit; i++) {
      const step = Math.round(15 + (i / limit) * 80);
      
      // Inject some intentional duplicates to demo deduplication engine!
      const triggerDuplicate = i > 0 && i % 4 === 0;
      const raw = getSimulatedBusinessRaw(governorate, category, i, triggerDuplicate);
      
      onProgress?.(
        step,
        `Found business: "${raw.name}". Coordinates: [${raw.latitude.toFixed(4)}, ${raw.longitude.toFixed(4)}]. Rating: ${raw.rating}★`
      );

      results.push({
        name: raw.name,
        phone: raw.phone,
        website: raw.website,
        address: raw.address,
        city: raw.city,
        latitude: raw.latitude,
        longitude: raw.longitude,
        description: raw.description,
        facebook: raw.facebook,
        instagram: raw.instagram,
        rating: raw.rating,
        review_count: raw.review_count,
        operating_hours: JSON.stringify({
          Sunday: "9:00 AM - 10:00 PM",
          Monday: "9:00 AM - 10:00 PM",
          Tuesday: "9:00 AM - 10:00 PM",
          Wednesday: "9:00 AM - 10:00 PM",
          Thursday: "9:00 AM - 11:00 PM",
          Friday: "2:00 PM - 11:00 PM",
          Saturday: "9:00 AM - 10:00 PM"
        }),
        images: raw.images
      });

      // Brief delay to simulate rate-limiting wait loop
      await new Promise(r => setTimeout(r, 800));
    }

    onProgress?.(100, `Successfully collected ${results.length} raw records from Google Maps for ${governorate}.`);
    return results;
  }
}
