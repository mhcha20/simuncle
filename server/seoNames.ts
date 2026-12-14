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
import type { Namer, PlanRow } from "./seoContent";

function countriesOf(p: PlanRow): { id: string; name: string }[] {
  return Array.isArray(p.countries)
    ? (p.countries as { id: string; name: string }[])
    : [];
}

export const ZH_TW_NAMES: Namer = {
  plan(p) {
    try {
      // Same order as the product page: short name, else the translated supplier name.
      const name =
        shortPlanName(p, "zh-TW") ||
        translatePlanName(String(p.name ?? ""), "zh-TW", countriesOf(p));
      return toDisplayChinese(name, "zh-TW") || null;
    } catch {
      return null;
    }
  },
  country(c) {
    try {
      return translateCountry(c, "zh-TW") || c.name || c.id;
    } catch {
      return c.name || c.id;
    }
  },
};
