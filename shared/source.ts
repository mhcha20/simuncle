/**
 * Promo links: https://simuncle.com/?ref=milk tags the visitor with the source
 * "milk". The tag is kept in the browser for SOURCE_DAYS and saved on any order
 * placed in that time, so the admin page can show visits and sales per link.
 */
export const SOURCE_DAYS = 30;

/** Share of the profit that goes to the promo partner (owner and partner split 50/50). */
export const PARTNER_SHARE_PCT = 50;

/** "Milk " → "milk"; anything that is not 1–32 letters, digits, "-" or "_" → null. */
export function normalizeSource(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.trim().toLowerCase();
  return /^[a-z0-9_-]{1,32}$/.test(s) ? s : null;
}

/** Hong Kong calendar day (YYYY-MM-DD) of a moment. */
export function hongKongDay(at: Date = new Date()): string {
  return new Date(at.getTime() + 8 * 3600_000).toISOString().slice(0, 10);
}
