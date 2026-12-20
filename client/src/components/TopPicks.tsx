import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCurrency } from "@/hooks/useCurrency";
import { trpc } from "@/lib/trpc";
import { shortPlanName } from "@/lib/planName";
import { translatePlanName } from "@/lib/countryNames";
import { toDisplayChinese } from "@/lib/zhConvert";
import { pickLabel, pickWords, planFit } from "@/lib/pickWords";
import { encodeProductSlug } from "@shared/productSlug";

/**
 * Destination page: three plans picked for the visitor (most popular / best value / lots
 * of data), so most people can buy without comparing every plan (shared/topPicks.ts).
 * Renders nothing when there is nothing to pick; the page then opens the full list.
 */
export function TopPicks({ destination, country, markupPct }: { destination?: string; country?: string; markupPct: number }) {
  const { language } = useLanguage();
  const { formatPrice } = useCurrency();
  const w = pickWords(language);
  const { data, isLoading } = trpc.products.topPicks.useQuery(
    destination ? { destination } : { country },
    { staleTime: 5 * 60_000, enabled: Boolean(destination || country) },
  );

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}
      </div>
    );
  }
  const picks = data?.picks ?? [];
  if (picks.length === 0) return null;

  return (
    <section className="mb-6">
      <h2 className="text-2xl font-bold text-foreground">{w.heading}</h2>
      <p className="text-muted-foreground mt-1 mb-4">{w.subheading(data!.targetDays)}</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {picks.map((pick) => {
          const p = pick.product as unknown as Record<string, unknown>;
          const countries = (p.countries as { id: string; name: string }[]) ?? [];
          const name = toDisplayChinese(
            (p.customName as string | null) || shortPlanName(p, language) || translatePlanName(String(p.name ?? ""), language, countries),
            language,
          );
          const fit = planFit(p, language);
          const highlight = pick.kind === "popular";
          const href = `/products/${encodeProductSlug(String(p.productId ?? ""))}`;
          return (
            <Link key={String(p.productId)} href={href}>
              <div
                className={`relative h-full flex flex-col rounded-2xl bg-white p-5 cursor-pointer transition-shadow hover:shadow-lg ${
                  highlight ? "border-2 border-[#ea622a] shadow-md" : "border-2 border-border"
                }`}
              >
                <span
                  className={`self-start rounded-full px-3 py-1 text-sm font-bold mb-3 ${
                    highlight ? "bg-[#ea622a] text-white" : "bg-primary/10 text-primary"
                  }`}
                >
                  {pickLabel(pick.kind, pick.bySales, p, language)}
                </span>
                <h3 className="text-xl font-bold text-foreground leading-snug">{name}</h3>
                {fit && <p className="text-base text-muted-foreground mt-1">{fit}</p>}
                <div className="mt-auto pt-3 text-3xl font-bold text-primary whitespace-nowrap">
                  {formatPrice(parseFloat(String(p.price ?? 0)), markupPct)}
                </div>
                <Button
                  className={`w-full mt-4 h-12 text-base font-bold text-white ${
                    highlight ? "bg-[#ea622a] hover:bg-[#c2491a]" : "bg-primary hover:bg-primary/90"
                  }`}
                >
                  {w.buy}
                </Button>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
