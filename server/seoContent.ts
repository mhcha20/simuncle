/**
 * Text and structured data that the server writes into the HTML it sends.
 *
 * The site is a single-page React app: without this, the HTML a crawler receives
 * holds a title, a description and an empty <div id="root">. Search engines that
 * run JavaScript cope; most AI crawlers (GPTBot, ClaudeBot, PerplexityBot...) do
 * not run it, so they saw no plans, prices, FAQs or articles.
 *
 * Everything here is the same information the page shows once React has loaded,
 * in Traditional Chinese (the language of the HTML shell). React replaces the
 * contents of #root when it starts, so visitors see the normal app.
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

export interface SeoPage {
  /** schema.org objects, written as <script type="application/ld+json"> in <head> */
  jsonLd: object[];
  /** HTML placed inside <div id="root"> until React starts */
  bodyHtml: string;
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
  description?: string | null;
  descriptionZhTW?: string | null;
  customDescription?: string | null;
}

export interface ArticleRow {
  slug: string;
  titleZhTW?: string | null;
  excerptZhTW?: string | null;
  contentHtml?: string | null;
  coverImage?: string | null;
  publishedAt?: Date | null;
  updatedAt?: Date | null;
}

/**
 * Turns supplier wording into what the shop shows: "日本 7天 5GB" in place of
 * "Japan-NTT DoCoMo Local-Daily 1GB-eSIM Carrier of 60 days", "南韓" in place of "South Korea".
 * The real one (server/seoNames.ts) uses the same helpers as the pages; the default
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

/** "5GB", "500MB", "無限數據", or "" when the amount is not known. */
export function planData(p: PlanRow): string {
  const raw =
    p.dataAmount == null || p.dataAmount === ""
      ? NaN
      : parseFloat(String(p.dataAmount));
  if (Number.isFinite(raw) && raw < 0) return "無限數據";
  if (Number.isFinite(raw) && raw > 0) {
    const unit = p.dataUnit || "GB";
    // Suppliers store 500MB as 0.488GB; show it the way the plan is sold.
    if (unit.toUpperCase() === "GB" && raw < 1)
      return `${Math.round((raw * 1024) / 10) * 10}MB`;
    return `${raw}${unit}`;
  }
  if (/unlimited/i.test(p.name)) return "無限數據";
  const m = /(\d+(?:\.\d+)?)\s*(GB|MB|TB)\b/i.exec(p.name);
  return m ? `${m[1]}${m[2].toUpperCase()}` : "";
}

/** The admin's own name for the plan wins, then the shop's short name, then the supplier's. */
export function planName(p: PlanRow, namer: Namer = RAW_NAMES): string {
  return (p.customName || namer.plan(p) || p.name || "eSIM 方案").trim();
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

function planUrl(p: PlanRow): string {
  return `/products/${encodeProductSlug(p.productId)}`;
}

function iso(d: Date | null | undefined): string | undefined {
  return d instanceof Date && !Number.isNaN(d.getTime())
    ? d.toISOString()
    : undefined;
}

/** Destination name without the "eSIM 推薦 2026" tail: "日本 eSIM 推薦 2026" -> "日本". */
function destShortName(d: DestinationConfig): string {
  return (d.names["zh-TW"] ?? d.names.en ?? d.slug)
    .replace(/\s*eSIM.*$/i, "")
    .trim();
}

const WRAP_STYLE =
  "max-width:720px;margin:0 auto;padding:24px 16px;font-family:'Noto Sans TC',system-ui,sans-serif;color:#1f2937;line-height:1.7";

function wrap(inner: string): string {
  return `<div id="seo-content" style="${WRAP_STYLE}">${inner}${footerHtml()}</div>`;
}

function footerHtml(): string {
  return (
    `<nav><p><a href="/">SIM uncle 主頁</a> · <a href="/products">所有 eSIM 方案</a> · <a href="/how-to-install">安裝教學</a> · <a href="/blog">旅遊資訊</a> · <a href="/track-order">查詢訂單</a> · <a href="/about">關於我們</a> · <a href="/privacy">私隱政策</a></p>` +
    `<p>客戶服務 WhatsApp：<a href="${SITE.whatsappUrl}">${SITE.whatsappDisplay}</a>（廣東話、普通話、英文） · 電郵：<a href="mailto:${SITE.email}">${SITE.email}</a></p></nav>`
  );
}

function faqHtml(faqs: { q: string; a: string }[]): string {
  if (faqs.length === 0) return "";
  return `<h2>常見問題</h2>${faqs.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}`;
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

function breadcrumb(items: { name: string; path: string }[]): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${BASE_URL}${it.path === "/" ? "" : it.path}`,
    })),
  };
}

export function organizationJsonLd(): object {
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
    description:
      "SIM uncle 提供全球 200+ 國家 eSIM 數據方案，無需換 SIM 卡，掃碼即用，港幣結算。",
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

function planLine(p: PlanRow, pricing: Pricing, namer: Namer): string {
  const data = planData(p);
  const days = Number(p.validityDays ?? 0);
  const price = toHkd(p.price, pricing);
  const bits = [
    data,
    days > 0 ? `${days} 天` : "",
    price > 0 ? `HK$${price}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return `<li><a href="${esc(planUrl(p))}">${esc(planName(p, namer))}</a>${bits ? ` — ${esc(bits)}` : ""}</li>`;
}

function productJsonLd(
  p: PlanRow,
  pricing: Pricing,
  description: string,
  namer: Namer
): object {
  const price = toHkd(p.price, pricing);
  const url = `${BASE_URL}${planUrl(p)}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: planName(p, namer),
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

// ---------- pages ----------

/** @param fromPrices cheapest plan per destination slug in HKD, where known */
export function buildHome(fromPrices: Record<string, number> = {}): SeoPage {
  const faqs = homeFaqs("zh-TW");
  const destLinks = DESTINATIONS.map(d => {
    const from = fromPrices[d.slug];
    return `<li><a href="/esim/${d.slug}">${esc(destShortName(d))} eSIM</a>${from > 0 ? `：由 HK$${from} 起` : ""}</li>`;
  }).join("");
  const body = wrap(
    `<h2>SIM uncle：全球 eSIM 即買即用</h2>` +
      `<p>SIM uncle（simuncle.com）是香港的旅遊 eSIM 網上商店，由 ${SITE.legalName} 營運，${SITE.foundingDate} 年成立，提供覆蓋 200+ 個國家及地區的 eSIM 數據方案。無需換 SIM 卡，掃描 QR Code 即可上網。</p>` +
      `<ul>` +
      `<li>付款後 QR Code 即時以電郵送達，無需等候寄件</li>` +
      `<li>所有方案以港幣（HKD）結算</li>` +
      `<li>支援 Visa、Mastercard、Apple Pay 及 Google Pay，付款由 Stripe 處理</li>` +
      `<li>支援 4G/5G 網絡，設有單一國家、地區多國及全球方案</li>` +
      `<li>客戶服務：WhatsApp ${SITE.whatsappDisplay}（廣東話、普通話、英文）或電郵 ${SITE.email}</li>` +
      `</ul>` +
      `<h2>熱門目的地 eSIM</h2><ul>${destLinks}</ul>` +
      `<p><a href="/products">瀏覽所有 eSIM 方案</a></p>` +
      faqHtml(faqs)
  );
  const jsonLd: object[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      name: SITE.name,
      url: BASE_URL,
      inLanguage: "zh-HK",
      description: "全球 eSIM 即買即用，覆蓋 200+ 國家地區，無需換 SIM 卡。",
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
    organizationJsonLd(),
  ];
  const faq = faqJsonLd(faqs);
  if (faq) jsonLd.push(faq);
  return { jsonLd, bodyHtml: body };
}

export function buildProductsIndex(): SeoPage {
  const destLinks = DESTINATIONS.map(
    d =>
      `<li><a href="/esim/${d.slug}">${esc(destShortName(d))} eSIM</a>：${esc(d.descriptions["zh-TW"] ?? d.descriptions.en ?? "")}</li>`
  ).join("");
  return {
    jsonLd: [
      organizationJsonLd(),
      breadcrumb([
        { name: "首頁", path: "/" },
        { name: "eSIM 方案", path: "/products" },
      ]),
    ],
    bodyHtml: wrap(
      `<h2>eSIM 方案目錄</h2>` +
        `<p>瀏覽 SIM uncle 全球 eSIM 數據方案，涵蓋亞洲、歐洲、美洲、中東等 200+ 國家地區。可按地區、數據量、有效期篩選，即時購買即時啟用，港幣結算。</p>` +
        `<h2>按目的地選擇</h2><ul>${destLinks}</ul>`
    ),
  };
}

export function buildDestination(
  slug: string,
  plans: PlanRow[],
  pricing: Pricing,
  namer: Namer = RAW_NAMES
): SeoPage | null {
  const d = DEST_MAP[slug];
  if (!d) return null;
  const title = d.names["zh-TW"] ?? d.names.en ?? slug;
  const description = d.descriptions["zh-TW"] ?? d.descriptions.en ?? "";
  const highlights = d.highlights["zh-TW"] ?? d.highlights.en ?? [];
  const faqs = destinationFaqs(d, "zh-TW");
  const shown = plans.slice(0, 9);
  const path = `/esim/${slug}`;

  // Cheapest of everything found, not only of the nine listed. On a country page the
  // nine are single-country plans first, so a cheaper plan left out of them covers
  // several countries; it is added to the list so the "from" price is one the reader can find.
  let cheapest: PlanRow | undefined;
  for (const p of plans) {
    const price = toHkd(p.price, pricing);
    if (price > 0 && (!cheapest || price < toHkd(cheapest.price, pricing))) {
      cheapest = p;
    }
  }
  const fromPrice = cheapest ? toHkd(cheapest.price, pricing) : 0;
  const cheapestExtra =
    cheapest && !shown.includes(cheapest)
      ? planLine(cheapest, pricing, namer).replace("</li>", "（多國方案）</li>")
      : "";

  const body = wrap(
    `<h2>${esc(title)}</h2>` +
      `<p>${esc(description)}</p>` +
      (highlights.length > 0
        ? `<ul>${highlights.map(h => `<li>${esc(h)}</li>`).join("")}</ul>`
        : "") +
      (shown.length > 0
        ? `<h2>${esc(destShortName(d))} eSIM 方案及價錢（港幣）</h2>` +
          (fromPrice > 0 ? `<p>由 HK$${fromPrice} 起。</p>` : "") +
          `<ul>${shown.map(p => planLine(p, pricing, namer)).join("")}${cheapestExtra}</ul>`
        : "") +
      faqHtml(faqs)
  );

  const jsonLd: object[] = [
    organizationJsonLd(),
    breadcrumb([
      { name: "首頁", path: "/" },
      { name: "eSIM 方案", path: "/products" },
      { name: title, path },
    ]),
  ];
  const faq = faqJsonLd(faqs);
  if (faq) jsonLd.push(faq);
  if (shown.length > 0) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: title,
      description,
      url: `${BASE_URL}${path}`,
      numberOfItems: shown.length,
      itemListElement: shown.map((p, i) => {
        const data = planData(p);
        const days = Number(p.validityDays ?? 0);
        const { ["@context"]: _ctx, ...item } = productJsonLd(
          p,
          pricing,
          [data, days > 0 ? `${days} 天` : "", `${destShortName(d)} eSIM`]
            .filter(Boolean)
            .join("，"),
          namer
        ) as Record<string, unknown>;
        return { "@type": "ListItem", position: i + 1, item };
      }),
    });
  }
  return { jsonLd, bodyHtml: body };
}

export function buildProduct(
  p: PlanRow,
  pricing: Pricing,
  namer: Namer = RAW_NAMES
): SeoPage {
  const name = planName(p, namer);
  const data = planData(p);
  const days = Number(p.validityDays ?? 0);
  const price = toHkd(p.price, pricing);
  const countries = planCountries(p, namer);
  const countriesText =
    countries.length > 0
      ? countries.slice(0, 12).join("、") +
        (countries.length > 12 ? ` 等 ${countries.length} 個國家及地區` : "")
      : "";
  const longText = stripTags(
    p.customDescription || p.descriptionZhTW || p.description || ""
  ).slice(0, 1200);
  const summary =
    [
      data ? `數據 ${data}` : "",
      days > 0 ? `有效期 ${days} 天` : "",
      countriesText ? `覆蓋 ${countriesText}` : "",
    ]
      .filter(Boolean)
      .join("，") || "SIM uncle eSIM 數據方案";

  const rows = [
    data ? `<li>數據量：${esc(data)}</li>` : "",
    days > 0 ? `<li>有效期：${days} 天</li>` : "",
    countriesText ? `<li>覆蓋國家及地區：${esc(countriesText)}</li>` : "",
    price > 0 ? `<li>價錢：HK$${price}（港幣）</li>` : "",
    `<li>交付方式：付款後 QR Code 即時以電郵送達，掃碼啟用，無需換 SIM 卡</li>`,
  ].join("");

  return {
    jsonLd: [
      organizationJsonLd(),
      breadcrumb([
        { name: "首頁", path: "/" },
        { name: "eSIM 方案", path: "/products" },
        { name, path: planUrl(p) },
      ]),
      productJsonLd(p, pricing, summary, namer),
    ],
    bodyHtml: wrap(
      `<h2>${esc(name)}</h2><ul>${rows}</ul>${longText ? `<p>${esc(longText)}</p>` : ""}`
    ),
  };
}

export function buildBlogIndex(articles: ArticleRow[]): SeoPage {
  const items = articles
    .filter(a => a.titleZhTW)
    .map(
      a =>
        `<li><a href="/blog/${esc(a.slug)}">${esc(a.titleZhTW)}</a>${a.excerptZhTW ? `<br>${esc(stripTags(a.excerptZhTW).slice(0, 200))}` : ""}</li>`
    )
    .join("");
  return {
    jsonLd: [
      organizationJsonLd(),
      breadcrumb([
        { name: "首頁", path: "/" },
        { name: "旅遊資訊", path: "/blog" },
      ]),
    ],
    bodyHtml: wrap(
      `<h2>旅遊 eSIM 資訊</h2>` +
        `<p>SIM uncle 旅遊資訊中心：eSIM 使用教學、各國網絡攻略及旅遊貼士。</p>` +
        (items ? `<ul>${items}</ul>` : "")
    ),
  };
}

/** Destination pages whose place name appears in an article title, e.g. "日本" -> /esim/japan. */
function relatedDestinations(title: string): DestinationConfig[] {
  return DESTINATIONS.filter(d => {
    const name = destShortName(d);
    return name.length > 0 && title.includes(name);
  }).slice(0, 4);
}

export function buildArticle(a: ArticleRow): SeoPage | null {
  if (!a.titleZhTW) return null;
  const path = `/blog/${a.slug}`;
  const published = iso(a.publishedAt);
  const modified = iso(a.updatedAt) ?? published;
  const excerpt = stripTags(a.excerptZhTW).slice(0, 300);
  const related = relatedDestinations(a.titleZhTW);
  return {
    jsonLd: [
      organizationJsonLd(),
      breadcrumb([
        { name: "首頁", path: "/" },
        { name: "旅遊資訊", path: "/blog" },
        { name: a.titleZhTW, path },
      ]),
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: a.titleZhTW,
        ...(excerpt ? { description: excerpt } : {}),
        ...(a.coverImage ? { image: a.coverImage } : {}),
        ...(published ? { datePublished: published } : {}),
        ...(modified ? { dateModified: modified } : {}),
        inLanguage: "zh-HK",
        mainEntityOfPage: `${BASE_URL}${path}`,
        author: { "@id": `${BASE_URL}/#organization` },
        publisher: { "@id": `${BASE_URL}/#organization` },
      },
    ],
    bodyHtml: wrap(
      `<article><h2>${esc(a.titleZhTW)}</h2>` +
        `<p>作者：SIM uncle${published ? ` · 發佈：<time datetime="${published}">${published.slice(0, 10)}</time>` : ""}${modified && modified !== published ? ` · 更新：<time datetime="${modified}">${modified.slice(0, 10)}</time>` : ""}</p>` +
        // Article HTML is written in the admin area and is already shown as-is by the page itself.
        (a.contentHtml || (excerpt ? `<p>${esc(excerpt)}</p>` : "")) +
        `</article>` +
        (related.length > 0
          ? `<h2>相關 eSIM 方案</h2><ul>${related.map(d => `<li><a href="/esim/${d.slug}">${esc(destShortName(d))} eSIM 方案及價錢</a></li>`).join("")}</ul>`
          : "")
    ),
  };
}

export function buildAbout(): SeoPage {
  const c = ABOUT["zh-TW"];
  return {
    jsonLd: [
      organizationJsonLd(),
      breadcrumb([
        { name: "首頁", path: "/" },
        { name: c.title, path: "/about" },
      ]),
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: c.title,
        url: `${BASE_URL}/about`,
        inLanguage: "zh-HK",
        about: { "@id": `${BASE_URL}/#organization` },
      },
    ],
    bodyHtml: wrap(
      `<h2>${esc(c.title)}</h2><p>${esc(c.intro)}</p>` +
        c.sections
          .map(
            sec =>
              `<h3>${esc(sec.heading)}</h3>${sec.body.map(b => `<p>${esc(b)}</p>`).join("")}`
          )
          .join("")
    ),
  };
}

export function buildHowToInstall(): SeoPage {
  const steps = [
    { name: "購買方案", text: "在 simuncle.com 選擇目的地及方案並完成付款。" },
    { name: "收取 QR Code", text: "付款後，包含 QR Code 的電郵會即時送達。" },
    { name: "新增 eSIM", text: "前往手機設定 > 流動數據 > 新增 eSIM。" },
    {
      name: "掃描 QR Code",
      text: "掃描電郵內的 QR Code，按指示完成設定即可啟用。",
    },
  ];
  return {
    jsonLd: [
      organizationJsonLd(),
      breadcrumb([
        { name: "首頁", path: "/" },
        { name: "安裝教學", path: "/how-to-install" },
      ]),
      {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: "如何安裝 eSIM",
        step: steps.map((s, i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name: s.name,
          text: s.text,
        })),
      },
    ],
    bodyHtml: wrap(
      `<h2>如何安裝 eSIM（iPhone 及 Android）</h2>` +
        `<ol>${steps.map(s => `<li><strong>${esc(s.name)}</strong>：${esc(s.text)}</li>`).join("")}</ol>` +
        `<p>大多數現代智能手機支援 eSIM，包括 iPhone XS 及以後型號、Samsung Galaxy S20 及以後、Google Pixel 3 及以後。</p>`
    ),
  };
}

// ---------- writing a page into the HTML shell ----------

/** JSON for a <script> tag: "<" is escaped so the text can never close the tag early. */
function jsonForScript(obj: object): string {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

/**
 * Put a page's structured data in <head> and its text inside #root.
 * The scripts carry data-ssr-jsonld so the app can remove them once it adds its own
 * (client/src/components/SEO.tsx); otherwise search engines would see each one twice.
 */
export function injectSeoPage(html: string, page: SeoPage): string {
  let out = html;
  if (page.jsonLd.length > 0) {
    const scripts = page.jsonLd
      .map(
        o =>
          `    <script type="application/ld+json" data-ssr-jsonld>${jsonForScript(o)}</script>`
      )
      .join("\n");
    // Function replacers: the text holds "$" (HK$28), which a string replacement would misread.
    out = out.replace("</head>", () => `${scripts}\n  </head>`);
  }
  if (page.bodyHtml) {
    out = out.replace(
      /<div id="root">\s*<\/div>/,
      () => `<div id="root">${page.bodyHtml}</div>`
    );
  }
  return out;
}
