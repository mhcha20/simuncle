import { describe, expect, it } from "vitest";
import { extractSoroArticles } from "./scheduledSoroSync";

const a = [{ id: "1", title: "T; with ] bracket", slug: "t", excerpt: "e", content: null, date: "d", isoDate: "2026-12-01", image: null }];

describe("extractSoroArticles", () => {
  it("reads the original var form, even with ]; inside a title", () => {
    expect(extractSoroArticles(`(function(){var SORO_ARTICLES = ${JSON.stringify(a)};render();})()`)).toEqual(a);
  });
  it("reads const and window forms", () => {
    expect(extractSoroArticles(`const SORO_ARTICLES=${JSON.stringify(a)};`)).toEqual(a);
    expect(extractSoroArticles(`window.SORO_ARTICLES = ${JSON.stringify(a)}\nfoo()`)).toEqual(a);
  });
  it("reads a JSON.parse string literal", () => {
    expect(extractSoroArticles(`var SORO_ARTICLES = JSON.parse(${JSON.stringify(JSON.stringify(a))});`)).toEqual(a);
  });
  it("reads a plain JSON response", () => {
    expect(extractSoroArticles(JSON.stringify({ articles: a }))).toEqual(a);
  });
  it("returns null for an unknown script", () => {
    expect(extractSoroArticles("// nothing here")).toBeNull();
  });
});
