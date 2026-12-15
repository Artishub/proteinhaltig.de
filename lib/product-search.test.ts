import { expect, it } from "vitest";
import { productMatcher } from "./product-search";
import { varietyNotice } from "./data/product-utils";

it("matches reordered search terms and sizes without losing flavour specificity", () => {
  const match = productMatcher("ESN green APPLE 908g");
  expect(match("Green-Apple Isoclear ESN 908 g")).toBe(true);
  expect(match("Green Apple Isoclear ESN 300 g")).toBe(false);
  expect(match("Blue Raspberry Isoclear ESN 908 g")).toBe(false);
  expect(productMatcher("weisse schokolade")("Weiße Schokolade")).toBe(true);
  expect(productMatcher("  ")("Skyr")).toBe(true);
  expect(productMatcher("???")("Skyr")).toBe(false);
});

it("only flags current caveats on flavour-specific values", () => {
  expect(varietyNotice({ note: "Familienwert aus Händler-Nährwerttabelle." })).toContain("Produktreihe");
  expect(varietyNotice({ note: "Sortenwerte können abweichen." })).toBeTruthy();
  expect(varietyNotice({ note: "Sortenwert laut REWE (vorher Familienwert)." })).toBeNull();
});
