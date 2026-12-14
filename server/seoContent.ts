/**
 * Text and structured data that the server writes into the HTML it sends.
 *
 * The site is a single-page React app: without this, the HTML a crawler receives
 * holds a title, a description and an empty <div id="root">. Search engines that
 * run JavaScript cope; most AI crawlers (GPTBot, ClaudeBot, PerplexityBot...) do
 * not run it, so they saw no plans, prices, FAQs or articles.
 *
 * Everything here is the same information the page shows once React has loaded.
 * It comes in two languages: Traditional Chinese (the default, at the plain address)
 * and English (at the same address with ?lang=en). React replaces the contents of
 * #root when it starts, so visitors see the normal app.
 *
 * This file only builds strings from data handed to it (no database, no network),
 * which keeps it easy to test. server/seoPage.ts fetches the data.
 */
import { ABOUT } from "../shared/aboutContent";
import {
  DEST_MAP,
  DESTINATIONS,
  destinationFaqs,
  type DestinationConfig,
} from "../shared/destinations";
import { homeFaqs, SITE } from "../shared/siteFacts";
import { encodeProductSlug } from "../shared/productSlug";

const BASE_URL = SITE.url;

export type SeoLang = "zh-TW" | "en";

export function isSeoLang(v: unknown): v is SeoLang {
  return v === "zh-TW" || v === "en";
}

export interface SeoPage {
  lang: SeoLang;
  /** Page path without the language, e.g. "/esim/japan" */
  path: string;
  /** schema.org objects, written as <script type="application/ld+json"> in <head> */
  jsonLd: object[];
  /** HTML placed inside <div id="root"> until React starts */
  bodyHtml: string;
  /** Title, description and hidden heading for the English version (Chinese ones are set elsewhere) */
  meta?: { title: string; description: string; h1: string };
  /** False when the page has no version in the other language, so none is advertised */
  hasAlternate: boolean;
}

export interface Pricing {
  markupPct: number;
  hkdRate: number;
}

export interface PlanRow {
  productId: string;
  name: string;
  customName?: string | null;
  /** Cost price in USD, as stored in products_cache */
  price: string | number;
  validityDays?: number | null;
  dataAmount?: string | number | null;
  dataUnit?: string | null;
  countries?: unknown;
  /** Supplier's description, in English */
  description?: string | null;
  descriptionZhTW?: string | null;
  customDescription?: string | null;
}

/** One article in the language being written. */
export interface ArticleRow {
  slug: string;
  title?: string | null;
  excerpt?: string | null;
  contentHtml?: string | null;
  coverImage?: string | null;
  publishedAt?: Date | null;
  updatedAt?: Date | null;
  /** Whether the article also exists in the other language */
  hasAlternate?: boolean;
}

/**
 * Turns supplier wording into what the shop shows: "日本 7天 5GB" in place of
 * "Japan-NTT DoCoMo Local-Daily 1GB-eSIM Carrier of 60 days", "南韓" in place of "South Korea".
 * The real ones (server/seoNames.ts) use the same helpers as the pages; the default
 * here leaves text as stored, which keeps this file free of other imports.
 */
export interface Namer {
  /** Display name for a plan, or null to use the stored name */
  plan(p: PlanRow): string | null;
  country(c: { id: string; name: string }): string;
}

export const RAW_NAMES: Namer = {
  plan: () => null,
  country: c => c.name || c.id,
};

// ---------- wording in each language ----------

const T = {
  "zh-TW": {
    inLanguage: "zh-HK",
    unlimited: "無限數據",
    days: (n: number) => `${n} 天`,
    sep: "，",
    listSep: "、",
    colon: "：",
    faq: "常見問題",
    home: "首頁",
    plans: "eSIM 方案",
    blog: "旅遊資訊",
    install: "安裝教學",
    navHome: "SIM uncle 主頁",
    navPlans: "所有 eSIM 方案",
    navTrack: "查詢訂單",
    navAbout: "關於我們",
    navPrivacy: "私隱政策",
    support: `客戶服務 WhatsApp：`,
    supportLangs: "（廣東話、普通話、英文）",
    email: "電郵：",
    otherLang: "English",
    orgDescription:
      "SIM uncle 提供全球 200+ 國家 eSIM 數據方案，無需換 SIM 卡，掃碼即用，港幣結算。",
    siteDescription: "全球 eSIM 即買即用，覆蓋 200+ 國家地區，無需換 SIM 卡。",
    homeHeading: "SIM uncle：全球 eSIM 即買即用",
    homeIntro: `SIM uncle（simuncle.com）是香港的旅遊 eSIM 網上商店，由 ${SITE.legalName} 營運，${SITE.foundingDate} 年成立，提供覆蓋 200+ 個國家及地區的 eSIM 數據方案。無需換 SIM 卡，掃描 QR Code 即可上網。`,
    homeFacts: [
      "付款後 QR Code 即時以電郵送達，無需等候寄件",
      "所有方案以港幣（HKD）結算",
      "支援 Visa、Mastercard、Apple Pay 及 Google Pay，付款由 Stripe 處理",
      "支援 4G/5G 網絡，設有單一國家、地區多國及全球方案",
      `客戶服務：WhatsApp ${SITE.whatsappDisplay}（廣東話、普通話、英文）或電郵 ${SITE.email}`,
    ],
    popular: "熱門目的地 eSIM",
    browseAll: "瀏覽所有 eSIM 方案",
    from: (n: number) => `由 HK$${n} 起`,
    fromSentence: (n: number) => `由 HK$${n} 起。`,
    catalogue: "eSIM 方案目錄",
    catalogueIntro:
      "瀏覽 SIM uncle 全球 eSIM 數據方案，涵蓋亞洲、歐洲、美洲、中東等 200+ 國家地區。可按地區、數據量、有效期篩選，即時購買即時啟用，港幣結算。",
    byDestination: "按目的地選擇",
    plansAndPrices: (dest: string) => `${dest} eSIM 方案及價錢（港幣）`,
    multiCountry: "（多國方案）",
    destEsim: (dest: string) => `${dest} eSIM`,
    data: (v: string) => `數據量：${v}`,
    validity: (n: number) => `有效期：${n} 天`,
    coverage: (v: string) => `覆蓋國家及地區：${v}`,
    andMore: (n: number) => ` 等 ${n} 個國家及地區`,
    price: (n: number) => `價錢：HK$${n}（港幣）`,
    delivery:
      "交付方式：付款後 QR Code 即時以電郵送達，掃碼啟用，無需換 SIM 卡",
    summaryData: (v: string) => `數據 ${v}`,
    summaryValidity: (n: number) => `有效期 ${n} 天`,
    summaryCoverage: (v: string) => `覆蓋 ${v}`,
    summaryFallback: "SIM uncle eSIM 數據方案",
    planFallback: "eSIM 方案",
    blogHeading: "旅遊 eSIM 資訊",
    blogIntro:
      "SIM uncle 旅遊資訊中心：eSIM 使用教學、各國網絡攻略及旅遊貼士。",
    author: "作者：SIM uncle",
    published: "發佈：",
    updated: "更新：",
    related: "相關 eSIM 方案",
    relatedLink: (dest: string) => `${dest} eSIM 方案及價錢`,
    installHeading: "如何安裝 eSIM（iPhone 及 Android）",
    installName: "如何安裝 eSIM",
    installSteps: [
      {
        name: "購買方案",
        text: "在 simuncle.com 選擇目的地及方案並完成付款。",
      },
      { name: "收取 QR Code", text: "付款後，包含 QR Code 的電郵會即時送達。" },
      { name: "新增 eSIM", text: "前往手機設定 > 流動數據 > 新增 eSIM。" },
      {
        name: "掃描 QR Code",
        text: "掃描電郵內的 QR Code，按指示完成設定即可啟用。",
      },
    ],
    installDevices:
      "大多數現代智能手機支援 eSIM，包括 iPhone XS 及以後型號、Samsung Galaxy S20 及以後、Google Pixel 3 及以後。",
  },
  en: {
    inLanguage: "en",
    unlimited: "Unlimited data",
    days: (n: number) => (n === 1 ? "1 day" : `${n} days`),
    sep: ", ",
    listSep: ", ",
    colon: ": ",
    faq: "Frequently asked questions",
    home: "Home",
    plans: "eSIM plans",
    blog: "Travel tips",
    install: "How to install",
    navHome: "SIM uncle home",
    navPlans: "All eSIM plans",
    navTrack: "Track an order",
    navAbout: "About us",
    navPrivacy: "Privacy policy",
    support: "Customer service on WhatsApp: ",
    supportLangs: " (Cantonese, Mandarin, English)",
    email: "Email: ",
    otherLang: "繁體中文",
    orgDescription:
      "SIM uncle sells eSIM data plans for 200+ countries and regions. No SIM swap, QR code activation, priced in Hong Kong dollars.",
    siteDescription:
      "Travel eSIMs for 200+ countries and regions, delivered instantly by QR code.",
    homeHeading: "SIM uncle: travel eSIMs, ready instantly",
    homeIntro: `SIM uncle (simuncle.com) is a Hong Kong online shop for travel eSIMs, run by ${SITE.legalName} and founded in ${SITE.foundingDate}. It sells eSIM data plans for 200+ countries and regions. No SIM card swap is needed: scan a QR code and you are online.`,
    homeFacts: [
      "The QR code is emailed straight after payment, with nothing to wait for in the post",
      "All plans are priced in Hong Kong dollars (HKD)",
      "Visa, Mastercard, Apple Pay and Google Pay are accepted; payments are processed by Stripe",
      "4G/5G networks, with single-country, regional and global plans",
      `Customer service: WhatsApp ${SITE.whatsappDisplay} (Cantonese, Mandarin, English) or email ${SITE.email}`,
    ],
    popular: "Popular destinations",
    browseAll: "Browse all eSIM plans",
    from: (n: number) => `from HK$${n}`,
    fromSentence: (n: number) => `From HK$${n}.`,
    catalogue: "eSIM plan catalogue",
    catalogueIntro:
      "Browse SIM uncle's eSIM data plans for 200+ countries and regions across Asia, Europe, the Americas and the Middle East. Filter by region, data size and validity. Buy and activate instantly, priced in Hong Kong dollars.",
    byDestination: "Choose by destination",
    plansAndPrices: (dest: string) => `${dest} eSIM plans and prices (HKD)`,
    multiCountry: " (multi-country plan)",
    destEsim: (dest: string) => `${dest} eSIM`,
    data: (v: string) => `Data: ${v}`,
    validity: (n: number) => `Validity: ${n === 1 ? "1 day" : `${n} days`}`,
    coverage: (v: string) => `Countries and regions covered: ${v}`,
    andMore: (n: number) => ` and more (${n} countries and regions in all)`,
    price: (n: number) => `Price: HK$${n} (Hong Kong dollars)`,
    delivery:
      "Delivery: the QR code is emailed straight after payment; scan it to activate, with no SIM card swap",
    summaryData: (v: string) => `${v} data`,
    summaryValidity: (n: number) =>
      `valid for ${n === 1 ? "1 day" : `${n} days`}`,
    summaryCoverage: (v: string) => `covers ${v}`,
    summaryFallback: "SIM uncle eSIM data plan",
    planFallback: "eSIM plan",
    blogHeading: "Travel eSIM tips",
    blogIntro:
      "SIM uncle's travel tips: eSIM guides, network advice by country and travel know-how.",
    author: "By SIM uncle",
    published: "Published: ",
    updated: "Updated: ",
    related: "Related eSIM plans",
    relatedLink: (dest: string) => `${dest} eSIM plans and prices`,
    installHeading: "How to install an eSIM (iPhone and Android)",
    installName: "How to install an eSIM",
    installSteps: [
      {
        name: "Buy a plan",
        text: "Choose a destination and plan on simuncle.com and pay.",
      },
      {
        name: "Get the QR code",
        text: "An email with the QR code arrives straight after payment.",
      },
      {
        name: "Add an eSIM",
        text: "On your phone, go to Settings > Mobile Data > Add eSIM.",
      },
      {
        name: "Scan the QR code",
        text: "Scan the QR code from the email and follow the steps to activate.",
      },
    ],
    installDevices:
      "Most modern smartphones support eSIM, including iPhone XS and later, Samsung Galaxy S20 and later, and Google Pixel 3 and later.",
  },
} as const;

// ---------- small helpers ----------

export function esc(s: unknown): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Plain text from a string that may hold HTML tags. */
export function stripTags(s: unknown): string {
  return String(s ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Same sum as the shop front and checkout: USD cost + markup, converted to whole HKD. */
export function toHkd(usdPrice: string | number, pricing: Pricing): number {
  const usd =
    typeof usdPrice === "number" ? usdPrice : parseFloat(String(usdPrice));
  if (!Number.isFinite(usd)) return 0;
  const withMarkup =
    pricing.markupPct > 0 ? usd * (1 + pricing.markupPct / 100) : usd;
  return Math.round(withMarkup * pricing.hkdRate);
}

/** "5GB", "500MB", "無限數據" / "Unlimited data", or "" when the amount is not known. */
export function planData(p: PlanRow, lang: SeoLang = "zh-TW"): string {
  const raw =
    p.dataAmount == null || p.dataAmount === ""
      ? NaN
      : parseFloat(String(p.dataAmount));
  if (Number.isFinite(raw) && raw < 0) return T[lang].unlimited;
  if (Number.isFinite(raw) && raw > 0) {
    const unit = p.dataUnit || "GB";
    // Suppliers store 500MB as 0.488GB; show it the way the plan is sold.
    if (unit.toUpperCase() === "GB" && raw < 1)
      return `${Math.round((raw * 1024) / 10) * 10}MB`;
    return `${raw}${unit}`;
  }
  if (/unlimited/i.test(p.name)) return T[lang].unlimited;
  const m = /(\d+(?:\.\d+)?)\s*(GB|MB|TB)\b/i.exec(p.name);
  return m ? `${m[1]}${m[2].toUpperCase()}` : "";
}

/** The admin's own name for the plan wins, then the shop's short name, then the supplier's. */
export function planName(
  p: PlanRow,
  namer: Namer = RAW_NAMES,
  lang: SeoLang = "zh-TW"
): string {
  return (
    p.customName ||
    namer.plan(p) ||
    p.name ||
    T[lang].planFallback
  ).trim();
}

function planCountries(p: PlanRow, namer: Namer): string[] {
  let arr: unknown = p.countries;
  if (typeof arr === "string") {
    try {
      arr = JSON.parse(arr);
    } catch {
      arr = [];
    }
  }
  if (!Array.isArray(arr)) return [];
  return arr
    .map(c => {
      if (!c || typeof c !== "object") return "";
      const { id, name } = c as { id?: unknown; name?: unknown };
      return namer.country({
        id: String(id ?? ""),
        name: String(name ?? id ?? ""),
      });
    })
    .filter(Boolean);
}

/** A link within the site that keeps the reader in the same language. */
function href(path: string, lang: SeoLang): string {
  return lang === "en" ? `${path}?lang=en` : path;
}

function absUrl(path: string, lang: SeoLang): string {
  const p = path === "/" ? "" : path;
  return lang === "en" ? `${BASE_URL}${p || "/"}?lang=en` : `${BASE_URL}${p}`;
}

function planPath(p: PlanRow): string {
  return `/products/${encodeProductSlug(p.productId)}`;
}

function iso(d: Date | null | undefined): string | undefined {
  return d instanceof Date && !Number.isNaN(d.getTime())
    ? d.toISOString()
    : undefined;
}

/**
 * Destination name without the marketing tail:
 * "日本 eSIM 推薦 2026" -> "日本"; "Best eSIM for Japan 2026" -> "Japan"; "Best Asia eSIM 2026" -> "Asia".
 */
export function destShortName(
  d: DestinationConfig,
  lang: SeoLang = "zh-TW"
): string {
  if (lang === "en") {
    const en = d.names.en ?? d.slug;
    const m =
      /^Best eSIM for (.+?)(?:\s+\d{4})?$/i.exec(en) ??
      /^Best (.+?) eSIM/i.exec(en);
    return (m ? m[1] : en).trim();
  }
  return (d.names["zh-TW"] ?? d.names.en ?? d.slug)
    .replace(/\s*eSIM.*$/i, "")
    .trim();
}

const WRAP_STYLE =
  "max-width:720px;margin:0 auto;padding:24px 16px;font-family:'Noto Sans TC',system-ui,sans-serif;color:#1f2937;line-height:1.7";

function footerHtml(
  lang: SeoLang,
  path: string,
  hasAlternate: boolean
): string {
  const t = T[lang];
  const other: SeoLang = lang === "en" ? "zh-TW" : "en";
  const links = [
    `<a href="${href("/", lang)}">${t.navHome}</a>`,
    `<a href="${href("/products", lang)}">${t.navPlans}</a>`,
    `<a href="${href("/how-to-install", lang)}">${t.install}</a>`,
    `<a href="${href("/blog", lang)}">${t.blog}</a>`,
    `<a href="/track-order">${t.navTrack}</a>`,
    `<a href="${href("/about", lang)}">${t.navAbout}</a>`,
    `<a href="/privacy">${t.navPrivacy}</a>`,
    hasAlternate
      ? `<a href="${esc(href(path, other))}" hreflang="${other}">${t.otherLang}</a>`
      : "",
  ].filter(Boolean);
  return (
    `<nav><p>${links.join(" · ")}</p>` +
    `<p>${t.support}<a href="${SITE.whatsappUrl}">${SITE.whatsappDisplay}</a>${t.supportLangs} · ${t.email}<a href="mailto:${SITE.email}">${SITE.email}</a></p></nav>`
  );
}

function faqHtml(faqs: { q: string; a: string }[], lang: SeoLang): string {
  if (faqs.length === 0) return "";
  return `<h2>${T[lang].faq}</h2>${faqs.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}`;
}

function faqJsonLd(faqs: { q: string; a: string }[]): object | null {
  if (faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(f => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

function breadcrumb(
  items: { name: string; path: string }[],
  lang: SeoLang
): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absUrl(it.path, lang),
    })),
  };
}

export function organizationJsonLd(lang: SeoLang = "zh-TW"): object {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${BASE_URL}/#organization`,
    name: SITE.name,
    alternateName: ["SIM uncle eSIM", "eSIM 叔叔", "SIMuncle"],
    legalName: SITE.legalName,
    email: SITE.email,
    url: BASE_URL,
    logo: SITE.logo,
    description: T[lang].orgDescription,
    foundingDate: SITE.foundingDate,
    areaServed: "Worldwide",
    address: {
      "@type": "PostalAddress",
      addressCountry: "HK",
      addressLocality: "Hong Kong",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: SITE.whatsappTel,
      email: SITE.email,
      url: SITE.whatsappUrl,
      availableLanguage: ["yue", "zh", "en"],
    },
  };
}

function planLine(
  p: PlanRow,
  pricing: Pricing,
  namer: Namer,
  lang: SeoLang
): string {
  const data = planData(p, lang);
  const days = Number(p.validityDays ?? 0);
  const price = toHkd(p.price, pricing);
  const bits = [
    data,
    days > 0 ? T[lang].days(days) : "",
    price > 0 ? `HK$${price}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return `<li><a href="${esc(href(planPath(p), lang))}">${esc(planName(p, namer, lang))}</a>${bits ? ` — ${esc(bits)}` : ""}</li>`;
}

function productJsonLd(
  p: PlanRow,
  pricing: Pricing,
  description: string,
  namer: Namer,
  lang: SeoLang
): object {
  const price = toHkd(p.price, pricing);
  const url = absUrl(planPath(p), lang);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: planName(p, namer, lang),
    description,
    url,
    brand: { "@type": "Brand", name: SITE.name },
    category: "eSIM",
    ...(price > 0
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "HKD",
            price: String(price),
            availability: "https://schema.org/InStock",
            url,
            seller: { "@id": `${BASE_URL}/#organization` },
          },
        }
      : {}),
  };
}

function truncate(s: string, max: number): string {
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
}

/** Assemble a page; the English version also gets its own title, description and heading. */
function page(
  lang: SeoLang,
  path: string,
  inner: string,
  jsonLd: object[],
  en: { title: string; description: string; h1: string },
  hasAlternate = true
): SeoPage {
  return {
    lang,
    path,
    jsonLd,
    bodyHtml: `<div id="seo-content" lang="${lang === "en" ? "en" : "zh-HK"}" style="${WRAP_STYLE}">${inner}${footerHtml(lang, path, hasAlternate)}</div>`,
    hasAlternate,
    ...(lang === "en"
      ? {
          meta: {
            title: truncate(en.title, 65),
            description: truncate(en.description, 158),
            h1: en.h1,
          },
        }
      : {}),
  };
}

// ---------- pages ----------

/** @param fromPrices cheapest plan per destination slug in HKD, where known */
export function buildHome(
  fromPrices: Record<string, number> = {},
  lang: SeoLang = "zh-TW"
): SeoPage {
  const t = T[lang];
  const faqs = homeFaqs(lang);
  const destLinks = DESTINATIONS.map(d => {
    const from = fromPrices[d.slug];
    return `<li><a href="${href(`/esim/${d.slug}`, lang)}">${esc(t.destEsim(destShortName(d, lang)))}</a>${from > 0 ? `${t.colon}${t.from(from)}` : ""}</li>`;
  }).join("");
  const inner =
    `<h2>${t.homeHeading}</h2>` +
    `<p>${esc(t.homeIntro)}</p>` +
    `<ul>${t.homeFacts.map(f => `<li>${esc(f)}</li>`).join("")}</ul>` +
    `<h2>${t.popular}</h2><ul>${destLinks}</ul>` +
    `<p><a href="${href("/products", lang)}">${t.browseAll}</a></p>` +
    faqHtml(faqs, lang);
  const jsonLd: object[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      name: SITE.name,
      url: BASE_URL,
      inLanguage: t.inLanguage,
      description: t.siteDescription,
      publisher: { "@id": `${BASE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${BASE_URL}/products?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    organizationJsonLd(lang),
  ];
  const faq = faqJsonLd(faqs);
  if (faq) jsonLd.push(faq);
  return page(lang, "/", inner, jsonLd, {
    title: "SIM uncle - Travel eSIM for 200+ Countries | HKD Pricing",
    description:
      "Buy travel eSIMs for 200+ countries and regions. No SIM swap: scan a QR code and connect. 4G/5G, priced in HKD, QR code emailed instantly.",
    h1: "Global eSIM, Ready Instantly",
  });
}

export function buildProductsIndex(lang: SeoLang = "zh-TW"): SeoPage {
  const t = T[lang];
  const destLinks = DESTINATIONS.map(
    d =>
      `<li><a href="${href(`/esim/${d.slug}`, lang)}">${esc(t.destEsim(destShortName(d, lang)))}</a>${t.colon}${esc(d.descriptions[lang] ?? d.descriptions.en ?? "")}</li>`
  ).join("");
  return page(
    lang,
    "/products",
    `<h2>${t.catalogue}</h2><p>${esc(t.catalogueIntro)}</p><h2>${t.byDestination}</h2><ul>${destLinks}</ul>`,
    [
      organizationJsonLd(lang),
      breadcrumb(
        [
          { name: t.home, path: "/" },
          { name: t.plans, path: "/products" },
        ],
        lang
      ),
    ],
    {
      title: "eSIM Plans for 200+ Countries | SIM uncle",
      description: t.catalogueIntro,
      h1: "eSIM Plans for 200+ Countries",
    }
  );
}

export function buildDestination(
  slug: string,
  plans: PlanRow[],
  pricing: Pricing,
  namer: Namer = RAW_NAMES,
  lang: SeoLang = "zh-TW"
): SeoPage | null {
  const d = DEST_MAP[slug];
  if (!d) return null;
  const t = T[lang];
  const title = d.names[lang] ?? d.names.en ?? slug;
  const description = d.descriptions[lang] ?? d.descriptions.en ?? "";
  const highlights = d.highlights[lang] ?? d.highlights.en ?? [];
  const faqs = destinationFaqs(d, lang);
  const shown = plans.slice(0, 9);
  const path = `/esim/${slug}`;
  const dest = destShortName(d, lang);

  // Cheapest of everything found, not only of the nine listed. On a country page the
  // nine are single-country plans first, so a cheaper plan left out of them covers
  // several countries; it is added to the list so the "from" price is one the reader can find.
  let cheapest: PlanRow | undefined;
  for (const p of plans) {
    const price = toHkd(p.price, pricing);
    if (price > 0 && (!cheapest || price < toHkd(cheapest.price, pricing)))
      cheapest = p;
  }
  const fromPrice = cheapest ? toHkd(cheapest.price, pricing) : 0;
  const cheapestExtra =
    cheapest && !shown.includes(cheapest)
      ? planLine(cheapest, pricing, namer, lang).replace(
          "</li>",
          `${t.multiCountry}</li>`
        )
      : "";

  const inner =
    `<h2>${esc(title)}</h2>` +
    `<p>${esc(description)}</p>` +
    (highlights.length > 0
      ? `<ul>${highlights.map(h => `<li>${esc(h)}</li>`).join("")}</ul>`
      : "") +
    (shown.length > 0
      ? `<h2>${esc(t.plansAndPrices(dest))}</h2>` +
        (fromPrice > 0 ? `<p>${t.fromSentence(fromPrice)}</p>` : "") +
        `<ul>${shown.map(p => planLine(p, pricing, namer, lang)).join("")}${cheapestExtra}</ul>`
      : "") +
    faqHtml(faqs, lang);

  const jsonLd: object[] = [
    organizationJsonLd(lang),
    breadcrumb(
      [
        { name: t.home, path: "/" },
        { name: t.plans, path: "/products" },
        { name: title, path },
      ],
      lang
    ),
  ];
  const faq = faqJsonLd(faqs);
  if (faq) jsonLd.push(faq);
  if (shown.length > 0) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: title,
      description,
      url: absUrl(path, lang),
      numberOfItems: shown.length,
      itemListElement: shown.map((p, i) => {
        const data = planData(p, lang);
        const days = Number(p.validityDays ?? 0);
        const { ["@context"]: _ctx, ...item } = productJsonLd(
          p,
          pricing,
          [data, days > 0 ? t.days(days) : "", t.destEsim(dest)]
            .filter(Boolean)
            .join(t.sep),
          namer,
          lang
        ) as Record<string, unknown>;
        return { "@type": "ListItem", position: i + 1, item };
      }),
    });
  }
  return page(lang, path, inner, jsonLd, {
    title: `${title} | SIM uncle`,
    description,
    h1: title,
  });
}

export function buildProduct(
  p: PlanRow,
  pricing: Pricing,
  namer: Namer = RAW_NAMES,
  lang: SeoLang = "zh-TW"
): SeoPage {
  const t = T[lang];
  const name = planName(p, namer, lang);
  const data = planData(p, lang);
  const days = Number(p.validityDays ?? 0);
  const price = toHkd(p.price, pricing);
  const countries = planCountries(p, namer);
  const countriesText =
    countries.length > 0
      ? countries.slice(0, 12).join(t.listSep) +
        (countries.length > 12 ? t.andMore(countries.length) : "")
      : "";
  // The supplier's text is English; the Chinese page prefers the admin's or translated text.
  const longSource =
    lang === "en"
      ? p.description
      : p.customDescription || p.descriptionZhTW || p.description;
  const longText = stripTags(longSource || "").slice(0, 1200);
  const summary =
    [
      data ? t.summaryData(data) : "",
      days > 0 ? t.summaryValidity(days) : "",
      countriesText ? t.summaryCoverage(countriesText) : "",
    ]
      .filter(Boolean)
      .join(t.sep) || t.summaryFallback;

  const rows = [
    data ? `<li>${esc(t.data(data))}</li>` : "",
    days > 0 ? `<li>${esc(t.validity(days))}</li>` : "",
    countriesText ? `<li>${esc(t.coverage(countriesText))}</li>` : "",
    price > 0 ? `<li>${t.price(price)}</li>` : "",
    `<li>${t.delivery}</li>`,
  ].join("");

  return page(
    lang,
    planPath(p),
    `<h2>${esc(name)}</h2><ul>${rows}</ul>${longText ? `<p>${esc(longText)}</p>` : ""}`,
    [
      organizationJsonLd(lang),
      breadcrumb(
        [
          { name: t.home, path: "/" },
          { name: t.plans, path: "/products" },
          { name, path: planPath(p) },
        ],
        lang
      ),
      productJsonLd(p, pricing, summary, namer, lang),
    ],
    {
      title: `${name} | SIM uncle eSIM`,
      description: `${name}: ${summary}. Priced in HKD, QR code emailed instantly, no SIM swap.`,
      h1: name,
    }
  );
}

export function buildBlogIndex(
  articles: ArticleRow[],
  lang: SeoLang = "zh-TW"
): SeoPage {
  const t = T[lang];
  const items = articles
    .filter(a => a.title)
    .map(
      a =>
        `<li><a href="${esc(href(`/blog/${a.slug}`, lang))}">${esc(a.title)}</a>${a.excerpt ? `<br>${esc(stripTags(a.excerpt).slice(0, 200))}` : ""}</li>`
    )
    .join("");
  return page(
    lang,
    "/blog",
    `<h2>${t.blogHeading}</h2><p>${t.blogIntro}</p>${items ? `<ul>${items}</ul>` : ""}`,
    [
      organizationJsonLd(lang),
      breadcrumb(
        [
          { name: t.home, path: "/" },
          { name: t.blog, path: "/blog" },
        ],
        lang
      ),
    ],
    {
      title: "Travel Tips & eSIM Guides | SIM uncle",
      description: t.blogIntro,
      h1: "Travel Tips & eSIM Guides",
    }
  );
}

/** Destination pages whose place name appears in an article title, e.g. "日本" -> /esim/japan. */
function relatedDestinations(
  title: string,
  lang: SeoLang
): DestinationConfig[] {
  const lower = title.toLowerCase();
  return DESTINATIONS.filter(d => {
    const name = destShortName(d, lang);
    if (!name) return false;
    if (lang !== "en") return title.includes(name);
    // English names are matched as whole words, so "UK" does not match "Ukraine".
    const escaped = name.toLowerCase().replace(/[^a-z0-9 ]/g, "");
    return (
      escaped.length > 0 && new RegExp("\\b" + escaped + "\\b").test(lower)
    );
  }).slice(0, 4);
}

export function buildArticle(
  a: ArticleRow,
  lang: SeoLang = "zh-TW"
): SeoPage | null {
  if (!a.title) return null;
  const t = T[lang];
  const path = `/blog/${a.slug}`;
  const published = iso(a.publishedAt);
  const modified = iso(a.updatedAt) ?? published;
  const excerpt = stripTags(a.excerpt).slice(0, 300);
  const related = relatedDestinations(a.title, lang);
  const byline =
    t.author +
    (published
      ? ` · ${t.published}<time datetime="${published}">${published.slice(0, 10)}</time>`
      : "") +
    (modified && modified !== published
      ? ` · ${t.updated}<time datetime="${modified}">${modified.slice(0, 10)}</time>`
      : "");
  return page(
    lang,
    path,
    `<article><h2>${esc(a.title)}</h2><p>${byline}</p>` +
      // Article HTML is written in the admin area and is already shown as-is by the page itself.
      (a.contentHtml || (excerpt ? `<p>${esc(excerpt)}</p>` : "")) +
      `</article>` +
      (related.length > 0
        ? `<h2>${t.related}</h2><ul>${related.map(d => `<li><a href="${href(`/esim/${d.slug}`, lang)}">${esc(t.relatedLink(destShortName(d, lang)))}</a></li>`).join("")}</ul>`
        : ""),
    [
      organizationJsonLd(lang),
      breadcrumb(
        [
          { name: t.home, path: "/" },
          { name: t.blog, path: "/blog" },
          { name: a.title, path },
        ],
        lang
      ),
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: a.title,
        ...(excerpt ? { description: excerpt } : {}),
        ...(a.coverImage ? { image: a.coverImage } : {}),
        ...(published ? { datePublished: published } : {}),
        ...(modified ? { dateModified: modified } : {}),
        inLanguage: t.inLanguage,
        mainEntityOfPage: absUrl(path, lang),
        author: { "@id": `${BASE_URL}/#organization` },
        publisher: { "@id": `${BASE_URL}/#organization` },
      },
    ],
    {
      title: `${a.title} | SIM uncle`,
      description: excerpt || t.blogIntro,
      h1: a.title,
    },
    a.hasAlternate ?? false
  );
}

export function buildAbout(lang: SeoLang = "zh-TW"): SeoPage {
  const t = T[lang];
  const c = ABOUT[lang];
  return page(
    lang,
    "/about",
    `<h2>${esc(c.title)}</h2><p>${esc(c.intro)}</p>` +
      c.sections
        .map(
          sec =>
            `<h3>${esc(sec.heading)}</h3>${sec.body.map(b => `<p>${esc(b)}</p>`).join("")}`
        )
        .join(""),
    [
      organizationJsonLd(lang),
      breadcrumb(
        [
          { name: t.home, path: "/" },
          { name: c.title, path: "/about" },
        ],
        lang
      ),
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: c.title,
        url: absUrl("/about", lang),
        inLanguage: t.inLanguage,
        about: { "@id": `${BASE_URL}/#organization` },
      },
    ],
    {
      title: "About SIM uncle | Hong Kong Travel eSIM Shop",
      description: c.intro,
      h1: c.title,
    }
  );
}

export function buildHowToInstall(lang: SeoLang = "zh-TW"): SeoPage {
  const t = T[lang];
  return page(
    lang,
    "/how-to-install",
    `<h2>${t.installHeading}</h2>` +
      `<ol>${t.installSteps.map(s => `<li><strong>${esc(s.name)}</strong>${t.colon}${esc(s.text)}</li>`).join("")}</ol>` +
      `<p>${t.installDevices}</p>`,
    [
      organizationJsonLd(lang),
      breadcrumb(
        [
          { name: t.home, path: "/" },
          { name: t.install, path: "/how-to-install" },
        ],
        lang
      ),
      {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: t.installName,
        step: t.installSteps.map((s, i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name: s.name,
          text: s.text,
        })),
      },
    ],
    {
      title: "How to Install an eSIM | iPhone & Android | SIM uncle",
      description:
        "Step-by-step guide to installing an eSIM on iPhone and Android: buy a plan, get the QR code by email, add an eSIM in settings and scan.",
      h1: "How to Install Your eSIM",
    }
  );
}

// ---------- writing a page into the HTML shell ----------

/** JSON for a <script> tag: "<" is escaped so the text can never close the tag early. */
function jsonForScript(obj: object): string {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

/** Address of a page in one language, for <link rel="alternate"> and the canonical link. */
export function pageUrl(path: string, lang: SeoLang): string {
  return absUrl(path, lang);
}

/**
 * Put a page's structured data in <head> and its text inside #root.
 * The scripts carry data-ssr-jsonld so the app can remove them once it adds its own
 * (client/src/components/SEO.tsx); otherwise search engines would see each one twice.
 * Pages that exist in both languages also tell search engines where the other one is.
 */
export function injectSeoPage(html: string, seoPage: SeoPage): string {
  let out = html;
  const head: string[] = [];
  if (seoPage.hasAlternate) {
    head.push(
      `    <link rel="alternate" hreflang="zh-Hant" href="${esc(pageUrl(seoPage.path, "zh-TW"))}" />`,
      `    <link rel="alternate" hreflang="en" href="${esc(pageUrl(seoPage.path, "en"))}" />`,
      `    <link rel="alternate" hreflang="x-default" href="${esc(pageUrl(seoPage.path, "zh-TW"))}" />`
    );
  }
  for (const o of seoPage.jsonLd) {
    head.push(
      `    <script type="application/ld+json" data-ssr-jsonld>${jsonForScript(o)}</script>`
    );
  }
  if (head.length > 0) {
    // Function replacers: the text holds "$" (HK$28), which a string replacement would misread.
    out = out.replace("</head>", () => `${head.join("\n")}\n  </head>`);
  }
  if (seoPage.lang === "en") {
    out = out.replace(/<html lang="[^"]*"/, () => `<html lang="en"`);
  }
  if (seoPage.bodyHtml) {
    out = out.replace(
      /<div id="root">\s*<\/div>/,
      () => `<div id="root">${seoPage.bodyHtml}</div>`
    );
  }
  return out;
}
