import { describe, expect, it } from "vitest";
import { soroRefreshTokenFrom } from "./scheduledSeoOpportunity";

describe("soroRefreshTokenFrom", () => {
  const session = JSON.stringify({ access_token: "a", refresh_token: "rt-123", user: { id: "u" } });
  const cookie = "base64-" + Buffer.from(session).toString("base64");

  it("takes a bare token as is", () => {
    expect(soroRefreshTokenFrom("  abc123 ")).toBe("abc123");
  });
  it("reads the refresh token out of the browser login cookie", () => {
    expect(soroRefreshTokenFrom(cookie)).toBe("rt-123");
  });
  it("reads a cookie split over two parts pasted together", () => {
    expect(soroRefreshTokenFrom(cookie.slice(0, 30) + cookie.slice(30))).toBe("rt-123");
  });
  it("reads raw session JSON", () => {
    expect(soroRefreshTokenFrom(session)).toBe("rt-123");
  });
  it("returns null when empty", () => {
    expect(soroRefreshTokenFrom(undefined)).toBeNull();
  });
});
