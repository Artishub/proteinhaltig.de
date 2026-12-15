import { describe, expect, it } from "vitest";
import { brandById } from "@/lib/data/brands";
import { products } from "@/lib/data/products";
import { isProductPage } from "@/lib/page-routing";
import { isSearchIndexableProduct } from "@/lib/seo-index";
import { heroAmount } from "@/lib/product-hero";
import { productMetaTitle } from "@/lib/product-meta";

const pages = products.filter(isProductPage);
const titleOf = (id: string) => {
  const product = pages.find((item) => item.id === id)!;
  return productMetaTitle(product, brandById[product.brandId]?.name ?? "");
};

describe("product meta title", () => {
  it("gives every indexable product page a unique title", () => {
    const titles = pages.filter(isSearchIndexableProduct).map((product) => titleOf(product.id));
    expect(titles.length).toBeGreaterThan(0);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("keeps the flavour when the serving label does not fit", () => {
    expect(titleOf("esn-isoclear-whey-protein-isolate-green-apple-908")).toBe(
      "ESN Isoclear Whey Protein Isolate Green Apple: 23,1 g Protein/Portion",
    );
    expect(titleOf("esn-designer-whey-salted-dark-chocolate-908")).toBe(
      "ESN Designer Whey Salted Dark Chocolate: 21,6 g Protein/Portion",
    );
  });

  it("keeps the full product name and the fact card's number", () => {
    for (const product of pages) {
      const brand = brandById[product.brandId]?.name ?? "";
      const title = productMetaTitle(product, brand);
      expect(title, product.id).toMatch(`${brand} ${product.name}:`.trim());
      const grams = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(heroAmount(product).grams);
      expect(title, product.id).toContain(`${grams} g`);
      const basis = heroAmount(product).short;
      expect(title.endsWith(basis) || title.endsWith("/" + basis.slice(4)), product.id).toBe(true);
    }
  });

  it("uses per-package wording for a skyr cup", () => {
    expect(titleOf("arla-skyr-natur-450")).toBe("Arla Skyr Natur: 49,5 g Protein pro Becher");
  });
});
