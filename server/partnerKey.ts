import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Key for a promo partner's private stats page (/partner/<source>?key=...).
 * Derived from the server secret, the source and a version number, so nothing
 * is stored; bumping the version (admin "換新連結") makes old links stop working.
 */
export function partnerKey(secret: string, source: string, version: number): string {
  return createHmac("sha256", secret).update(`partner:${source}:${version}`).digest("base64url").slice(0, 24);
}

export function partnerKeyMatches(secret: string, source: string, version: number, key: string): boolean {
  if (!secret || !key) return false;
  const want = Buffer.from(partnerKey(secret, source, version));
  const got = Buffer.from(key);
  return want.length === got.length && timingSafeEqual(want, got);
}

export const partnerVersionSetting = (source: string) => `private_partner_version_${source}`;
