/**
 * Plan and country names for the text the server writes into the HTML, made with the
 * same helpers the pages use, so a crawler reads "日本 7天 5GB" like a visitor does.
 * Kept apart from server/seoContent.ts so that file has no imports beyond shared/.
 */
import {
  translateCountry,
  translatePlanName,
} from "../client/src/lib/countryNames";
import { shortPlanName } from "../client/src/lib/planName";
import { toTraditionalHK } from "../client/src/lib/zhS2HKConverter";
import type { Namer, PlanRow, SeoLang } from "./seoContent";

function countriesOf(p: PlanRow): { id: string; name: string }[] {
  return Array.isArray(p.countries)
    ? (p.countries as { id: string; name: string }[])
    : [];
}

function namesFor(lang: SeoLang): Namer {
  return {
    plan(p) {
      try {
        // Same order as the product page: short name, else the translated supplier name.
        const name =
          shortPlanName(p, lang) ||
          translatePlanName(String(p.name ?? ""), lang, countriesOf(p));
        // The server converts directly (the browser loads the dictionary in the background).
        return (lang === "zh-TW" ? toTraditionalHK(name) : name) || null;
      } catch {
        return null;
      }
    },
    country(c) {
      try {
        return translateCountry(c, lang) || c.name || c.id;
      } catch {
        return c.name || c.id;
      }
    },
  };
}

const NAMERS: Record<SeoLang, Namer> = {
  "zh-TW": namesFor("zh-TW"),
  "zh-CN": namesFor("zh-CN"),
  en: namesFor("en"),
  ja: namesFor("ja"),
  ko: namesFor("ko"),
  th: namesFor("th"),
};

/** The names for one language of the server-written content. */
export function namer(lang: SeoLang): Namer {
  return NAMERS[lang];
}

export const ZH_TW_NAMES: Namer = NAMERS["zh-TW"];
export const EN_NAMES: Namer = NAMERS.en;
