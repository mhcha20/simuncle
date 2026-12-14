import { describe, expect, it } from "vitest";
import {
  buildAbout,
  buildArticle,
  buildDestination,
  buildHome,
  buildProduct,
  injectSeoPage,
  planData,
  toHkd,
  type Namer,
  type PlanRow,
} from "./seoContent";

const pricing = { markupPct: 30, hkdRate: 7.8 };
const japan7: PlanRow = {
  productId: "tgt_JP-7D-5GB",
  name: "Japan 5GB (7 Days)",
  price: "3.50",
  validityDays: 7,
  dataAmount: "5.000",
  dataUnit: "GB",
  countries: [{ id: "JP", name: "Japan" }],
};
const SHELL = `<html lang="zh-TW"><head><title>t</title>\n  </head><body><div id="root"></div></body></html>`;

describe("server-written page content", () => {
  it("prices plans with the same sum as checkout", () => {
    // 3.50 USD + 30% markup = 4.55, x 7.8 = 35.49 -> HK$35
    expect(toHkd("3.50", pricing)).toBe(35);
    expect(toHkd("abc", pricing)).toBe(0);
  });

  it("describes a plan's data allowance", () => {
    expect(planData(japan7)).toBe("5GB");
    expect(planData({ ...japan7, dataAmount: "-1" })).toBe("無限數據");
    expect(planData({ ...japan7, dataAmount: "0.488" })).toBe("500MB");
    expect(planData({ ...japan7, dataAmount: "0.293" })).toBe("300MB");
    expect(
      planData({
        ...japan7,
        dataAmount: null,
        name: "Greater China-daily 500MB",
      })
    ).toBe("500MB");
    expect(
      planData({ ...japan7, dataAmount: null, name: "Mystery plan" })
    ).toBe("");
  });

  it("home page carries the shop facts, destination links and FAQ", () => {
    const page = buildHome();
    expect(page.bodyHtml).toContain('href="/esim/japan"');
    expect(page.bodyHtml).toContain("eSIM 係咩嚟？");
    const types = page.jsonLd.map(o => (o as { "@type": string })["@type"]);
    expect(types).toEqual(["WebSite", "Organization", "FAQPage"]);
  });

  it("destination page lists plans with prices and hides the supplier prefix in links", () => {
    const page = buildDestination("japan", [japan7], pricing);
    expect(page).not.toBeNull();
    expect(page!.bodyHtml).toContain('href="/products/JP-7D-5GB"');
    expect(page!.bodyHtml).toContain("5GB · 7 天 · HK$35");
    expect(page!.bodyHtml).toContain("由 HK$35 起");
    const list = page!.jsonLd.find(
      o => (o as { "@type": string })["@type"] === "ItemList"
    ) as {
      itemListElement: {
        item: { offers: { price: string; priceCurrency: string } };
      }[];
    };
    expect(list.itemListElement[0].item.offers).toMatchObject({
      price: "35",
      priceCurrency: "HKD",
    });
    expect(buildDestination("atlantis", [japan7], pricing)).toBeNull();
  });

  it("destination page still works when no plans were found", () => {
    const page = buildDestination("japan", [], pricing);
    expect(page!.bodyHtml).toContain("日本 eSIM 如何啟動？");
    expect(page!.bodyHtml).not.toContain("HK$");
  });

  it("product page escapes text that came from suppliers", () => {
    const page = buildProduct(
      {
        ...japan7,
        customName: 'Japan <b>"5GB"</b>',
        description: "<p>Fast &amp; easy</p>",
      },
      pricing
    );
    expect(page.bodyHtml).toContain("Japan &lt;b&gt;&quot;5GB&quot;&lt;/b&gt;");
    expect(page.bodyHtml).not.toContain("<b>");
    expect(page.bodyHtml).toContain("價錢：HK$35");
  });

  it("an article without a Chinese title adds nothing", () => {
    expect(buildArticle({ slug: "x" })).toBeNull();
  });

  it("writes into the HTML shell without mangling dollar signs or closing the script early", () => {
    const page = buildProduct(
      { ...japan7, customName: "</script><script>alert(1)</script> $1 plan" },
      pricing
    );
    const html = injectSeoPage(SHELL, page);
    expect(html).toContain("HK$35");
    expect(html).toContain('<div id="root"><div id="seo-content"');
    expect(html).toContain(
      '<script type="application/ld+json" data-ssr-jsonld>'
    );
    // The only real script tags are the ones we opened ourselves.
    expect(html.match(/<script/g)!.length).toBe(page.jsonLd.length);
    expect(html.match(/<\/script>/g)!.length).toBe(page.jsonLd.length);
    for (const m of html.matchAll(/<script[^>]*>(.*?)<\/script>/g))
      JSON.parse(m[1]);
  });

  it("uses the shop's plan and country names when given them, and the admin's own name first", () => {
    const namer: Namer = { plan: () => "日本 7天 5GB", country: () => "日本" };
    const page = buildDestination("japan", [japan7], pricing, namer);
    expect(page!.bodyHtml).toContain(">日本 7天 5GB</a>");
    expect(page!.bodyHtml).not.toContain("Japan 5GB (7 Days)");
    const product = buildProduct(japan7, pricing, namer);
    expect(product.bodyHtml).toContain("覆蓋國家及地區：日本");
    const custom = buildProduct(
      { ...japan7, customName: "東京特選" },
      pricing,
      namer
    );
    expect(custom.bodyHtml).toContain("<h2>東京特選</h2>");
  });

  it("lists the cheapest plan when it is not among the nine, so the 'from' price can be found", () => {
    const dear = Array.from({ length: 9 }, (_, i) => ({
      ...japan7,
      productId: `tgt_D${i}`,
      price: "10",
    }));
    const page = buildDestination(
      "japan",
      [...dear, { ...japan7, productId: "tgt_CHEAP", price: "1" }],
      pricing
    );
    // 1 USD + 30% = 1.3, x 7.8 = 10.14 -> HK$10
    expect(page!.bodyHtml).toContain("由 HK$10 起");
    expect(page!.bodyHtml).toContain('href="/products/CHEAP"');
    expect(page!.bodyHtml).toContain("HK$10（多國方案）</li>");
    // ...and it is not repeated when it is already one of the nine.
    const same = buildDestination("japan", [japan7], pricing);
    expect(same!.bodyHtml).not.toContain("多國方案");
    expect(same!.bodyHtml.match(/<li><a href="\/products\//g)!.length).toBe(1);
  });

  it("destination pages end with the questions common to all destinations", () => {
    const page = buildDestination("japan", [], pricing);
    expect(page!.bodyHtml).toContain("每日計和總量計的方案有甚麼分別？");
    const faq = page!.jsonLd.find(
      o => (o as { "@type": string })["@type"] === "FAQPage"
    ) as { mainEntity: unknown[] };
    expect(faq.mainEntity.length).toBe(7);
  });

  it("home page shows a starting price only where one is known", () => {
    const page = buildHome({ japan: 13, korea: 0 });
    expect(page.bodyHtml).toContain(
      '<a href="/esim/japan">日本 eSIM</a>：由 HK$13 起'
    );
    expect(page.bodyHtml).toContain('<a href="/esim/korea">韓國 eSIM</a></li>');
  });

  it("about page names the company and how to reach it", () => {
    const page = buildAbout();
    expect(page.bodyHtml).toContain("由 Simuncle.com 營運");
    expect(page.bodyHtml).toContain("support@simuncle.com");
    // Shop rule: no refunds; a faulty eSIM is replaced.
    expect(page.bodyHtml).toContain("一經發出不設退款");
    expect(page.bodyHtml).not.toContain("或退款");
    const org = page.jsonLd[0] as { legalName: string; email: string };
    expect(org.legalName).toBe("Simuncle.com");
    expect(org.email).toBe("support@simuncle.com");
  });

  it("an article links to the destinations its title names", () => {
    const page = buildArticle({
      slug: "a",
      title: "日本旅遊上網攻略",
      contentHtml: "<p>內文</p>",
    });
    expect(page!.bodyHtml).toContain('href="/esim/japan"');
    expect(page!.bodyHtml).not.toContain('href="/esim/korea"');
    expect(page!.bodyHtml).toContain("<p>內文</p>");
  });

  it("leaves the shell alone when there is nothing to add", () => {
    const empty = {
      lang: "zh-TW" as const,
      path: "/cart",
      jsonLd: [],
      bodyHtml: "",
      langs: ["zh-TW" as const],
    };
    expect(injectSeoPage(SHELL, empty)).toBe(SHELL);
  });

  // Chinese characters, for checking that a page in another language has none of its own.
  const HAN = /[\u4e00-\u9fff]/;
  /** The page text without the footer's links to the other language versions. */
  const withoutLanguageLinks = (html: string) =>
    html.replace(/<a href="[^"]*" hreflang="[^"]*">[^<]*<\/a>/g, "");

  it("English pages are English throughout and keep the reader in English", () => {
    const namer: Namer = {
      plan: () => "Japan 7 Days 5GB",
      country: () => "Japan",
    };
    const page = buildDestination("japan", [japan7], pricing, namer, "en")!;
    expect(page.bodyHtml).toContain("Japan eSIM plans and prices (HKD)");
    expect(page.bodyHtml).toContain("From HK$35.");
    expect(page.bodyHtml).toContain('href="/products/JP-7D-5GB?lang=en"');
    expect(page.bodyHtml).toContain("5GB · 7 days · HK$35");
    expect(page.bodyHtml).toContain("How do I activate my Japan eSIM?");
    expect(withoutLanguageLinks(page.bodyHtml)).not.toMatch(HAN);
    expect(page.meta!.title).toContain("Japan");
    const home = buildHome({ japan: 13 }, "en");
    expect(home.bodyHtml).toContain(
      '<a href="/esim/japan?lang=en">Japan eSIM</a>: from HK$13'
    );
    expect(home.bodyHtml).toContain(
      '<a href="/esim/asia?lang=en">Asia eSIM</a>'
    );
    expect(withoutLanguageLinks(home.bodyHtml)).not.toMatch(HAN);
    expect(buildAbout("en").bodyHtml).toContain("not refundable once issued");
  });

  it("every language builds every page in its own language", () => {
    const names: Namer = { plan: () => "PLAN", country: () => "PLACE" };
    for (const lang of ["zh-CN", "ja", "ko", "th"] as const) {
      const home = buildHome({ japan: 13 }, lang);
      expect(home.bodyHtml).toContain(`href="/esim/japan?lang=${lang}"`);
      expect(home.bodyHtml).toContain("HK$13");
      expect(home.meta!.title.length > 0).toBe(true);
      const dest = buildDestination(
        "singapore",
        [japan7],
        pricing,
        names,
        lang
      )!;
      expect(dest.bodyHtml).toContain(
        `href="/products/JP-7D-5GB?lang=${lang}"`
      );
      expect(dest.bodyHtml).toContain("HK$35");
      for (const p of [
        home,
        dest,
        buildAbout(lang),
        buildProduct(japan7, pricing, names, lang),
      ]) {
        const text = withoutLanguageLinks(p.bodyHtml);
        // No English or Traditional Chinese left over from a missing translation.
        expect(text).not.toContain("How do I");
        expect(text).not.toContain("Instant QR activation");
        expect(text).not.toContain("Frequently asked");
        expect(text).not.toContain("常見問題");
      }
    }
    // Korean and Thai pages carry no Chinese wording at all.
    expect(withoutLanguageLinks(buildHome({}, "ko").bodyHtml)).not.toMatch(HAN);
    expect(withoutLanguageLinks(buildHome({}, "th").bodyHtml)).not.toMatch(HAN);
    expect(buildAbout("ja").bodyHtml).toContain("発行後の返金はできません");
  });

  it("names destinations in each language", () => {
    const home = (lang: "zh-CN" | "ja" | "ko" | "th") =>
      buildHome({}, lang).bodyHtml;
    expect(home("zh-CN")).toContain(">澳大利亚 eSIM</a>");
    expect(home("ja")).toContain(">ヨーロッパ eSIM</a>");
    expect(home("ko")).toContain(">일본 eSIM</a>");
    expect(home("th")).toContain(">eSIM ญี่ปุ่น</a>");
  });

  it("each version declares its language, and all versions point at each other", () => {
    const en = injectSeoPage(SHELL, buildAbout("en"));
    expect(en).toContain('<html lang="en"');
    expect(en).toContain(
      '<link rel="alternate" hreflang="zh-Hant" href="https://simuncle.com/about" />'
    );
    expect(en).toContain(
      '<link rel="alternate" hreflang="en" href="https://simuncle.com/about?lang=en" />'
    );
    expect(en).toContain(
      '<link rel="alternate" hreflang="ja" href="https://simuncle.com/about?lang=ja" />'
    );
    expect(en).toContain(
      '<link rel="alternate" hreflang="x-default" href="https://simuncle.com/about" />'
    );
    expect(en).toContain('<a href="/about" hreflang="zh-TW">繁體中文</a>');
    expect(en).toContain('<a href="/about?lang=th" hreflang="th">ไทย</a>');
    const zh = injectSeoPage(SHELL, buildHome());
    expect(zh).toContain('<html lang="zh-TW"');
    expect(zh).toContain('hreflang="en" href="https://simuncle.com/?lang=en"');
    expect(zh).toContain('<a href="/?lang=en" hreflang="en">English</a>');
    expect(zh.match(/rel="alternate"/g)!.length).toBe(7);
    expect(injectSeoPage(SHELL, buildHome({}, "ko"))).toContain(
      '<html lang="ko"'
    );
  });

  it("an article advertises only the languages it exists in", () => {
    const only = buildArticle({
      slug: "a",
      title: "日本旅遊上網攻略",
      contentHtml: "<p>內文</p>",
    })!;
    const html = injectSeoPage(SHELL, only);
    expect(html).not.toContain('rel="alternate"');
    expect(html).not.toContain(">English</a>");
    const two = buildArticle(
      { slug: "a", title: "UK and Japan travel data", langs: ["zh-TW", "en"] },
      "en"
    )!;
    const twoHtml = injectSeoPage(SHELL, two);
    expect(twoHtml).toContain('hreflang="zh-Hant"');
    expect(twoHtml).not.toContain('hreflang="ja"');
    expect(two.bodyHtml).not.toContain(">日本語</a>");
    expect(two.bodyHtml).toContain('href="/esim/japan?lang=en"');
    expect(two.bodyHtml).toContain('href="/esim/uk?lang=en"');
    // "Ukraine" must not be read as "UK"
    const ukraine = buildArticle(
      { slug: "b", title: "Ukraine travel data" },
      "en"
    )!;
    expect(ukraine.bodyHtml).not.toContain("/esim/uk");
  });
});
