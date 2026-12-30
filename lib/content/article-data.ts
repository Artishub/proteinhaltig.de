import { products, proteinPer100, type Product } from "@/lib/data/products";
import { isProductPage } from "@/lib/page-routing";

// Product selections behind the tables and answers in the Wissen articles.

const pages = products.filter(isProductPage);
const isSkyr = (product: Product) => product.categoryId === "skyr-quark" && /skyr/i.test(product.name);
const isPlainSkyr = (product: Product) => isSkyr(product) && (/natur/i.test(product.name) || product.name === "Skyr");
const byProtein = (a: Product, b: Product) => proteinPer100(b) - proteinPer100(a) || a.nutritionPer100.energyKcal - b.nutritionPer100.energyKcal || a.id.localeCompare(b.id);

export const plainSkyr = pages.filter(isPlainSkyr).sort(byProtein);
/** Plain skyr with hardly any fat and without the "High Protein" label: the product people mean by "Skyr". */
export const classicSkyr = plainSkyr.filter((product) => product.nutritionPer100.fat < 1 && product.brandId !== "ehrmann");
export const flavouredSkyr = pages.filter((product) => isSkyr(product) && !isPlainSkyr(product)).sort(byProtein);
export const lowFatQuark = pages.filter((product) => product.categoryId === "skyr-quark" && /mager/i.test(product.name)).sort(byProtein);
export const proteinQuark = pages.filter((product) => product.categoryId === "skyr-quark" && !isSkyr(product) && !/mager/i.test(product.name)).sort(byProtein);
export const proteinYogurts = pages.filter((product) => product.categoryId === "protein-yogurt").sort(byProtein);
export const proteinPuddings = pages.filter((product) => product.categoryId === "protein-pudding").sort(byProtein);
export const semolinaPuddings = proteinPuddings.filter((product) => /grieß|griess/i.test(product.name));
export const isoclearPowders = pages.filter((product) => product.brandId === "esn" && product.unit === "g" && /^isoclear whey/i.test(product.name)).sort(byProtein);

export function range(items: Product[], value: (product: Product) => number) {
  const values = items.map(value);
  return { min: Math.min(...values), max: Math.max(...values) };
}

export function productById(id: string) {
  const product = products.find((item) => item.id === id);
  if (!product) throw new Error(`article-data: ${id} fehlt in den Daten`);
  return product;
}

// Ordinary yogurts for comparison. They are not protein products, so they are not in the database.
export const ordinaryYogurts = [
  { name: "Mevgal Original Griechischer Joghurt, 10 % Fett", protein: 5.5, kcal: 129, sugar: 3.5, url: "https://www.aldi-sued.de/produkt/mevgal-original-griechischer-joghurt-200-g-10-fett-000000000269961002" },
  { name: "Milsani Naturjoghurt, 3,5 % Fett", protein: 4.3, kcal: 70, sugar: 4.8, url: "https://www.aldi-sued.de/produkt/milsani-joghurt-3-5-fett-500-g-milder-naturjoghurt-000000000000202925" },
  { name: "Lyttos Sahnejoghurt griechischer Art, 10 % Fett", protein: 4, kcal: 122, sugar: 3.9, url: "https://www.aldi-sued.de/produkt/lyttos-sahnejoghurt-griechischer-art-1-kg-10-fett-000000000603365002" },
];
