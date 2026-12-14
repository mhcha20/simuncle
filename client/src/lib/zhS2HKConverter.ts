import { ConverterFactory } from "opencc-js/core";
import { HK_VARIANTS, ST_CHARACTERS, ST_PHRASES } from "./zhS2HK.dict";

// Simplified -> Traditional (Hong Kong) converter, built from a trimmed dictionary
// (see scripts/build-zh-dict.mjs) instead of the 1 MB full one.
// The browser loads this file in the background (client/src/lib/zhConvert.ts);
// the server imports it directly.
export const s2tConverter: (text: string) => string = ConverterFactory(
  [ST_PHRASES, ST_CHARACTERS],
  [HK_VARIANTS]
);

/** Synchronous conversion, for the server and tests. */
export function toTraditionalHK(text: string | null | undefined): string {
  if (!text) return "";
  try {
    return s2tConverter(text);
  } catch {
    return text;
  }
}
