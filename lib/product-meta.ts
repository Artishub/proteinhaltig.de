import type { Product } from "@/lib/data/product-utils";
import { heroAmount } from "@/lib/product-hero";

// Prefer a serving or package label within 60 characters, but always keep the full flavour.
const preferredTitleLength = 60;
const format = (value: number) => new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(value);

// Longest wording first: "pro Riegel", then "/Riegel", then without the word Protein when the name already has it.
export function productMetaTitle(product: Product, brandName: string) {
  const hero = heroAmount(product);
  const name = `${brandName} ${product.name}`.trim();
  const grams = `${format(hero.grams)} g`;
  const candidates = [
    `${name}: ${grams} Protein ${hero.short}`,
    `${name}: ${grams} Protein/${hero.short.replace(/^pro /, "")}`,
    /protein/i.test(product.name) ? `${name}: ${grams} ${hero.short}` : null,
  ];
  return candidates.find((title) => title !== null && title.length <= preferredTitleLength)
    ?? `${name}: ${grams} Protein`;
}
