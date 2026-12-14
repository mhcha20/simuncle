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
import { toDisplayChinese } from "../client/src/lib/zhConvert";
import type { Namer, PlanRow, SeoLang } from "./seoContent";

function countriesOf(p: PlanRow): { id: string; name: string }[] {
  return Array.isArray(p.countries)
    ? (p.countries as { id: string; name: string }[])
    : [];
}

/** Names in one language of the server-written content. */
export function namesFor(lang: SeoLang): Namer {
  return {
    plan(p) {
      try {
        // Same order as the product page: short name, else the translated supplier name.
        const name =
          shortPlanName(p, lang) ||
          translatePlanName(String(p.name ?? ""), lang, countriesOf(p));
        return toDisplayChinese(name, lang) || null;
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

export const ZH_TW_NAMES: Namer = namesFor("zh-TW");
export const EN_NAMES: Namer = namesFor("en");
