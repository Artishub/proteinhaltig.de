import { describe, expect, it } from "vitest";
import { articleBlocks } from "@/components/article-blocks";
import { articleBySlug, articles } from "@/lib/content/articles";
import { classicSkyr, flavouredSkyr, isoclearPowders, lowFatQuark, proteinPuddings, proteinYogurts, semolinaPuddings } from "@/lib/content/article-data";
import { packageProtein, proteinPer100 } from "@/lib/data/products";

const values = (items: typeof classicSkyr) => items.map(proteinPer100);

describe("Wissen articles", () => {
  it("has unique slugs, and every table belongs to an article", () => {
    expect(new Set(articles.map((article) => article.slug)).size).toBe(articles.length);
    for (const slug of Object.keys(articleBlocks)) expect(articleBySlug[slug]).toBeDefined();
  });

  // The wording of the articles relies on these comparisons; the numbers themselves come from the data.
  it("keeps the statements in the articles true", () => {
    expect(Math.min(...values(lowFatQuark))).toBeGreaterThan(Math.max(...values(classicSkyr)));
    expect(Math.max(...values(flavouredSkyr))).toBeLessThan(Math.max(...values(classicSkyr)));
    expect(proteinYogurts.slice(0, 2).map((product) => product.id)).toEqual(["mevgal-high-protein-griechischer-joghurt-natur-180", "fage-total-0-2-fett-450"]);
    expect(proteinPuddings.filter((product) => proteinPer100(product) === 10).length).toBeGreaterThan(proteinPuddings.length / 2);
    expect(Math.max(...values(semolinaPuddings))).toBeLessThan(10);
    expect(proteinPuddings.filter((product) => product.packageSize === 230).every((product) => packageProtein(product) === 20)).toBe(true);
    expect(isoclearPowders.length).toBeGreaterThan(20);
  });
});
