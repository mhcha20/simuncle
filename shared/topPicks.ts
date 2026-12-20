/**
 * "We picked for you": three plans shown at the top of a destination page so customers
 * don't have to compare dozens of plans (owner, 2026-12-20: too many choices, people leave).
 *
 *   popular – the plan people here buy most (real sales); without enough sales, a
 *             middle-of-the-road plan (about 1 GB a day) for the usual trip length.
 *   value   – the cheapest plan that still covers the usual trip with usable data.
 *   big     – unlimited, or the most data per day, for heavy users.
 *
 * Supplier data is messy: many plans have no data amount in the data field and the
 * amount is only in the name ("AsiaLink 12-3GB,384kbps", "Japan-Daily 500MB"),
 * so the amount per day is read from the name first, like the short plan names do.
 */

export type PickKind = "popular" | "value" | "big";
export type UsageLevel = "light" | "medium" | "heavy";

export interface PlanLike {
  productId?: unknown;
  name?: unknown;
  countries?: unknown;
  validityDays?: unknown;
  dataAmount?: unknown;
  dataUnit?: unknown;
  planType?: unknown;
  price?: unknown;
}

// "(?!ps)": "10Mbps" is a speed, not 10 MB of data.
const AMOUNT = String.raw`(\d+(?:\.\d+)?)\s*(GB|MB|TB)(?!ps)`;
const DAILY_RE = new RegExp(`${AMOUNT}\\s*(?:high\\s*speed\\s*)?\\/\\s*(?:natural\\s+)?day|daily\\s*-?\\s*${AMOUNT}`, "i");
const FIXED_RE = new RegExp(`${AMOUNT}(?!\\s*(?:high\\s*speed\\s*)?\\/\\s*(?:natural\\s+)?day)`, "i");

function toGb(value: string | number, unit: string): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  const u = unit.toUpperCase();
  return u.startsWith("MB") ? n / 1024 : u.startsWith("TB") ? n * 1024 : n;
}

export interface PlanUsage {
  days: number;
  /** Data per day in GB; Infinity for unlimited plans; null when unknown. */
  perDayGb: number | null;
  daily: boolean;
  unlimited: boolean;
}

/** Days and data per day of a plan, read from its fields and name. */
export function planUsage(p: PlanLike): PlanUsage {
  const days = Math.max(1, Number(p.validityDays) || 1);
  const name = String(p.name ?? "");
  const unit = String(p.dataUnit ?? "GB");
  const field = Number(p.dataAmount);
  // Unlimited, or no data cap at all, only a speed limit ("United States-throttled 10Mbps/Day").
  const speedOnly = /throttled?\s+\d+\s*[mk]bps\s*\/\s*day/i.test(name) && !FIXED_RE.test(name) && !DAILY_RE.test(name);
  if ((Number.isFinite(field) && field < 0) || speedOnly || /unlimited\s*\/\s*day|\bunlimited\s+data\b/i.test(name)) {
    return { days, perDayGb: Infinity, daily: /\/\s*day/i.test(name), unlimited: true };
  }
  const daily = p.planType === "daily" || /\/\s*(天|day)/i.test(unit) || DAILY_RE.test(name);
  if (daily) {
    const m = DAILY_RE.exec(name);
    const gb = m ? toGb(m[1] ?? m[3], m[2] ?? m[4]) : Number.isFinite(field) && field > 0 ? toGb(field, unit) : 0;
    return { days, perDayGb: gb > 0 ? gb : null, daily: true, unlimited: false };
  }
  const m = FIXED_RE.exec(name);
  const total = m ? toGb(m[1], m[2]) : Number.isFinite(field) && field > 0 ? toGb(field, unit) : 0;
  return { days, perDayGb: total > 0 ? total / days : null, daily: false, unlimited: false };
}

/** How heavy a user the plan suits, from its data per day. */
export function usageLevel(perDayGb: number | null): UsageLevel | null {
  if (perDayGb == null) return null;
  if (perDayGb < 0.75) return "light";
  if (perDayGb < 2) return "medium";
  return "heavy";
}

function countryCount(p: PlanLike): number {
  return Array.isArray(p.countries) ? p.countries.length : 0;
}

/** Days away from the usual trip length; a plan a bit too short counts as worse than one a bit too long. */
function dayGap(days: number, target: number): number {
  return days >= target ? days - target : (target - days) * 2;
}

export interface TopPick<T> {
  kind: PickKind;
  /** True when "popular" is based on real sales. */
  bySales: boolean;
  plan: T;
}

function countryIds(p: PlanLike): string[] {
  return Array.isArray(p.countries) ? (p.countries as Array<{ id?: unknown }>).map((c) => String(c?.id ?? "").toUpperCase()) : [];
}

/**
 * Pick up to three different plans. `plans` should already be limited to the destination
 * and the usual trip length; `targetDays` is the middle of that range; `sales` maps
 * productId → number of paid orders. `countryCode` is set on a country page (plans for
 * that country alone are preferred); without it (region pages) multi-country plans are used.
 */
export function pickTopPlans<T extends PlanLike>(
  plans: T[],
  targetDays: number,
  sales: Record<string, number> = {},
  countryCode?: string,
  regionName?: string,
): TopPick<T>[] {
  const rows = plans
    .map((plan) => ({ plan, usage: planUsage(plan), price: Number(plan.price) }))
    .filter((r) => r.usage.perDayGb != null && Number.isFinite(r.price) && r.price > 0);
  type Row = (typeof rows)[number];
  let pool: Row[];
  // Plans whose sales count for "popular": every plan for the place, even multi-country ones
  // (e.g. the best-selling China + Hong Kong + Macau plan counts on the China page).
  let salesPool: Row[];
  if (countryCode) {
    const code = countryCode.toUpperCase();
    const covering = rows.filter((r) => countryIds(r.plan).includes(code));
    salesPool = covering;
    const own = covering.filter((r) => countryCount(r.plan) === 1);
    pool = own.length >= 3 ? own : covering;
  } else {
    // Region tags are loose (Europe plans are also tagged "Asia" for Turkey), so plans
    // with the region in their name come first.
    const regional = rows.filter((r) => countryCount(r.plan) >= 5);
    const word = regionName ? new RegExp(`\\b${regionName.replace(/[^a-z ]/gi, "")}\\b`, "i") : null;
    const named = word ? regional.filter((r) => word.test(String(r.plan.name ?? ""))) : [];
    pool = named.length >= 3 ? named : regional.length >= 3 ? regional : rows;
    salesPool = pool;
  }
  // The same plan is often listed twice under slightly different names; skip such copies too.
  const used = new Set<string>();
  const sameness = (r: Row) => `${r.usage.days}|${r.usage.perDayGb}|${r.price}`;
  const picks: TopPick<T>[] = [];
  const take = (kind: PickKind, candidates: Row[], bySales = false): Row | undefined => {
    const best = candidates.find((r) => !used.has(String(r.plan.productId)) && !used.has(sameness(r)));
    if (!best) return undefined;
    used.add(String(best.plan.productId));
    used.add(sameness(best));
    picks.push({ kind, bySales, plan: best.plan });
    return best;
  };
  const closest = (days: number) => (a: Row, b: Row) =>
    dayGap(a.usage.days, days) - dayGap(b.usage.days, days) || a.price - b.price;

  // Popular: most sold (at least 2 sales), else about 1 GB a day for the usual trip.
  const sold = salesPool
    .filter((r) => (sales[String(r.plan.productId)] ?? 0) >= 2)
    .sort((a, b) => (sales[String(b.plan.productId)] ?? 0) - (sales[String(a.plan.productId)] ?? 0) || a.price - b.price);
  let popular: Row | undefined;
  if (sold.length > 0) popular = take("popular", sold, true);
  else {
    const medium = pool.filter((r) => usageLevel(r.usage.perDayGb) === "medium").sort(closest(targetDays));
    popular = take("popular", medium.length > 0 ? medium : [...pool].sort(closest(targetDays)));
  }
  // The other two are for the same trip length as the popular plan, so they are easy to compare.
  const days = popular?.usage.days ?? targetDays;

  // Value: cheapest plan with at least ~400 MB a day for that many days or more; must be cheaper than popular.
  const value = pool
    .filter((r) => (r.usage.perDayGb ?? 0) >= 0.4 && r.usage.days >= days && (!popular || r.price < popular.price))
    .sort((a, b) => a.price - b.price || a.usage.days - b.usage.days);
  take("value", value);

  // Big: 2 GB+ a day or unlimited, for that trip length, cheapest.
  const heavy = pool.filter((r) => usageLevel(r.usage.perDayGb) === "heavy").sort(closest(days));
  take("big", heavy);

  return picks;
}
