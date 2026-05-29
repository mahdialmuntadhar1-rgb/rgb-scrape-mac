import { normalizeArabicText } from "./normalization";

/**
 * Calculates distance (in meters) between two GPS points using the Haversine Formula.
 */
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

/**
 * Token overlap ratio for matching Arabic/Kurdish/English names.
 * Calculates intersection of keywords relative to total unique keywords.
 */
export function getNameSimilarity(name1: string, name2: string): number {
  const n1 = normalizeArabicText(name1);
  const n2 = normalizeArabicText(name2);

  const tokens1 = new Set(n1.split(/\s+/).filter(t => t.length > 2));
  const tokens2 = new Set(n2.split(/\s+/).filter(t => t.length > 2));

  if (tokens1.size === 0 || tokens2.size === 0) return 0;

  let common = 0;
  for (const token of tokens1) {
    if (tokens2.has(token)) {
      common++;
    }
  }

  const unionSize = new Set([...tokens1, ...tokens2]).size;
  return common / unionSize; // Ratio between 0 and 1
}

export interface DuplicateReport {
  isDuplicate: boolean;
  confidence: number; // 0 - 100
  reasons: string[];
  type: "EXACT" | "NEAR" | "NONE";
}

/**
 * Flags duplicate listings between a new candidate business and existing listings in the database
 */
export function checkDuplicate(
  candidate: {
    business_name: string;
    phone: string;
    website?: string;
    latitude: number;
    longitude: number;
    social_links?: { facebook?: string; instagram?: string };
  },
  existing: {
    id: string;
    business_name: string;
    phone: string;
    website?: string;
    latitude: number;
    longitude: number;
    social_links?: { facebook?: string; instagram?: string };
  }
): DuplicateReport {
  const reasons: string[] = [];
  let confidencePointSum = 0;

  // 1. Phone matching (Critical)
  const isPhoneMatch =
    candidate.phone &&
    existing.phone &&
    candidate.phone.replace(/[^\d]/g, "") === existing.phone.replace(/[^\d]/g, "");

  if (isPhoneMatch) {
    confidencePointSum += 95;
    reasons.push("Exact phone number match on: " + candidate.phone);
  }

  // 2. Name Similarity
  const nameSim = getNameSimilarity(candidate.business_name, existing.business_name);
  if (nameSim >= 0.8) {
    confidencePointSum += 40;
    reasons.push(`Highly similar names (${Math.round(nameSim * 100)}% match)`);
  } else if (nameSim >= 0.5) {
    confidencePointSum += 15;
    reasons.push(`Moderate name overlap (${Math.round(nameSim * 100)}% match)`);
  }

  // 3. Proximity Check
  const distance = calculateDistance(
    candidate.latitude,
    candidate.longitude,
    existing.latitude,
    existing.longitude
  );

  // If names match somewhat and they are within 100 meters
  if (distance < 50) {
    confidencePointSum += 35;
    reasons.push(`Spatial overlap (extremely close, approx ${Math.round(distance)}m)`);
  } else if (distance < 300) {
    confidencePointSum += 15;
    reasons.push(`Geographical vicinity (approx ${Math.round(distance)}m)`);
  }

  // 4. Social media link matches
  if (candidate.social_links && existing.social_links) {
    if (
      candidate.social_links.facebook &&
      existing.social_links.facebook &&
      candidate.social_links.facebook.toLowerCase() === existing.social_links.facebook.toLowerCase()
    ) {
      confidencePointSum += 50;
      reasons.push("Matching Facebook Page reference");
    }
    if (
      candidate.social_links.instagram &&
      existing.social_links.instagram &&
      candidate.social_links.instagram.toLowerCase() === existing.social_links.instagram.toLowerCase()
    ) {
      confidencePointSum += 50;
      reasons.push("Matching Instagram Business handle");
    }
  }

  // 5. Website match
  if (
    candidate.website &&
    existing.website &&
    candidate.website.replace(/^https?:\/\/(www\.)?/i, "") === existing.website.replace(/^https?:\/\/(www\.)?/i, "")
  ) {
    confidencePointSum += 45;
    reasons.push("Identical website hostname URL");
  }

  // Clamp the confidence score between 0 and 100
  const finalConfidence = Math.min(100, confidencePointSum);

  return {
    isDuplicate: finalConfidence >= 45,
    confidence: finalConfidence,
    reasons,
    type: finalConfidence >= 90 ? "EXACT" : finalConfidence >= 45 ? "NEAR" : "NONE",
  };
}
