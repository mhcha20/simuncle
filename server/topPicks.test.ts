import { describe, expect, it } from "vitest";
import { pickTopPlans, planUsage, usageLevel } from "@shared/topPicks";

const JP = [{ id: "JP", name: "Japan" }];
const plan = (productId: string, name: string, days: number, price: number, extra: Record<string, unknown> = {}) => ({
  productId,
  name,
  validityDays: days,
  price: String(price),
  countries: JP,
  dataAmount: null,
  dataUnit: "GB",
  ...extra,
});

describe("planUsage", () => {
  it("reads fixed data from the name and spreads it over the days", () => {
    const u = planUsage(plan("a", "CO Japan-Fixed 5GB-CO-OTA eSIM Carrier (5 Days)", 5, 2));
    expect(u.perDayGb).toBeCloseTo(1);
    expect(u.daily).toBe(false);
  });
  it("reads daily data", () => {
    expect(planUsage(plan("a", "Japan-NTT DoCoMo Local-Daily 500MB (3 Days)", 3, 2)).perDayGb).toBeCloseTo(0.488, 2);
    expect(planUsage(plan("a", "Thailand 5 days(1GB high speed/day)(ai1)", 5, 2)).perDayGb).toBe(1);
    expect(planUsage(plan("a", "AsiaLink 12-2GB/Natural Day,384kbps (3 Days)", 3, 2)).perDayGb).toBe(2);
  });
  it("treats unlimited and speed-only plans as unlimited, not 10 MB", () => {
    expect(planUsage(plan("a", "Taiwan-Unlimited/Day (5 Days)", 5, 2)).unlimited).toBe(true);
    const speedOnly = planUsage(plan("a", "United States-throttled 10Mbps/Day (7 Days)", 7, 9));
    expect(speedOnly.unlimited).toBe(true);
    expect(speedOnly.perDayGb).toBe(Infinity);
    expect(planUsage(plan("a", "x", 5, 1, { dataAmount: "-1" })).unlimited).toBe(true);
  });
  it("does not read a speed as a data amount", () => {
    expect(planUsage(plan("a", "USA-1GB/Natural day-throttle to 5Mbps (10 Days)", 10, 14)).perDayGb).toBe(1);
  });
  it("returns null when the amount is unknown", () => {
    expect(planUsage(plan("a", "Mystery plan", 5, 1)).perDayGb).toBeNull();
  });
});

describe("usageLevel", () => {
  it("buckets data per day", () => {
    expect(usageLevel(0.5)).toBe("light");
    expect(usageLevel(1)).toBe("medium");
    expect(usageLevel(2)).toBe("heavy");
    expect(usageLevel(Infinity)).toBe("heavy");
    expect(usageLevel(null)).toBeNull();
  });
});

describe("pickTopPlans", () => {
  const plans = [
    plan("p3", "Japan-Fixed 3GB (5 Days)", 5, 1.7),
    plan("p5", "Japan-Fixed 5GB (5 Days)", 5, 2.2),
    plan("p5b", "Japan-Fixed 5GB-eSIM Carrier (5 Days)", 5, 2.2), // same plan, other name
    plan("p1d3", "Japan-Daily 1GB (3 Days)", 3, 1.9),
    plan("p2d", "Japan-Daily 2GB (5 Days)", 5, 4.1),
    plan("pu", "Japan-Unlimited/Day (5 Days)", 5, 6.5),
    plan("multi", "Asia 13-1GB/day (5 Days)", 5, 1.0, { countries: [...JP, { id: "KR", name: "Korea" }] }),
  ];

  it("picks a 1 GB/day plan for the usual trip, a cheaper one and a heavy one", () => {
    const picks = pickTopPlans(plans, 5, {}, "JP");
    expect(picks.map((p) => [p.kind, p.plan.productId])).toEqual([
      ["popular", "p5"],
      ["value", "p3"],
      ["big", "p2d"],
    ]);
    expect(picks[0].bySales).toBe(false);
  });

  it("uses real sales for popular, even a multi-country plan", () => {
    const picks = pickTopPlans(plans, 5, { multi: 5, p3: 1 }, "JP");
    expect(picks[0]).toMatchObject({ kind: "popular", bySales: true });
    expect(picks[0].plan.productId).toBe("multi");
  });

  it("never shows the same plan twice and keeps value cheaper than popular", () => {
    const picks = pickTopPlans(plans, 5, {}, "JP");
    const ids = picks.map((p) => p.plan.productId);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).not.toContain("p5b");
    const popular = picks.find((p) => p.kind === "popular")!;
    const value = picks.find((p) => p.kind === "value")!;
    expect(Number(value.plan.price)).toBeLessThan(Number(popular.plan.price));
  });

  it("prefers region-named multi-country plans on region pages", () => {
    const eu = (id: string, name: string, price: number) =>
      plan(id, name, 15, price, { countries: Array.from({ length: 30 }, (_, i) => ({ id: `C${i}`, name: `C${i}` })) });
    const picks = pickTopPlans(
      [eu("a", "Europe 37-Daily 1GB (15 Days)", 4), eu("b", "Europe 37-Daily 500MB (15 Days)", 3), eu("c", "Europe 37-Daily 2GB (15 Days)", 8), eu("x", "Global 80-Daily 1GB (15 Days)", 2)],
      15,
      {},
      undefined,
      "Europe",
    );
    expect(picks.map((p) => p.plan.productId)).toEqual(["a", "b", "c"]);
  });

  it("returns fewer picks when there is not enough to choose from", () => {
    expect(pickTopPlans([], 5)).toEqual([]);
    expect(pickTopPlans([plan("only", "Japan-Fixed 5GB (5 Days)", 5, 2)], 5, {}, "JP")).toHaveLength(1);
  });
});
