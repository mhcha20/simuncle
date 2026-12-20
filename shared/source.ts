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

/** Periods a promo partner can look at: last 7 / 30 days, this or last month, a month "m:YYYY-MM", or everything. */
export type SourcePeriod = "7d" | "30d" | "thisMonth" | "lastMonth" | "all" | `m:${string}`;

export const SOURCE_PERIOD_RE = /^(7d|30d|thisMonth|lastMonth|all|m:\d{4}-(0[1-9]|1[0-2]))$/;

/** Hong Kong days (inclusive) that a period covers, as of `today` (YYYY-MM-DD). */
export function periodRange(period: string, today: string): { from: string; to: string } {
  const addDays = (day: string, n: number) => {
    const d = new Date(`${day}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const monthRange = (ym: string) => {
    const [y, m] = ym.split("-").map(Number);
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return { from: `${ym}-01`, to: `${ym}-${String(last).padStart(2, "0")}` };
  };
  if (period === "all") return { from: "2000-01-01", to: today };
  if (period === "7d") return { from: addDays(today, -6), to: today };
  if (period === "thisMonth") return { from: `${today.slice(0, 7)}-01`, to: today };
  if (period === "lastMonth") return monthRange(addDays(`${today.slice(0, 7)}-01`, -1).slice(0, 7));
  if (period.startsWith("m:") && SOURCE_PERIOD_RE.test(period)) return monthRange(period.slice(2));
  return { from: addDays(today, -29), to: today }; // "30d" and anything unknown
}

/** Months (YYYY-MM, newest first) from `firstDay` up to `today`. */
export function monthsSince(firstDay: string, today: string): string[] {
  const out: string[] = [];
  let [y, m] = today.slice(0, 7).split("-").map(Number);
  const [fy, fm] = firstDay.slice(0, 7).split("-").map(Number);
  while ((y > fy || (y === fy && m >= fm)) && out.length < 60) {
    out.push(`${y}-${String(m).padStart(2, "0")}`);
    m -= 1;
    if (m === 0) { m = 12; y -= 1; }
  }
  return out;
}
