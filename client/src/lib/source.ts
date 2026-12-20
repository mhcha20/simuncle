import { normalizeSource, SOURCE_DAYS } from "@shared/source";

const KEY = "esim_source";
const SEEN_KEY = "esim_source_seen";

/**
 * If the page was opened from a promo link (?ref=milk), remember the source for
 * SOURCE_DAYS days and return it when this browser has not counted a visit for
 * it yet in this tab session (so a refresh does not count twice).
 */
export function captureSourceFromUrl(): string | null {
  try {
    const source = normalizeSource(new URLSearchParams(window.location.search).get("ref"));
    if (!source) return null;
    localStorage.setItem(KEY, JSON.stringify({ s: source, t: Date.now() }));
    if (sessionStorage.getItem(SEEN_KEY) === source) return null;
    sessionStorage.setItem(SEEN_KEY, source);
    return source;
  } catch {
    return null;
  }
}

/** The promo link this browser came from in the last SOURCE_DAYS days, if any. */
export function getSource(): string | undefined {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return undefined;
    const { s, t } = JSON.parse(raw) as { s?: unknown; t?: unknown };
    if (typeof t !== "number" || Date.now() - t > SOURCE_DAYS * 86400_000) return undefined;
    return normalizeSource(s) ?? undefined;
  } catch {
    return undefined;
  }
}
