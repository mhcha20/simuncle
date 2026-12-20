import { describe, expect, it } from "vitest";
import { monthsSince, periodRange, SOURCE_PERIOD_RE } from "@shared/source";

describe("periodRange", () => {
  const today = "2026-12-20";
  it("last 7 and 30 days include today", () => {
    expect(periodRange("7d", today)).toEqual({ from: "2026-12-14", to: today });
    expect(periodRange("30d", today)).toEqual({ from: "2026-11-21", to: today });
  });
  it("this and last month", () => {
    expect(periodRange("thisMonth", today)).toEqual({ from: "2026-12-01", to: today });
    expect(periodRange("lastMonth", today)).toEqual({ from: "2026-11-01", to: "2026-11-30" });
    expect(periodRange("lastMonth", "2027-01-05")).toEqual({ from: "2026-12-01", to: "2026-12-31" });
    expect(periodRange("lastMonth", "2027-03-10")).toEqual({ from: "2027-02-01", to: "2027-02-28" });
  });
  it("a chosen month and everything", () => {
    expect(periodRange("m:2026-02", today)).toEqual({ from: "2026-02-01", to: "2026-02-28" });
    expect(periodRange("all", today)).toEqual({ from: "2000-01-01", to: today });
  });
  it("only accepts known periods", () => {
    for (const ok of ["7d", "30d", "thisMonth", "lastMonth", "all", "m:2026-12"]) expect(SOURCE_PERIOD_RE.test(ok)).toBe(true);
    for (const bad of ["m:2026-13", "90d", "", "m:26-1"]) expect(SOURCE_PERIOD_RE.test(bad)).toBe(false);
  });
});

describe("monthsSince", () => {
  it("lists months newest first across a year end", () => {
    expect(monthsSince("2026-11-03", "2027-01-02")).toEqual(["2027-01", "2026-12", "2026-11"]);
    expect(monthsSince("2026-12-20", "2026-12-20")).toEqual(["2026-12"]);
  });
});
