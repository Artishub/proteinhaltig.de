import type { MetadataRoute } from "next";
import { articles } from "@/lib/content/articles";
import { products } from "@/lib/data/products";
import { brands } from "@/lib/data/brands";
import { categories } from "@/lib/data/categories";
import { isSearchIndexableBrand, isSearchIndexableCategory, isSearchIndexableProduct, searchIndexablePaths } from "@/lib/seo-index";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "/de",
    "/de/produkte",
    "/de/produkte/vergleich",
    "/de/marken",
    "/de/kategorien",
    "/de/wissen",
    "/de/faq",
    ...searchIndexablePaths,
  ];
  const latestProductCheck = products.reduce(
    (latest, product) => (product.lastCheckedAt > latest ? product.lastCheckedAt : latest),
    "2026-01-01",
  );
  const stableLastModified = new Date(latestProductCheck);

  return [
    ...staticRoutes.map((route) => ({
      url: `${siteUrl}${route}`,
      lastModified: stableLastModified,
    })),
    ...articles.map((article) => ({
      url: `${siteUrl}/de/wissen/${article.slug}`,
      lastModified: article.publishedAt ? new Date(article.publishedAt) : stableLastModified,
    })),
    ...brands.filter((brand) => isSearchIndexableBrand(brand.id)).map((brand) => ({ url: `${siteUrl}/de/marken/${brand.id}` })),
    ...categories.filter((category) => isSearchIndexableCategory(category.id)).map((category) => ({ url: `${siteUrl}/de/kategorien/${category.id}` })),
    ...products.filter(isSearchIndexableProduct).map((product) => ({
      url: `${siteUrl}/de/produkte/${product.id}`,
      lastModified: new Date(product.lastCheckedAt),
    })),
  ];
}
