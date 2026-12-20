import { describe, expect, it } from "vitest";
import { DESTINATIONS } from "../shared/destinations";
import { tripDaysForDestination, typicalTripDays } from "../shared/tripLength";

describe("typicalTripDays", () => {
  it("nearby Asia is 3–7 days, Europe and long-haul longer", () => {
    expect(typicalTripDays({ countries: ["JP"] })).toEqual({ min: 3, max: 7 });
    expect(typicalTripDays({ countries: ["fr"] })).toEqual({ min: 7, max: 15 });
    expect(typicalTripDays({ countries: ["AE"] })).toEqual({ min: 5, max: 10 });
  });
  it("several countries mean a longer trip", () => {
    expect(typicalTripDays({ countries: ["JP", "KR"] })).toEqual({ min: 5, max: 10 });
    expect(typicalTripDays({ countries: ["JP", "FR"] })).toEqual({ min: 7, max: 15 });
  });
  it("regions and nothing chosen", () => {
    expect(typicalTripDays({ region: "Europe" })).toEqual({ min: 10, max: 20 });
    expect(typicalTripDays({ region: "all" })).toEqual({ min: 5, max: 10 });
    expect(typicalTripDays({})).toEqual({ min: 5, max: 10 });
  });
  it("every destination page gets a range from its country or region", () => {
    for (const d of DESTINATIONS) {
      const t = tripDaysForDestination(d);
      expect(t.min).toBeGreaterThanOrEqual(3);
      expect(t.max).toBeGreaterThan(t.min);
    }
    expect(tripDaysForDestination({ slug: "japan" })).toEqual({ min: 3, max: 7 });
    expect(tripDaysForDestination({ slug: "uk" })).toEqual({ min: 7, max: 15 });
    expect(tripDaysForDestination({ slug: "europe", region: "Europe" })).toEqual({ min: 10, max: 20 });
  });
});
