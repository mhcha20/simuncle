import { describe, expect, it } from "vitest";
import { hongKongDay, normalizeSource } from "@shared/source";

describe("normalizeSource", () => {
  it("keeps simple names, lower-cased and trimmed", () => {
    expect(normalizeSource("milk")).toBe("milk");
    expect(normalizeSource(" Milk ")).toBe("milk");
    expect(normalizeSource("ig_post-2")).toBe("ig_post-2");
  });
  it("rejects anything else", () => {
    expect(normalizeSource("")).toBeNull();
    expect(normalizeSource("a b")).toBeNull();
    expect(normalizeSource("<script>")).toBeNull();
    expect(normalizeSource("x".repeat(33))).toBeNull();
    expect(normalizeSource(undefined)).toBeNull();
    expect(normalizeSource(42)).toBeNull();
  });
});

describe("hongKongDay", () => {
  it("uses Hong Kong time", () => {
    expect(hongKongDay(new Date("2026-12-20T15:59:00Z"))).toBe("2026-12-20");
    expect(hongKongDay(new Date("2026-12-20T16:00:00Z"))).toBe("2026-12-21");
  });
});
