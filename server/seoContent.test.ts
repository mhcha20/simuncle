import { describe, expect, it } from "vitest";
import {
  buildArticle,
  buildDestination,
  buildHome,
  buildProduct,
  injectSeoPage,
  planData,
  toHkd,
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
const SHELL = `<html><head><title>t</title>\n  </head><body><div id="root"></div></body></html>`;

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

  it("leaves the shell alone when there is nothing to add", () => {
    expect(injectSeoPage(SHELL, { jsonLd: [], bodyHtml: "" })).toBe(SHELL);
  });
});
