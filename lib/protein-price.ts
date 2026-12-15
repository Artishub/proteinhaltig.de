import { packageProtein, type Product } from "@/lib/data/product-utils";

export function proteinPrice(product: Product, input: string) {
  const grams = packageProtein(product);
  const value = input.trim();
  if (!grams || grams < 0 || !/^\d{1,6}([,.]\d{1,2})?$/.test(value)) return null;
  const price = Number(value.replace(",", "."));
  if (price <= 0) return null;
  return { per25: price * 25 / grams, per100: price * 100 / grams, perEuro: grams / price };
}
