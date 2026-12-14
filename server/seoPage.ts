/**
 * Fetches what a public page needs and hands it to server/seoContent.ts, which builds
 * the text and structured data written into the HTML (see that file for why).
 *
 * Rules this file keeps:
 * - It must never break a page. Any error, a slow database, or an unknown route
 *   gives null, and the caller sends the plain HTML shell as before.
 * - It must not load the database on every crawler hit: results are kept for 10 minutes.
 */
import { desc, eq } from "drizzle-orm";
import { articles } from "../drizzle/schema";
import { DEST_MAP, DESTINATIONS } from "../shared/destinations";
import { getDb, getProductById, getProducts, getSetting } from "./db";
import {
  buildAbout,
  buildArticle,
  buildBlogIndex,
  buildDestination,
  buildHome,
  buildHowToInstall,
  buildProduct,
  buildProductsIndex,
  SEO_LANGS,
  type PlanRow,
  type Pricing,
  type SeoLang,
  type SeoPage,
  toHkd,
} from "./seoContent";
import { namer } from "./seoNames";

const CACHE_TTL_MS = 10 * 60 * 1000;
const CACHE_MAX_ENTRIES = 2000;
const DB_TIMEOUT_MS = 2000;

const cache = new Map<string, { at: number; page: SeoPage | null }>();

async function getPricing(): Promise<Pricing> {
  const [markup, rate] = await Promise.all([
    getSetting("markup_percentage"),
    getSetting("hkd_rate"),
  ]);
  // Same defaults as checkout (server/routers.ts)
  return {
    markupPct: markup ? parseFloat(markup) : 0,
    hkdRate: rate ? parseFloat(rate) : 7.8,
  };
}

/** Stored article text is HTML, or Markdown for some imported articles — same test the page uses. */
async function articleHtml(raw: string | null | undefined): Promise<string> {
  if (!raw) return "";
  if (raw.includes("##") || raw.includes("**") || raw.includes("\n\n")) {
    const { marked } = await import("marked");
    return String(await marked.parse(raw));
  }
  return raw;
}

/**
 * Cheapest plan for each destination, for the "由 HK$X 起" on the home page.
 * A destination whose lookup fails is simply shown without a price.
 */
async function homeFromPrices(): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  try {
    const pricing = await getPricing();
    await Promise.all(
      DESTINATIONS.map(async d => {
        try {
          const { products } = await getProducts({
            region: d.region,
            search: d.searchQuery,
            limit: 1,
            offset: 0,
            sortBy: "price_asc",
          });
          const cheapest = products[0];
          if (cheapest) out[d.slug] = toHkd(cheapest.price, pricing);
        } catch {
          // no price for this destination
        }
      })
    );
  } catch {
    // no prices at all: the home page still lists the destinations
  }
  return out;
}

/** Article columns for each language. */
const ARTICLE_COLS = {
  "zh-TW": {
    title: articles.titleZhTW,
    excerpt: articles.excerptZhTW,
    content: articles.contentZhTW,
  },
  "zh-CN": {
    title: articles.titleZhCN,
    excerpt: articles.excerptZhCN,
    content: articles.contentZhCN,
  },
  en: {
    title: articles.titleEn,
    excerpt: articles.excerptEn,
    content: articles.contentEn,
  },
  ja: {
    title: articles.titleJa,
    excerpt: articles.excerptJa,
    content: articles.contentJa,
  },
  ko: {
    title: articles.titleKo,
    excerpt: articles.excerptKo,
    content: articles.contentKo,
  },
  th: {
    title: articles.titleTh,
    excerpt: articles.excerptTh,
    content: articles.contentTh,
  },
} as const;

async function build(urlPath: string, lang: SeoLang): Promise<SeoPage | null> {
  const names = namer(lang);
  if (urlPath === "/") return buildHome(await homeFromPrices(), lang);
  if (urlPath === "/about") return buildAbout(lang);
  if (urlPath === "/products") return buildProductsIndex(lang);
  if (urlPath === "/how-to-install") return buildHowToInstall(lang);

  if (urlPath.startsWith("/esim/")) {
    const slug = urlPath.slice("/esim/".length).toLowerCase();
    const config = DEST_MAP[slug];
    if (!config) return null;
    // Same query and ordering as the page: cheapest first, single-country plans ahead on country pages.
    const [{ products }, pricing] = await Promise.all([
      getProducts({
        region: config.region,
        search: config.searchQuery,
        limit: 50,
        offset: 0,
        sortBy: "price_asc",
      }),
      getPricing(),
    ]);
    const rows = products as unknown as PlanRow[];
    const isSingle = (p: PlanRow) =>
      Array.isArray(p.countries) && p.countries.length === 1;
    const ordered = config.region
      ? rows
      : [...rows.filter(isSingle), ...rows.filter(p => !isSingle(p))];
    return buildDestination(slug, ordered, pricing, names, lang);
  }

  if (urlPath.startsWith("/products/")) {
    const slug = decodeURIComponent(urlPath.slice("/products/".length)).trim();
    if (!slug) return null;
    const [product, pricing] = await Promise.all([
      getProductById(slug),
      getPricing(),
    ]);
    if (!product) return null;
    return buildProduct(product as unknown as PlanRow, pricing, names, lang);
  }

  const cols = ARTICLE_COLS[lang];

  if (urlPath === "/blog") {
    const db = await getDb();
    if (!db) return buildBlogIndex([], lang);
    // An article with no title in this language is left out of this language's list.
    const rows = await db
      .select({ slug: articles.slug, title: cols.title, excerpt: cols.excerpt })
      .from(articles)
      .where(eq(articles.status, "published"))
      .orderBy(desc(articles.publishedAt))
      .limit(40);
    return buildBlogIndex(rows, lang);
  }

  if (urlPath.startsWith("/blog/")) {
    const slug = decodeURIComponent(urlPath.slice("/blog/".length)).trim();
    const db = await getDb();
    if (!slug || !db) return null;
    const rows = await db
      .select({
        slug: articles.slug,
        status: articles.status,
        title: cols.title,
        excerpt: cols.excerpt,
        content: cols.content,
        coverImage: articles.coverImage,
        publishedAt: articles.publishedAt,
        updatedAt: articles.updatedAt,
        // Titles in every language, to know which versions of the article exist.
        titleZhTW: articles.titleZhTW,
        titleZhCN: articles.titleZhCN,
        titleEn: articles.titleEn,
        titleJa: articles.titleJa,
        titleKo: articles.titleKo,
        titleTh: articles.titleTh,
      })
      .from(articles)
      .where(eq(articles.slug, slug))
      .limit(1);
    const a = rows[0];
    if (!a || a.status !== "published") return null;
    const titles: Record<SeoLang, string | null> = {
      "zh-TW": a.titleZhTW,
      "zh-CN": a.titleZhCN,
      en: a.titleEn,
      ja: a.titleJa,
      ko: a.titleKo,
      th: a.titleTh,
    };
    return buildArticle(
      {
        slug: a.slug,
        title: a.title,
        excerpt: a.excerpt,
        contentHtml: await articleHtml(a.content),
        coverImage: a.coverImage,
        publishedAt: a.publishedAt,
        updatedAt: a.updatedAt,
        langs: SEO_LANGS.filter(l => Boolean(titles[l])),
      },
      lang
    );
  }

  // Cart, orders, login, admin and anything else: nothing to add.
  return null;
}

/** Text and structured data for a public page, or null when there is nothing to add. */
export async function getSeoPage(
  urlPath: string,
  lang: SeoLang = "zh-TW"
): Promise<SeoPage | null> {
  const path = urlPath.length > 1 ? urlPath.replace(/\/+$/, "") : urlPath;
  const key = `${lang} ${path}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.page;

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<"timeout">(resolve => {
      timer = setTimeout(() => resolve("timeout"), DB_TIMEOUT_MS);
    });
    const result = await Promise.race([build(path, lang), timeout]);
    if (result === "timeout") {
      console.warn(
        `[SEO] page content for ${key} took over ${DB_TIMEOUT_MS}ms, sending the plain page`
      );
      return null;
    }
    if (cache.size >= CACHE_MAX_ENTRIES) cache.clear();
    cache.set(key, { at: Date.now(), page: result });
    return result;
  } catch (e) {
    console.error("[SEO] getSeoPage error:", (e as Error).message);
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
