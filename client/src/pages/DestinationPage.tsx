import { tripDaysForDestination } from "@shared/tripLength";
import { useParams, Link } from "wouter";
import { dataFromName, shortPlanName, unlimitedDailyFromName } from "@/lib/planName";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCurrency } from "@/hooks/useCurrency";
import { trpc } from "@/lib/trpc";
import { CustomSEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MapPin, Wifi, Clock, ChevronRight, Star, Shield, Zap, BookOpen, SlidersHorizontal, X } from "lucide-react";
import { useState, useMemo } from "react";
import NotFound from "./NotFound";
import { TopPicks } from "@/components/TopPicks";
import { pickWords, planFit } from "@/lib/pickWords";
import { translatePlanName, translateCountry } from "@/lib/countryNames";
import { toDisplayChinese } from "@/lib/zhConvert";
import { encodeProductSlug } from "@shared/productSlug";
import { DEST_MAP, destinationFaqs, destinationHighlights } from "@shared/destinations";

// ---- Filter constants (same as Products.tsx) ----
const DURATION_OPTIONS = [
  { label: "1 天", labelEn: "1 Day", labelCN: "1 天", labelJa: "1 日", labelKo: "1일", labelTh: "1 วัน", min: 1, max: 1 },
  { label: "2–3 天", labelEn: "2–3 Days", labelCN: "2–3 天", labelJa: "2–3 日", labelKo: "2–3일", labelTh: "2–3 วัน", min: 2, max: 3 },
  { label: "4–7 天", labelEn: "4–7 Days", labelCN: "4–7 天", labelJa: "4–7 日", labelKo: "4–7일", labelTh: "4–7 วัน", min: 4, max: 7 },
  { label: "8–15 天", labelEn: "8–15 Days", labelCN: "8–15 天", labelJa: "8–15 日", labelKo: "8–15일", labelTh: "8–15 วัน", min: 8, max: 15 },
  { label: "16–30 天", labelEn: "16–30 Days", labelCN: "16–30 天", labelJa: "16–30 日", labelKo: "16–30일", labelTh: "16–30 วัน", min: 16, max: 30 },
  { label: "30+ 天", labelEn: "30+ Days", labelCN: "30+ 天", labelJa: "30日以上", labelKo: "30일 이상", labelTh: "30+ วัน", min: 31, max: undefined },
];

const DATA_SIZES = [
  { label: "1 GB", labelEn: "≤1 GB", labelCN: "≤1 GB", labelJa: "≤1 GB", labelKo: "≤1 GB", labelTh: "≤1 GB", min: 0, max: 1 },
  { label: "1–3 GB", labelEn: "1–3 GB", labelCN: "1–3 GB", labelJa: "1–3 GB", labelKo: "1–3 GB", labelTh: "1–3 GB", min: 1, max: 3 },
  { label: "3–10 GB", labelEn: "3–10 GB", labelCN: "3–10 GB", labelJa: "3–10 GB", labelKo: "3–10 GB", labelTh: "3–10 GB", min: 3, max: 10 },
  { label: "10–20 GB", labelEn: "10–20 GB", labelCN: "10–20 GB", labelJa: "10–20 GB", labelKo: "10–20 GB", labelTh: "10–20 GB", min: 10, max: 20 },
  { label: "20+ GB", labelEn: "20+ GB", labelCN: "20+ GB", labelJa: "20+ GB", labelKo: "20+ GB", labelTh: "20+ GB", min: 20, max: undefined },
  { label: "Unlimited", labelEn: "Unlimited", labelCN: "无限流量", labelJa: "無制限", labelKo: "무제한", labelTh: "ไม่จำกัด", min: 99999, max: undefined },
];


// Filter dropdown look: chosen filters in brand blue, the rest plain white with a clear border
const FILTER_ON = "border-primary bg-primary/10 text-primary";
const FILTER_OFF = "border-slate-300 bg-white text-foreground hover:border-primary/60";

// ---- Product Card (with translation) ----
function DestProductCard({
  product,
  markupPct = 0,
}: {
  product: Record<string, unknown>;
  markupPct?: number;
}) {
  const { language } = useLanguage();
  const { formatPrice, currency } = useCurrency();
  const costPrice = parseFloat(String(product.price ?? 0));
  const displayPrice = formatPrice(costPrice, markupPct);

  const rawData = product.dataAmount != null ? parseFloat(String(product.dataAmount)) : null;
  const isUnlimited = rawData !== null && rawData < 0;
  const dataUnit = String(product.dataUnit ?? "GB");
  const isTgt = String(product.productId ?? "").startsWith("tgt_") || String(product.supplier ?? "") === "tgt";
  const isDbDailyPlan = dataUnit.includes("/天") || dataUnit.toLowerCase().includes("/day");

  // Detect daily-quota plans
  const productName = String(product.name ?? "");
  const dailyRe = /(?:([\d.]+)\s*(GB|MB|TB)[^\/]*\/(?:Natural\s+)?(?:day|天)|daily\s+([\d.]+)\s*(GB|MB|TB))/i;
  const dailyMatch = dailyRe.exec(productName);
  const isDailyPlan = isDbDailyPlan || !!(dailyMatch);
  const dailyAmt = isDbDailyPlan && rawData != null && rawData > 0
    ? String(rawData)
    : dailyMatch ? (dailyMatch[1] ?? dailyMatch[3]) : null;
  const dailyUnit = isDbDailyPlan
    ? dataUnit.replace("/天", "").replace("/day", "")
    : dailyMatch ? (dailyMatch[2] ?? dailyMatch[4]).toUpperCase() : null;
  const dailyLabel = isDailyPlan && dailyAmt && dailyUnit
    ? `${dailyAmt}${dailyUnit}/${language === "en" ? "day" : language === "ja" ? "日" : language === "ko" ? "일" : language === "th" ? "วัน" : "日"}`
    : null;

  const dataLabel = isUnlimited
    ? (language === "en" ? "Unlimited" : language === "zh-CN" ? "无限" : language === "ja" ? "無制限" : language === "ko" ? "무제한" : language === "th" ? "ไม่จำกัด" : "無限")
    : dailyLabel
    ? dailyLabel
    : rawData != null && rawData > 0
    ? `${rawData}${dataUnit}`
    : (dataFromName(product.name) ?? unlimitedDailyFromName(product.name, language) ?? "N/A");
  // TGT unlimited: daily plan with positive dataAmount (high-speed cap + unlimited reduced speed)
  const isTgtUnlimited = isTgt && isDbDailyPlan && rawData != null && rawData > 0;
  // Parse throttle speed from product name
  const destThrottleSpeed = (() => {
    const kbpsMatch = productName.match(/(?:低速|throttle(?:d)?\s+(?:to\s+)?)(\d+)\s*kbps/i);
    const mbpsMatch = productName.match(/(?:throttle(?:d)?\s+(?:to\s+)?)(\d+)\s*Mbps/i);
    if (kbpsMatch) return `${kbpsMatch[1]} kbps`;
    if (mbpsMatch) return `${mbpsMatch[1]} Mbps`;
    return null;
  })();
  const destThrottleLabel = isTgtUnlimited
    ? (destThrottleSpeed
        ? (language === "en" ? `+ ${destThrottleSpeed} Unlimited` : language === "zh-CN" ? `+ 降速${destThrottleSpeed}不限量` : language === "ja" ? `+ 低速${destThrottleSpeed}無制限` : language === "ko" ? `+ ${destThrottleSpeed} 무제한` : language === "th" ? `+ ${destThrottleSpeed} ไม่จำกัด` : `+ 降速${destThrottleSpeed}不限量`)
        : (language === "en" ? "+ Unlimited" : language === "zh-CN" ? "+ 降速不限量" : language === "ja" ? "+ 低速無制限" : language === "ko" ? "+ 속도 제한 무제한" : language === "th" ? "+ ไม่จำกัด" : "+ 降速不限量"))
    : null;

  const fit = planFit(product, language);
  const validityDays = Number(product.validityDays ?? 0);
  const days = `${validityDays} ${language === "en" ? "days" : language === "zh-CN" ? "天" : language === "ja" ? "日" : language === "ko" ? "일" : language === "th" ? "วัน" : "天"}`;

  const countries = (product.countries as { id: string; name: string }[]) ?? [];
  const customName = (product as Record<string, unknown>).customName as string | null | undefined;
  const translatedName = toDisplayChinese(
    customName || shortPlanName(product, language) || translatePlanName(productName, language, countries),
    language
  );

  return (
    <Link href={`/products/${encodeProductSlug(String(product.productId ?? ""))}`}>
      <div className="border border-border rounded-xl p-4 hover:border-primary hover:shadow-md transition-all cursor-pointer bg-card group h-full flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-3 flex-1">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg leading-snug text-card-foreground line-clamp-2 group-hover:text-primary transition-colors mb-2">{translatedName}</h3>
            <div className="flex flex-wrap gap-1">
              {countries.slice(0, 2).map((c) => (
                <Badge key={c.id} variant="secondary" className="text-base font-semibold px-2.5 py-1">
                  {translateCountry(c, language)}
                </Badge>
              ))}
              {countries.length > 2 && (
                <Badge variant="secondary" className="text-base font-semibold px-2.5 py-1">+{countries.length - 2}</Badge>
              )}
            </div>
          </div>
          <div className="text-right ml-2 shrink-0">
            <div className="text-base font-bold text-primary whitespace-nowrap">{displayPrice}</div>
            <div className="text-xs text-muted-foreground">{currency.code}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-auto">
          <div className="bg-muted rounded-lg p-2 text-center">
            <div className="text-base font-bold text-foreground">{dataLabel}</div>
            {isDailyPlan
              ? <div className="text-xs text-amber-600">{language === "en" ? "per day" : language === "zh-CN" ? "每日" : language === "ja" ? "毎日" : language === "ko" ? "매일" : language === "th" ? "ต่อวัน" : "每日"}</div>
              : <div className="text-xs text-muted-foreground">{language === "en" ? "Data" : language === "zh-CN" ? "流量" : language === "ja" ? "データ" : language === "ko" ? "데이터" : language === "th" ? "ข้อมูล" : "數據"}</div>
            }
            {destThrottleLabel && (
              <div className="text-xs text-primary/70 font-medium mt-0.5">{destThrottleLabel}</div>
            )}
          </div>
          <div className="bg-muted rounded-lg p-2 text-center">
            <div className="text-base font-bold text-foreground">{validityDays}</div>
            <div className="text-xs text-muted-foreground">{language === "en" ? "Days" : language === "zh-CN" ? "天" : language === "ja" ? "日" : language === "ko" ? "일" : language === "th" ? "วัน" : "天"}</div>
          </div>
        </div>
        {fit && <p className="text-sm text-muted-foreground mt-2">{fit}</p>}
      </div>
    </Link>
  );
}

// ---- Main Page ----
export default function DestinationPage() {
  const params = useParams<{ destination: string }>();
  const destination = params.destination?.toLowerCase();
  const config = destination ? DEST_MAP[destination] : undefined;
  const { language } = useLanguage();

  // Filter state
  const [duration, setDuration] = useState("all");
  const [dataSize, setDataSize] = useState("all");
  const [sortBy, setSortBy] = useState<"recommended" | "price_asc" | "price_desc" | "validity" | "data">("recommended");
  const [showAll, setShowAll] = useState(false);
  // The full plan list is folded away under "睇晒全部方案" when there are picks at the top
  // (owner, 2026-12-20: too many choices, customers leave before choosing).
  const [listOpen, setListOpen] = useState(false);

  // Search keyword for related articles
  const articleSearchKeyword = useMemo(() => {
    if (!config) return "";
    const zhName = config.names["zh-TW"] ?? "";
    return zhName.replace(/ eSIM.*$/, "").trim();
  }, [config]);

  const langKey = (["zh-TW", "zh-CN", "en", "ja", "ko", "th"] as const).includes(
    language as "zh-TW" | "zh-CN" | "en" | "ja" | "ko" | "th"
  )
    ? (language as "zh-TW" | "zh-CN" | "en" | "ja" | "ko" | "th")
    : "en";

  // Build filter params for query
  const durationFilter = useMemo(() => {
    if (duration === "all") return {};
    const found = DURATION_OPTIONS.find(d => d.label === duration);
    if (!found) return {};
    return { minDays: found.min, maxDays: found.max };
  }, [duration]);

  const dataSizeFilter = useMemo(() => {
    if (dataSize === "all") return {};
    const found = DATA_SIZES.find(d => d.label === dataSize);
    if (!found) return {};
    return { minData: found.min, maxData: found.max };
  }, [dataSize]);

  const queryInput = useMemo(() => ({
    region: config?.region,
    search: config?.searchQuery,
    ...durationFilter,
    ...dataSizeFilter,
    limit: 50,
    offset: 0,
    sortBy,
    // "recommended": the usual trip length here (e.g. Japan 3–7 days, UK 7–15) first
    ...(sortBy === "recommended" && config
      ? (() => {
          const trip = tripDaysForDestination(config);
          return { tripMinDays: trip.min, tripMaxDays: trip.max };
        })()
      : {}),
  }), [config, durationFilter, dataSizeFilter, sortBy]);

  // Fetch settings for markup
  const { data: settings } = trpc.settings.getAll.useQuery(undefined, { staleTime: 60_000 });
  // Same setting the rest of the site and checkout use (was "markup_pct", which does not exist, so prices showed without markup)
  const markupPct = parseFloat(settings?.["markup_percentage"] ?? "0");
  const { formatPrice } = useCurrency();

  const picksQuery = trpc.products.topPicks.useQuery(
    { destination: destination ?? "" },
    { enabled: !!config, staleTime: 5 * 60_000 }
  );
  const hasPicks = (picksQuery.data?.picks.length ?? 0) > 0;
  const showList = listOpen || (picksQuery.isFetched && !hasPicks);

  // Fetch related articles
  const { data: relatedArticles } = trpc.articles.search.useQuery(
    { keyword: articleSearchKeyword, limit: 3 },
    { enabled: !!config && articleSearchKeyword.length > 0, staleTime: 300_000 }
  );

  // Fetch products
  const { data: productsData, isLoading } = trpc.products.list.useQuery(
    queryInput,
    { enabled: !!config, staleTime: 60_000 }
  );


  const products = useMemo(() => {
    const fetched = (productsData?.products ?? []) as Record<string, unknown>[];
    // Country pages: plans for this country alone come before multi-country plans (order kept within each group)
    const isSingle = (p: Record<string, unknown>) => Array.isArray(p.countries) && p.countries.length === 1;
    const all = config?.region ? fetched : [...fetched.filter(isSingle), ...fetched.filter((p) => !isSingle(p))];
    return showAll ? all : all.slice(0, 9);
  }, [productsData, showAll, config]);

  if (!config) return <NotFound />;

  const title = config.names[langKey] ?? config.names["en"];
  const description = config.descriptions[langKey] ?? config.descriptions["en"];
  const keywords = config.keywords[langKey] ?? config.keywords["en"];
  const highlights = destinationHighlights(config, langKey);
  const faqs = destinationFaqs(config, langKey);
  const totalCount = productsData?.total ?? 0;

  // Active filter count
  const activeFilters = [duration !== "all", dataSize !== "all"].filter(Boolean).length;

  // Filter label helpers
  const getDurationLabel = (d: typeof DURATION_OPTIONS[0]) => {
    if (langKey === "en") return d.labelEn;
    if (langKey === "zh-CN") return d.labelCN;
    if (langKey === "ja") return d.labelJa;
    if (langKey === "ko") return d.labelKo;
    if (langKey === "th") return d.labelTh;
    return d.label;
  };
  const getDataLabel = (d: typeof DATA_SIZES[0]) => {
    if (langKey === "en") return d.labelEn;
    if (langKey === "zh-CN") return d.labelCN;
    if (langKey === "ja") return d.labelJa;
    if (langKey === "ko") return d.labelKo;
    if (langKey === "th") return d.labelTh;
    return d.label;
  };

  // JSON-LD
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: langKey === "en" ? "Home" : langKey === "zh-CN" ? "首页" : langKey === "ja" ? "ホーム" : langKey === "ko" ? "홈" : langKey === "th" ? "หน้าแรก" : "首頁", item: "https://simuncle.com" },
      { "@type": "ListItem", position: 2, name: langKey === "en" ? "eSIM Plans" : langKey === "zh-CN" ? "eSIM 方案" : langKey === "ja" ? "eSIM プラン" : langKey === "ko" ? "eSIM 요금제" : langKey === "th" ? "แผน eSIM" : "eSIM 方案", item: "https://simuncle.com/products" },
      { "@type": "ListItem", position: 3, name: title, item: `https://simuncle.com/esim/${destination}` },
    ],
  };

  const faqJsonLd = faqs.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  } : null;

  // ItemList Schema — list of eSIM products for this destination
  // Uses top-9 products (same as default display) so Google sees real offers
  const allProducts = (productsData?.products ?? []) as Record<string, unknown>[];
  const itemListJsonLd = allProducts.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    description: description,
    url: `https://simuncle.com/esim/${destination}`,
    numberOfItems: Math.min(allProducts.length, 9),
    itemListElement: allProducts.slice(0, 9).map((p, idx) => {
      const costPrice = parseFloat(String(p.price ?? 0));
      const displayPriceStr = formatPrice(costPrice, markupPct);
      const rawData = p.dataAmount != null ? parseFloat(String(p.dataAmount)) : null;
      const isUnlimited = rawData !== null && rawData < 0;
      const dataLabel = isUnlimited ? "Unlimited" : rawData != null && rawData > 0 ? `${rawData}${String(p.dataUnit ?? "GB")}` : "";
      const validityDays = Number(p.validityDays ?? 0);
      const pName = String(p.name ?? "");
      const countries = (p.countries as { id: string; name: string }[]) ?? [];
      const translatedPName = toDisplayChinese(shortPlanName(p, langKey) || translatePlanName(pName, langKey, countries), langKey);
      return {
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "Product",
          name: translatedPName,
          description: `${dataLabel ? dataLabel + " data, " : ""}${validityDays} days validity eSIM for ${config.names["en"]}`,
          url: `https://simuncle.com/products/${encodeProductSlug(String(p.productId ?? ""))}`,
          brand: { "@type": "Brand", name: "SIM uncle" },
          category: "eSIM",
          offers: {
            "@type": "Offer",
            priceCurrency: "HKD",
            price: displayPriceStr.replace(/[^0-9.]/g, ""),
            availability: "https://schema.org/InStock",
            seller: { "@type": "Organization", name: "SIM uncle" },
            url: `https://simuncle.com/products/${encodeProductSlug(String(p.productId ?? ""))}`,
          },
        },
      };
    }),
  } : null;

  const jsonLdArray = [
    breadcrumbJsonLd,
    ...(faqJsonLd ? [faqJsonLd] : []),
    ...(itemListJsonLd ? [itemListJsonLd] : []),
  ];

  return (
    <div className="min-h-screen bg-background">
      <CustomSEO
        title={title}
        description={description}
        path={`/esim/${destination}`}
        keywords={keywords}
        jsonLd={jsonLdArray as unknown as object}
      />

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary/10 via-background to-background border-b border-border">
        <div className="container py-6 md:py-16">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-4 md:mb-6">
            <Link href="/" className="hover:text-primary transition-colors">{langKey === "en" ? "Home" : langKey === "zh-CN" ? "首页" : langKey === "ja" ? "ホーム" : langKey === "ko" ? "홈" : langKey === "th" ? "หน้าแรก" : "首頁"}</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/products" className="hover:text-primary transition-colors">{langKey === "en" ? "eSIM Plans" : langKey === "zh-CN" ? "eSIM 方案" : langKey === "ja" ? "eSIM プラン" : langKey === "ko" ? "eSIM 요금제" : langKey === "th" ? "แผน eSIM" : "eSIM 方案"}</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium">{title}</span>
          </nav>

          <div className="flex items-start gap-4">
            <span className="text-4xl md:text-6xl">{config.emoji}</span>
            <div>
              <h1 className="text-2xl md:text-4xl font-bold text-foreground mb-2 md:mb-3">{title}</h1>
              <p className="hidden md:block text-muted-foreground text-lg max-w-2xl">{description}</p>
            </div>
          </div>

          {/* Highlights */}
          <div className="hidden md:grid grid-cols-4 gap-3 mt-8">
            {highlights.map((h, i) => (
              <div key={i} className="flex items-center gap-2 bg-background/80 border border-border rounded-lg p-3">
                {i === 0 && <Wifi className="w-4 h-4 text-primary shrink-0" />}
                {i === 1 && <Zap className="w-4 h-4 text-primary shrink-0" />}
                {i === 2 && <Shield className="w-4 h-4 text-primary shrink-0" />}
                {i === 3 && <Star className="w-4 h-4 text-primary shrink-0" />}
                <span className="text-sm text-foreground">{h}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Products Section */}
      <div className="container py-6 md:py-10">
        <TopPicks destination={destination ?? ""} markupPct={markupPct} />
        {hasPicks && (
          <div className="text-center mb-6">
            <Button
              variant="outline"
              className="h-12 px-6 text-base font-semibold border-2 border-primary/40 text-primary hover:bg-primary/5"
              onClick={() => setListOpen((v) => !v)}
            >
              {listOpen ? pickWords(language).hideAll : pickWords(language).showAll(totalCount)}
              <ChevronRight className={`w-4 h-4 ml-1 transition-transform ${listOpen ? "-rotate-90" : "rotate-90"}`} />
            </Button>
          </div>
        )}
        {showList && (<>
        {/* Filter Bar: a white card so it stands out from the page; on wider screens it
            stays under the menu while scrolling (owner, 2026-12-19: "filtering is not easy to see") */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-6 bg-white border border-border shadow-md rounded-2xl p-3 sm:p-4 sm:sticky sm:top-[4.5rem] z-30">
          <div className="flex items-center gap-2 text-base font-semibold text-foreground w-full sm:w-auto">
            <SlidersHorizontal className="w-5 h-5 text-primary" />
            {langKey === "en" ? "Filter" : langKey === "zh-CN" ? "筛选" : langKey === "ja" ? "絞り込み" : langKey === "ko" ? "필터" : langKey === "th" ? "กรอง" : "篩選"}
            {activeFilters > 0 && (
              <Badge className="bg-primary text-white text-xs px-1.5 py-0 min-w-[18px] h-[18px] flex items-center justify-center rounded-full">
                {activeFilters}
              </Badge>
            )}
          </div>

          {/* Duration filter */}
          <Select value={duration} onValueChange={(v) => { setDuration(v); setShowAll(false); }}>
            <SelectTrigger className={`w-[calc(50%-0.25rem)] sm:w-auto sm:min-w-[120px] h-10 text-sm font-medium border-2 ${duration !== "all" ? FILTER_ON : FILTER_OFF}`}>
              <SelectValue placeholder={langKey === "en" ? "Duration" : langKey === "zh-CN" ? "天数" : langKey === "ja" ? "日数" : langKey === "ko" ? "기간" : langKey === "th" ? "ระยะเวลา" : "天數"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {langKey === "en" ? "All Durations" : langKey === "zh-CN" ? "所有天数" : langKey === "ja" ? "すべての日数" : langKey === "ko" ? "모든 기간" : langKey === "th" ? "ทุกระยะเวลา" : "所有天數"}
              </SelectItem>
              {DURATION_OPTIONS.map((d) => (
                <SelectItem key={d.label} value={d.label}>{getDurationLabel(d)}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Data size filter */}
          <Select value={dataSize} onValueChange={(v) => { setDataSize(v); setShowAll(false); }}>
            <SelectTrigger className={`w-[calc(50%-0.25rem)] sm:w-auto sm:min-w-[120px] h-10 text-sm font-medium border-2 ${dataSize !== "all" ? FILTER_ON : FILTER_OFF}`}>
              <SelectValue placeholder={langKey === "en" ? "Data" : langKey === "zh-CN" ? "流量" : langKey === "ja" ? "データ量" : langKey === "ko" ? "데이터" : langKey === "th" ? "ข้อมูล" : "數據量"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {langKey === "en" ? "All Data" : langKey === "zh-CN" ? "所有流量" : langKey === "ja" ? "すべてのデータ" : langKey === "ko" ? "모든 데이터" : langKey === "th" ? "ข้อมูลทั้งหมด" : "所有數據量"}
              </SelectItem>
              {DATA_SIZES.map((d) => (
                <SelectItem key={d.label} value={d.label}>{getDataLabel(d)}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Sort */}
          <Select value={sortBy} onValueChange={(v) => { setSortBy(v as typeof sortBy); setShowAll(false); }}>
            <SelectTrigger className={`w-full sm:w-auto sm:min-w-[150px] h-10 text-sm font-medium border-2 ${FILTER_OFF}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recommended">{langKey === "en" ? "Recommended (common trips)" : langKey === "zh-CN" ? "推荐（常见行程）" : langKey === "ja" ? "おすすめ（よくある日数）" : langKey === "ko" ? "추천 (일반 여행 기간)" : langKey === "th" ? "แนะนำ (ทริปทั่วไป)" : "推薦（常見行程）"}</SelectItem>
              <SelectItem value="price_asc">{langKey === "en" ? "Price: Low to High" : langKey === "zh-CN" ? "价格：低到高" : langKey === "ja" ? "価格：安い順" : langKey === "ko" ? "가격: 낮은 순" : langKey === "th" ? "ราคา: ต่ำ-สูง" : "價格：低至高"}</SelectItem>
              <SelectItem value="price_desc">{langKey === "en" ? "Price: High to Low" : langKey === "zh-CN" ? "价格：高到低" : langKey === "ja" ? "価格：高い順" : langKey === "ko" ? "가격: 높은 순" : langKey === "th" ? "ราคา: สูง-ต่ำ" : "價格：高至低"}</SelectItem>
              <SelectItem value="validity">{langKey === "en" ? "Duration" : langKey === "zh-CN" ? "天数" : langKey === "ja" ? "日数" : langKey === "ko" ? "기간" : langKey === "th" ? "ระยะเวลา" : "天數"}</SelectItem>
              <SelectItem value="data">{langKey === "en" ? "Data Amount" : langKey === "zh-CN" ? "流量" : langKey === "ja" ? "データ量" : langKey === "ko" ? "데이터" : langKey === "th" ? "ข้อมูล" : "數據量"}</SelectItem>
            </SelectContent>
          </Select>

          {/* Clear filters */}
          {activeFilters > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-10 text-sm font-medium text-[#ea622a] hover:text-[#c2491a] hover:bg-orange-50 gap-1"
              onClick={() => { setDuration("all"); setDataSize("all"); setShowAll(false); }}
            >
              <X className="w-3 h-3" />
              {langKey === "en" ? "Clear" : langKey === "zh-CN" ? "清除" : langKey === "ja" ? "クリア" : langKey === "ko" ? "초기화" : langKey === "th" ? "ล้าง" : "清除"}
            </Button>
          )}

          <div className="ml-auto text-sm font-medium text-muted-foreground">
            {langKey === "en" ? `${totalCount} plans` : langKey === "zh-CN" ? `${totalCount} 个方案` : langKey === "ja" ? `${totalCount} 件` : langKey === "ko" ? `${totalCount}개` : langKey === "th" ? `${totalCount} แผน` : `${totalCount} 個方案`}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-36 rounded-xl" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <div className="text-4xl mb-3">🔍</div>
            <p>{langKey === "en" ? "No plans match your filters." : langKey === "zh-CN" ? "没有符合筛选条件的方案。" : langKey === "ja" ? "条件に合うプランがありません。" : langKey === "ko" ? "필터 조건에 맞는 요금제가 없습니다." : langKey === "th" ? "ไม่มีแผนที่ตรงกับตัวกรอง" : "沒有符合篩選條件的方案。"}</p>
            <Button variant="link" className="mt-2" onClick={() => { setDuration("all"); setDataSize("all"); }}>
              {langKey === "en" ? "Clear filters" : langKey === "zh-CN" ? "清除筛选" : langKey === "ja" ? "フィルターをクリア" : langKey === "ko" ? "필터 초기화" : langKey === "th" ? "ล้างตัวกรอง" : "清除篩選"}
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((p) => (
                <DestProductCard key={String(p.productId)} product={p} markupPct={markupPct} />
              ))}
            </div>
            {!showAll && (productsData?.products?.length ?? 0) > 9 && (
              <div className="text-center mt-6">
                <Button variant="outline" onClick={() => setShowAll(true)}>
                  {langKey === "en" ? `Show All ${totalCount} Plans` : langKey === "zh-CN" ? `显示全部 ${totalCount} 个方案` : langKey === "ja" ? `全${totalCount}件を表示` : langKey === "ko" ? `전체 ${totalCount}개 보기` : langKey === "th" ? `ดูทั้งหมด ${totalCount} แผน` : `顯示全部 ${totalCount} 個方案`}
                </Button>
              </div>
            )}
          </>
        )}
        </>)}
      </div>

      {/* FAQ Section */}
      {faqs.length > 0 && (
        <div className="container py-10 border-t border-border">
          <h2 className="text-xl font-bold text-foreground mb-6">
            {langKey === "en" ? "Frequently Asked Questions" : langKey === "zh-CN" ? "常见问题" : langKey === "ja" ? "よくある質問" : langKey === "ko" ? "자주 묻는 질문" : langKey === "th" ? "คำถามที่พบบ่อย" : "常見問題"}
          </h2>
          <div className="space-y-4 max-w-3xl">
            {faqs.map((faq, i) => (
              <div key={i} className="border border-border rounded-xl p-5">
                <h3 className="font-semibold text-foreground mb-2">{faq.q}</h3>
                <p className="text-muted-foreground text-sm">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Related Articles Section */}
      {relatedArticles && relatedArticles.length > 0 && (
        <div className="container py-10 border-t border-border">
          <div className="flex items-center gap-2 mb-6">
            <BookOpen className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold text-foreground">
              {langKey === "en" ? "Related Tips & Info" : langKey === "zh-CN" ? "相关有用资讯" : langKey === "ja" ? "関連情報" : langKey === "ko" ? "관련 유용한 정보" : langKey === "th" ? "ข้อมูลที่เกี่ยวข้อง" : "相關有用資訊"}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {relatedArticles.map((article) => {
              const artTitle =
                (langKey === "zh-TW" ? article.titleZhTW :
                 langKey === "zh-CN" ? article.titleZhCN :
                 langKey === "ja" ? article.titleJa :
                 langKey === "ko" ? article.titleKo :
                 langKey === "th" ? article.titleTh :
                 article.titleEn) ?? article.titleZhTW ?? article.titleEn ?? "";
              const artExcerpt =
                (langKey === "zh-TW" ? article.excerptZhTW :
                 article.excerptEn) ?? article.excerptZhTW ?? "";
              return (
                <Link key={article.id} href={`/blog/${article.slug}`}>
                  <div className="border border-border rounded-xl overflow-hidden hover:border-primary hover:shadow-md transition-all cursor-pointer bg-card group h-full flex flex-col">
                    {article.coverImage && (
                      <div className="aspect-video overflow-hidden">
                        <img
                          src={article.coverImage}
                          alt={artTitle}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <div className="p-4 flex flex-col flex-1">
                      <h3 className="font-semibold text-sm text-card-foreground line-clamp-2 group-hover:text-primary transition-colors mb-2">
                        {artTitle}
                      </h3>
                      {artExcerpt && (
                        <p className="text-xs text-muted-foreground line-clamp-2 flex-1">{artExcerpt}</p>
                      )}
                      <span className="text-xs text-primary mt-3 font-medium">
                        {langKey === "en" ? "Read more →" : langKey === "zh-CN" ? "阅读更多 →" : langKey === "ja" ? "詳しく見る →" : langKey === "ko" ? "자세히 보기 →" : langKey === "th" ? "อ่านเพิ่มเติม →" : "閱讀更多 →"}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
          <div className="mt-4 text-right">
            <Link href="/blog" className="text-sm text-primary hover:underline">
              {langKey === "en" ? "View all tips & info →" : langKey === "zh-CN" ? "查看所有有用资讯 →" : langKey === "ja" ? "すべての情報を見る →" : langKey === "ko" ? "모든 유용한 정보 보기 →" : langKey === "th" ? "ดูข้อมูลทั้งหมด →" : "查看所有有用資訊 →"}
            </Link>
          </div>
        </div>
      )}

      {/* CTA Section */}
      <div className="bg-primary/5 border-t border-border">
        <div className="container py-10 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-3">
            {langKey === "en" ? `Ready to buy ${title}?` : langKey === "zh-CN" ? `准备购买 ${title}？` : langKey === "ja" ? `${title}を購入する準備はできましたか？` : langKey === "ko" ? `${title}를 구매할 준비가 되셨나요?` : langKey === "th" ? `พร้อมซื้อ ${title} แล้วหรือยัง?` : `準備購買 ${title}？`}
          </h2>
          <p className="text-muted-foreground mb-6">
            {langKey === "en" ? "Browse all plans and find the best deal for your trip." : langKey === "zh-CN" ? "浏览所有方案，找到最适合你旅程的选择。" : langKey === "ja" ? "すべてのプランを確認して、旅行に最適なプランを見つけましょう。" : langKey === "ko" ? "모든 요금제를 살펴보고 여행에 가장 적합한 요금제를 찾아보세요." : langKey === "th" ? "ดูแผนทั้งหมดและค้นหาข้อเสนอที่ดีที่สุดสำหรับการเดินทางของคุณ" : "瀏覽所有方案，找到最適合你旅程的選擇。"}
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link href={`/products?search=${config.searchQuery ?? config.region ?? ""}`}>
              <Button size="lg" className="gap-2">
                <MapPin className="w-4 h-4" />
                {langKey === "en" ? "Browse All Plans" : langKey === "zh-CN" ? "浏览所有方案" : langKey === "ja" ? "すべてのプランを見る" : langKey === "ko" ? "모든 요금제 보기" : langKey === "th" ? "ดูแผนทั้งหมด" : "瀏覽所有方案"}
              </Button>
            </Link>
            <Link href="/how-to-install">
              <Button size="lg" variant="outline">
                {langKey === "en" ? "How to Install eSIM" : langKey === "zh-CN" ? "如何安装 eSIM" : langKey === "ja" ? "eSIMのインストール方法" : langKey === "ko" ? "eSIM 설치 방법" : langKey === "th" ? "วิธีติดตั้ง eSIM" : "如何安裝 eSIM"}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
