/**
 * How many days people usually travel to a place, so plan lists open on sensible
 * plans instead of 1-day ones (owner, 2026-12-19: nearby Asia is usually 3–7 days,
 * Europe and long-haul trips are longer).
 *
 * The server's "recommended" sort (server/db.ts getProducts) shows plans in this
 * range first, then slightly longer ones, then shorter ones, then much longer ones,
 * cheapest first within each group.
 */
export interface TripDays {
  min: number;
  max: number;
}

export const DEFAULT_TRIP: TripDays = { min: 5, max: 10 };

/** Short-haul from Hong Kong: usually a long weekend to a week. */
const NEAR_ASIA = new Set([
  "JP", "KR", "CN", "HK", "TW", "MO", "SG", "MY", "TH", "VN", "PH", "ID", "KH", "LA", "MM", "BN",
]);
/** Further Asia and the Middle East: about a week. */
const MID_HAUL = new Set([
  "IN", "PK", "BD", "LK", "NP", "MV", "BT", "TL", "MN",
  "AE", "SA", "QA", "KW", "BH", "OM", "IL", "JO", "LB", "IQ", "IR", "YE", "SY",
]);

export function tripDaysForCountry(code: string): TripDays {
  const c = code.toUpperCase();
  if (NEAR_ASIA.has(c)) return { min: 3, max: 7 };
  if (MID_HAUL.has(c)) return { min: 5, max: 10 };
  // Europe, the Americas, Oceania, Africa, Central Asia: long-haul
  return { min: 7, max: 15 };
}

/** Multi-country plans for a whole region. */
export function tripDaysForRegion(region: string): TripDays {
  const r = region.toLowerCase();
  if (r === "asia" || r === "asia pacific") return { min: 5, max: 10 };
  if (r === "middle east") return { min: 5, max: 10 };
  if (r === "europe") return { min: 10, max: 20 };
  if (r === "worldwide" || r === "global") return { min: 10, max: 30 };
  return { min: 7, max: 15 };
}

/**
 * Trip length for what the visitor is looking at: chosen countries win, then a region,
 * else a general 5–10 days. Several countries together mean a longer trip.
 */
export function typicalTripDays(opts: { countries?: string[]; region?: string }): TripDays {
  const codes = (opts.countries ?? []).filter(Boolean);
  if (codes.length > 0) {
    const each = codes.map(tripDaysForCountry);
    const t = {
      min: Math.max(...each.map(d => d.min)),
      max: Math.max(...each.map(d => d.max)),
    };
    if (codes.length > 1) return { min: Math.max(t.min, 5), max: Math.max(t.max, 10) };
    return t;
  }
  if (opts.region && opts.region !== "all") return tripDaysForRegion(opts.region);
  return DEFAULT_TRIP;
}

/** Destination pages (shared/destinations.ts) by slug: the country or region they cover. */
const DESTINATION_COUNTRY: Record<string, string> = {
  japan: "JP", thailand: "TH", korea: "KR", taiwan: "TW", singapore: "SG", usa: "US",
  china: "CN", india: "IN", australia: "AU", dubai: "AE", uae: "AE", turkey: "TR",
  uk: "GB", canada: "CA",
};

/** ISO code of the country a destination page is about (undefined for region pages). */
export function destinationCountryCode(dest: { slug: string; countryCode?: string }): string | undefined {
  return dest.countryCode ?? DESTINATION_COUNTRY[dest.slug];
}

export function tripDaysForDestination(dest: { slug: string; countryCode?: string; region?: string }): TripDays {
  const code = destinationCountryCode(dest);
  if (code) return tripDaysForCountry(code);
  if (dest.region) return tripDaysForRegion(dest.region);
  return DEFAULT_TRIP;
}
