import { describe, expect, it } from "vitest";
import { partnerKey, partnerKeyMatches } from "./partnerKey";

describe("partnerKey", () => {
  it("is stable and url-safe", () => {
    const k = partnerKey("s3cret", "milk", 1);
    expect(k).toBe(partnerKey("s3cret", "milk", 1));
    expect(k).toMatch(/^[A-Za-z0-9_-]{24}$/);
  });
  it("differs per source, version and secret", () => {
    const k = partnerKey("s3cret", "milk", 1);
    expect(partnerKey("s3cret", "ig", 1)).not.toBe(k);
    expect(partnerKey("s3cret", "milk", 2)).not.toBe(k);
    expect(partnerKey("other", "milk", 1)).not.toBe(k);
  });
  it("only matches the current key", () => {
    const k = partnerKey("s3cret", "milk", 2);
    expect(partnerKeyMatches("s3cret", "milk", 2, k)).toBe(true);
    expect(partnerKeyMatches("s3cret", "milk", 1, k)).toBe(false);
    expect(partnerKeyMatches("s3cret", "ig", 2, k)).toBe(false);
    expect(partnerKeyMatches("s3cret", "milk", 2, "short")).toBe(false);
    expect(partnerKeyMatches("", "milk", 2, k)).toBe(false);
  });
});
