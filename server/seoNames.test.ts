import { describe, expect, it } from "vitest";
import { EN_NAMES, ZH_TW_NAMES } from "./seoNames";

describe("plan and country names in server-written content", () => {
  it("gives a supplier plan the same short Chinese name the pages show", () => {
    const name = ZH_TW_NAMES.plan({
      productId: "tgt_X",
      name: "Japan 5GB (7 Days)",
      price: "3.5",
      validityDays: 7,
      dataAmount: "5.000",
      dataUnit: "GB",
      countries: [{ id: "JP", name: "Japan" }],
    });
    expect(name).toContain("日本");
    expect(name).toContain("5GB");
    expect(name).not.toContain("Japan");
  });

  it("translates a country and falls back to the stored name for one it does not know", () => {
    expect(ZH_TW_NAMES.country({ id: "JP", name: "Japan" })).toBe("日本");
    expect(ZH_TW_NAMES.country({ id: "ZZ", name: "Atlantis" })).toBe(
      "Atlantis"
    );
  });

  it("names plans and countries in English for the English pages", () => {
    const name = EN_NAMES.plan({
      productId: "tgt_X",
      name: "Japan 5GB (7 Days)",
      price: "3.5",
      validityDays: 7,
      dataAmount: "5.000",
      dataUnit: "GB",
      countries: [{ id: "JP", name: "Japan" }],
    });
    expect(name).toContain("Japan");
    expect(name).not.toMatch(/[\u4e00-\u9fff]/);
    expect(EN_NAMES.country({ id: "KR", name: "Korea" })).toBe("South Korea");
  });
});
