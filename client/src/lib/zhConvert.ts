import type { Language } from "@/contexts/LanguageContext";

// Simplified -> Traditional (Hong Kong) conversion for the page.
// Many provider/custom product names are stored in Simplified Chinese.
// When the UI language is zh-TW we convert them so the page stays fully Traditional.
//
// The dictionary is about 230 KB, so it is loaded in the background instead of
// holding up the first screen. Until it arrives, names are shown as stored;
// LanguageProvider re-renders the page once it is ready (onZhConverterReady).

let convert: ((text: string) => string) | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

export function loadZhConverter(): Promise<void> {
  if (!loading) {
    loading = import("./zhS2HKConverter")
      .then(m => {
        convert = m.s2tConverter;
        listeners.forEach(f => f());
      })
      .catch(() => {
        loading = null; // try again next time it is needed
      });
  }
  return loading;
}

/** Calls `f` once the dictionary has loaded. Returns an unsubscribe function. */
export function onZhConverterReady(f: () => void): () => void {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
}

export function isZhConverterReady(): boolean {
  return convert !== null;
}

/**
 * Convert a string to Traditional Chinese (HK) when the display language is zh-TW.
 * For all other languages the input is returned unchanged.
 */
export function toDisplayChinese(
  text: string | null | undefined,
  lang: Language
): string {
  if (!text) return "";
  if (lang !== "zh-TW") return text;
  if (!convert) {
    void loadZhConverter();
    return text;
  }
  try {
    return convert(text);
  } catch {
    return text;
  }
}
