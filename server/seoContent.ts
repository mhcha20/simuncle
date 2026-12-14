/**
 * Text and structured data that the server writes into the HTML it sends.
 *
 * The site is a single-page React app: without this, the HTML a crawler receives
 * holds a title, a description and an empty <div id="root">. Search engines that
 * run JavaScript cope; most AI crawlers (GPTBot, ClaudeBot, PerplexityBot...) do
 * not run it, so they saw no plans, prices, FAQs or articles.
 *
 * Everything here is the same information the page shows once React has loaded,
 * in the site's six languages: Traditional Chinese at the plain address, the others
 * at the same address with ?lang=zh-CN, en, ja, ko or th. React replaces the contents
 * of #root when it starts, so visitors see the normal app.
 *
 * This file only builds strings from data handed to it (no database, no network),
 * which keeps it easy to test. server/seoPage.ts fetches the data. The wording for
 * each language is in server/seoWords.ts.
 */
import { ABOUT } from "../shared/aboutContent";
import {
  DEST_MAP,
  DESTINATIONS,
  destinationFaqs,
  destinationHighlights,
  type DestinationConfig,
} from "../shared/destinations";
import { homeFaqs, SITE } from "../shared/siteFacts";
import { encodeProductSlug } from "../shared/productSlug";
import { HREFLANG, SEO_LANGS, WORDS, type SeoLang } from "./seoWords";

export { SEO_LANGS, type SeoLang } from "./seoWords";

const BASE_URL = SITE.url;
const DEFAULT_LANG: SeoLang = "zh-TW";

export function isSeoLang(v: unknown): v is SeoLang {
  return typeof v === "string" && (SEO_LANGS as readonly string[]).includes(v);
}

export interface SeoPage {
  lang: SeoLang;
  /** Page path without the language, e.g. "/esim/japan" */
  path: string;
  /** schema.org objects, written as <script type="application/ld+json"> in <head> */
  jsonLd: object[];
  /** HTML placed inside <div id="root"> until React starts */
  bodyHtml: string;
  /** Title, description and hidden heading for versions other than the default (set elsewhere for it) */
  meta?: { title: string; description: string; h1: string };
  /** Every language this page exists in, this one included */
  langs: readonly SeoLang[];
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
  descriptionZhCN?: string | null;
  descriptionJa?: string | null;
  descriptionKo?: string | null;
  descriptionTh?: string | null;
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
  /** Languages the article has a title in; defaults to the one being written */
  langs?: readonly SeoLang[];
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
export function planData(p: PlanRow, lang: SeoLang = DEFAULT_LANG): string {
  const raw =
    p.dataAmount == null || p.dataAmount === ""
      ? NaN
      : parseFloat(String(p.dataAmount));
  if (Number.isFinite(raw) && raw < 0) return WORDS[lang].unlimited;
  if (Number.isFinite(raw) && raw > 0) {
    const unit = p.dataUnit || "GB";
    // Suppliers store 500MB as 0.488GB; show it the way the plan is sold.
    if (unit.toUpperCase() === "GB" && raw < 1)
      return `${Math.round((raw * 1024) / 10) * 10}MB`;
    return `${raw}${unit}`;
  }
  if (/unlimited/i.test(p.name)) return WORDS[lang].unlimited;
  const m = /(\d+(?:\.\d+)?)\s*(GB|MB|TB)\b/i.exec(p.name);
  return m ? `${m[1]}${m[2].toUpperCase()}` : "";
}

/** The admin's own name for the plan wins, then the shop's short name, then the supplier's. */
export function planName(
  p: PlanRow,
  namer: Namer = RAW_NAMES,
  lang: SeoLang = DEFAULT_LANG
): string {
  return (
    p.customName ||
    namer.plan(p) ||
    p.name ||
    WORDS[lang].planFallback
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
  return lang === DEFAULT_LANG ? path : `${path}?lang=${lang}`;
}

function absUrl(path: string, lang: SeoLang): string {
  const p = path === "/" ? "" : path;
  return lang === DEFAULT_LANG
    ? `${BASE_URL}${p}`
    : `${BASE_URL}${p || "/"}?lang=${lang}`;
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
 * Destination name without the marketing tail, from the page title in that language:
 * "日本 eSIM 推薦 2026" -> "日本"; "Best eSIM for Japan 2026" -> "Japan"; "Best Asia eSIM 2026" -> "Asia";
 * "日本eSIM おすすめ 2026" -> "日本"; "eSIM ญี่ปุ่น แนะนำ 2026" -> "ญี่ปุ่น".
 */
export function destShortName(
  d: DestinationConfig,
  lang: SeoLang = DEFAULT_LANG
): string {
  const full = d.names[lang] ?? d.names.en ?? d.slug;
  if (lang === "en") {
    const m =
      /^Best eSIM for (.+?)(?:\s+\d{4})?$/i.exec(full) ??
      /^Best (.+?) eSIM/i.exec(full);
    return (m ? m[1] : full).trim();
  }
  if (lang === "th") {
    const m = /^eSIM\s+(.+?)\s+แนะนำ/.exec(full);
    return (m ? m[1] : full).trim();
  }
  return full.replace(/\s*eSIM.*$/i, "").trim();
}

/** The plan's description in the page's language, where the shop has one. */
function planDescription(p: PlanRow, lang: SeoLang): string {
  const own: Record<SeoLang, string | null | undefined> = {
    // The admin's own text and the supplier's fallback are only used on the default page.
    "zh-TW": p.customDescription || p.descriptionZhTW || p.description,
    "zh-CN": p.descriptionZhCN,
    en: p.description,
    ja: p.descriptionJa,
    ko: p.descriptionKo,
    th: p.descriptionTh,
  };
  return stripTags(own[lang] || "").slice(0, 1200);
}

const WRAP_STYLE =
  "max-width:720px;margin:0 auto;padding:24px 16px;font-family:'Noto Sans TC',system-ui,sans-serif;color:#1f2937;line-height:1.7";

function footerHtml(
  lang: SeoLang,
  path: string,
  langs: readonly SeoLang[]
): string {
  const t = WORDS[lang];
  const links = [
    `<a href="${href("/", lang)}">${t.navHome}</a>`,
    `<a href="${href("/products", lang)}">${t.navPlans}</a>`,
    `<a href="${href("/how-to-install", lang)}">${t.install}</a>`,
    `<a href="${href("/blog", lang)}">${t.blog}</a>`,
    `<a href="/track-order">${t.navTrack}</a>`,
    `<a href="${href("/about", lang)}">${t.navAbout}</a>`,
    `<a href="/privacy">${t.navPrivacy}</a>`,
  ];
  // The same page in its other languages, each named in that language.
  const others = langs
    .filter(l => l !== lang)
    .map(
      l =>
        `<a href="${esc(href(path, l))}" hreflang="${l}">${WORDS[l].languageName}</a>`
    );
  return (
    `<nav><p>${links.join(" · ")}</p>` +
    (others.length > 0 ? `<p>${others.join(" · ")}</p>` : "") +
    `<p>${t.support}<a href="${SITE.whatsappUrl}">${SITE.whatsappDisplay}</a>${t.supportLangs} · ${t.email}<a href="mailto:${SITE.email}">${SITE.email}</a></p></nav>`
  );
}

function faqHtml(faqs: { q: string; a: string }[], lang: SeoLang): string {
  if (faqs.length === 0) return "";
  return `<h2>${WORDS[lang].faq}</h2>${faqs.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}`;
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

export function organizationJsonLd(lang: SeoLang = DEFAULT_LANG): object {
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
    description: WORDS[lang].orgDescription,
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
    days > 0 ? WORDS[lang].days(days) : "",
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

/** Assemble a page; versions other than the default also get their own title, description and heading. */
function page(
  lang: SeoLang,
  path: string,
  inner: string,
  jsonLd: object[],
  meta: { title: string; description: string; h1: string },
  langs: readonly SeoLang[] = SEO_LANGS
): SeoPage {
  return {
    lang,
    path,
    jsonLd,
    bodyHtml: `<div id="seo-content" lang="${HREFLANG[lang]}" style="${WRAP_STYLE}">${inner}${footerHtml(lang, path, langs)}</div>`,
    langs,
    ...(lang === DEFAULT_LANG
      ? {}
      : {
          meta: {
            title: truncate(meta.title, 65),
            description: truncate(meta.description, 158),
            h1: meta.h1,
          },
        }),
  };
}

// ---------- pages ----------

/** @param fromPrices cheapest plan per destination slug in HKD, where known */
export function buildHome(
  fromPrices: Record<string, number> = {},
  lang: SeoLang = DEFAULT_LANG
): SeoPage {
  const t = WORDS[lang];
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
    title: t.homeTitle,
    description: t.homeDescription,
    h1: t.homeHeading,
  });
}

export function buildProductsIndex(lang: SeoLang = DEFAULT_LANG): SeoPage {
  const t = WORDS[lang];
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
      title: `${t.catalogue} | SIM uncle`,
      description: t.catalogueIntro,
      h1: t.catalogue,
    }
  );
}

export function buildDestination(
  slug: string,
  plans: PlanRow[],
  pricing: Pricing,
  namer: Namer = RAW_NAMES,
  lang: SeoLang = DEFAULT_LANG
): SeoPage | null {
  const d = DEST_MAP[slug];
  if (!d) return null;
  const t = WORDS[lang];
  const title = d.names[lang] ?? d.names.en ?? slug;
  const description = d.descriptions[lang] ?? d.descriptions.en ?? "";
  const highlights = destinationHighlights(d, lang);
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
  lang: SeoLang = DEFAULT_LANG
): SeoPage {
  const t = WORDS[lang];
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
  const longText = planDescription(p, lang);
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
      description: t.productDescription(name, summary),
      h1: name,
    }
  );
}

export function buildBlogIndex(
  articles: ArticleRow[],
  lang: SeoLang = DEFAULT_LANG
): SeoPage {
  const t = WORDS[lang];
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
      title: `${t.blogHeading} | SIM uncle`,
      description: t.blogIntro,
      h1: t.blogHeading,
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
  lang: SeoLang = DEFAULT_LANG
): SeoPage | null {
  if (!a.title) return null;
  const t = WORDS[lang];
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
  // Only the languages the article was written or translated in are advertised.
  const langs = a.langs && a.langs.includes(lang) ? a.langs : [lang];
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
    langs
  );
}

export function buildAbout(lang: SeoLang = DEFAULT_LANG): SeoPage {
  const t = WORDS[lang];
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
      title: `${c.title} | ${t.aboutTitleTail}`,
      description: c.intro,
      h1: c.title,
    }
  );
}

export function buildHowToInstall(lang: SeoLang = DEFAULT_LANG): SeoPage {
  const t = WORDS[lang];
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
      title: `${t.installHeading} | SIM uncle`,
      description: t.installDescription,
      h1: t.installName,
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
 * A page that exists in several languages also tells search engines where each one is.
 */
export function injectSeoPage(html: string, seoPage: SeoPage): string {
  let out = html;
  const head: string[] = [];
  if (seoPage.langs.length > 1) {
    for (const l of seoPage.langs) {
      head.push(
        `    <link rel="alternate" hreflang="${HREFLANG[l]}" href="${esc(pageUrl(seoPage.path, l))}" />`
      );
    }
    const fallback = seoPage.langs.includes(DEFAULT_LANG)
      ? DEFAULT_LANG
      : seoPage.langs[0];
    head.push(
      `    <link rel="alternate" hreflang="x-default" href="${esc(pageUrl(seoPage.path, fallback))}" />`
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
  if (seoPage.lang !== DEFAULT_LANG) {
    out = out.replace(
      /<html lang="[^"]*"/,
      () => `<html lang="${seoPage.lang}"`
    );
  }
  if (seoPage.bodyHtml) {
    out = out.replace(
      /<div id="root">\s*<\/div>/,
      () => `<div id="root">${seoPage.bodyHtml}</div>`
    );
  }
  return out;
}
