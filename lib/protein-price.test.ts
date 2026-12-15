import { describe, expect, it } from "vitest";
import { products, packageProtein } from "@/lib/data/products";
import { proteinPrice } from "@/lib/protein-price";

describe("protein price", () => {
  const product = products.find((item) => item.id === "arla-skyr-natur-450")!;
  it("uses the selected pack size and accepts German and decimal point input", () => {
    const grams = packageProtein(product)!;
    for (const input of ["1,99", "1.99"]) {
      const result = proteinPrice(product, input)!;
      expect(result.per25).toBeCloseTo(1.99 * 25 / grams);
      expect(result.per100).toBeCloseTo(result.per25 * 4);
      expect(result.perEuro).toBeCloseTo(grams / 1.99);
    }
    expect(proteinPrice({ ...product, packageSize: null }, "2")).toBeNull();
  });
  it("rejects zero, negative, malformed and ambiguous prices", () => {
    for (const input of ["", "0", "-1", "1,000", "1e2", "1.23.4", "NaN"]) {
      expect(proteinPrice(product, input)).toBeNull();
    }
  });
});
