import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductTable } from "@/components/ui/product-table";
import ui from "@/components/ui/ui.module.css";
import { brandById } from "@/lib/data/brands";
import { categories, categoryById } from "@/lib/data/categories";
import { proteinPer100, proteinPer100Kcal } from "@/lib/data/products";
import { productPageHref } from "@/lib/page-routing";
import { articleBySlug } from "@/lib/content/articles";
import { skyrStats } from "@/lib/content/skyr";
import { brandRows, categoryProducts, groupStats, tableRow } from "@/lib/listing";
import { fitTitle, pageMetadata } from "@/lib/seo";
import { isSearchIndexableCategory } from "@/lib/seo-index";
import { siteUrl } from "@/lib/site";

type PageProps = { params: Promise<{ categoryId: string; locale: string }> };

const numberFormat = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const format = (value: number) => numberFormat.format(value);

// Search Console shows how people ask for a category; the heading uses their words where they differ from the
// category name. The page also points to the stronger category when that one answers the question better.
const searchHeading: Record<string, string> = {
  "protein-yogurt": "Joghurt mit viel Protein",
};
const strongerAlternative: Record<string, string> = {
  "protein-yogurt": "skyr-quark",
};

const categoryArticles: Record<string, string[]> = {
  "skyr-quark": ["wie-viel-protein-hat-skyr", "skyr-oder-quark"],
  "protein-yogurt": ["joghurt-mit-viel-protein"],
  "protein-pudding": ["protein-pudding-vergleich"],
  "protein-bar": ["proteinriegel-vergleichen"],
  "protein-powder": ["esn-isoclear-naehrwerte", "proteinpulver-portionsgroesse"],
  "plant-protein": ["pflanzliches-protein-vergleichen"],
};

function headingFor(categoryId: string, name: string) {
  return searchHeading[categoryId] ? `${searchHeading[categoryId]}: ${name} im Vergleich` : `${name}: Protein im Vergleich`;
}

export function generateStaticParams() {
  return categories.filter((category) => categoryProducts(category.id).length > 0).map((category) => ({ categoryId: category.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { categoryId } = await params;
  const category = categoryById[categoryId];
  const stats = groupStats(categoryProducts(categoryId));
  if (!category || !stats) return { title: "Kategorie nicht gefunden", robots: { index: false, follow: true } };
  return {
    ...pageMetadata({
      title: headingFor(category.id, category.name),
      absoluteTitle: fitTitle(headingFor(category.id, category.name)),
      description: metaDescription(category.id, category.name, stats),
      path: `/de/kategorien/${category.id}`,
    }),
    robots: isSearchIndexableCategory(category.id) ? { index: true, follow: true } : { index: false, follow: true },
  };
}

function metaDescription(categoryId: string, name: string, stats: NonNullable<ReturnType<typeof groupStats>>) {
  if (stats.units.size > 1) return `${name} im Vergleich. ${stats.count} Produkte nach Protein pro 100 kcal. Zucker und Protein getrennt pro 100 g oder 100 ml, mit Quellen und Prüfdatum.`;
  const base = `${stats.count} Produkte im Vergleich. ${name} mit durchschnittlich ${format(stats.average)} g Protein pro 100 ${stats.max.unit}`;
  const otherId = strongerAlternative[categoryId];
  const other = otherId ? groupStats(categoryProducts(otherId)) : null;
  if (other && categoryById[otherId] && proteinPer100(other.max) > proteinPer100(stats.max)) return `${base}. ${categoryById[otherId].name} bis ${format(proteinPer100(other.max))} g, mit Quelle und Prüfdatum.`;
  return `${base}, mit Quelle und Prüfdatum.`;
}

export default async function CategoryPage({ params }: PageProps) {
  const { categoryId } = await params;
  const category = categoryById[categoryId];
  const items = categoryProducts(categoryId);
  const stats = groupStats(items);
  if (!category || !stats) notFound();

  const groups = Array.from(stats.units, (unit) => {
    const group = items.filter((product) => product.unit === unit);
    const sugar = group.map((product) => product.nutritionPer100.sugar);
    return { unit, stats: groupStats(group)!, low: Math.min(...sugar), high: Math.max(...sugar) };
  });
  const articles = (categoryArticles[category.id] ?? []).map((slug) => articleBySlug[slug]);
  const dates = items.map((item) => item.lastCheckedAt).sort();
  const date = (iso: string) => iso.split("-").reverse().join(".");
  const brandIds = Array.from(new Set(items.map((item) => item.brandId))).sort((a, b) => (brandById[a]?.name ?? "").localeCompare(brandById[b]?.name ?? "", "de"));
  const skyr = category.id === "skyr-quark" ? skyrStats(items) : null;
  const otherId = strongerAlternative[category.id];
  const other = otherId ? groupStats(categoryProducts(otherId)) : null;
  const otherFullName = (product: NonNullable<typeof other>["max"]) => `${brandById[product.brandId]?.name ?? ""} ${product.name}`.trim();
  const fullName = (id: string) => {
    const product = items.find((item) => item.id === id)!;
    return `${brandById[product.brandId]?.name ?? ""} ${product.name}`.trim();
  };

  const categoryUrl = `${siteUrl}/de/kategorien/${category.id}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Startseite", item: `${siteUrl}/de` },
          { "@type": "ListItem", position: 2, name: "Kategorien", item: `${siteUrl}/de/kategorien` },
          { "@type": "ListItem", position: 3, name: category.name, item: categoryUrl },
        ],
      },
      {
        "@type": "CollectionPage",
        name: headingFor(category.id, category.name),
        description: metaDescription(category.id, category.name, stats),
        url: categoryUrl,
        inLanguage: "de",
        isPartOf: { "@type": "WebSite", name: "Proteinhaltig.de", url: `${siteUrl}/de` },
      },
    ],
  };

  return (
    <main className={ui.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Brotkrumen" className={ui.breadcrumb}>
        <Link href="/de">Startseite</Link><span aria-hidden="true">/</span>
        <Link href="/de/kategorien">Kategorien</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{category.name}</span>
      </nav>
      <header className={ui.pageHead}>
        <h1>{headingFor(category.id, category.name)}</h1>
        <p className={ui.lead}>
          {stats.count} Produkte von {brandIds.length} {brandIds.length === 1 ? "Marke" : "Marken"}. Pro 100 kcal liefert <Link className="underline" href={productPageHref(stats.densityMax)}>{fullName(stats.densityMax.id)}</Link> mit {format(proteinPer100Kcal(stats.densityMax)!)} g am meisten Protein.
        </p>
        {other && categoryById[otherId] && proteinPer100(other.max) > proteinPer100(stats.max) && (
          <p className={ui.lead}>
            Mehr Protein pro 100 g gibt es bei <Link href={`/de/kategorien/${otherId}`}>{categoryById[otherId].name}</Link>: bis zu {format(proteinPer100(other.max))} g bei {otherFullName(other.max)}.
          </p>
        )}
        {skyr && (
          <p className={ui.lead}>
            Naturskyr hat {format(skyr.min)} bis {format(skyr.max)} g Protein pro 100 g ({skyr.naturalCount} Produkte), 500 g Skyr liefern also {format(skyr.min * 5)} bis {format(skyr.max * 5)} g Protein.
            {skyr.flavoured ? ` Mit Frucht oder Vanille sind es ${format(skyr.flavoured.min)} bis ${format(skyr.flavoured.max)} g pro 100 g.` : ""}
          </p>
        )}
        {groups.map(({ unit, stats: group, low, high }) => (
          <section key={unit} className="mt-6">
            <h2 className="text-xl font-semibold">Nährwerte pro 100 {unit}</h2>
            <p className="mt-2 text-slate">Den höchsten Proteinwert in dieser Gruppe erreicht <Link className="underline" href={productPageHref(group.max)}>{fullName(group.max.id)}</Link> mit {format(proteinPer100(group.max))} g.</p>
            <dl className={ui.statGrid}>
              <div className={ui.statCard}><dt>Produkte</dt><dd>{group.count}</dd></div>
              <div className={ui.statCard}><dt>Ø Protein</dt><dd>{format(group.average)} g</dd></div>
              <div className={ui.statCard}><dt>Protein</dt><dd>{format(proteinPer100(group.min))}–{format(proteinPer100(group.max))} g</dd></div>
              <div className={ui.statCard}><dt>Zucker</dt><dd>{format(low)}–{format(high)} g</dd></div>
            </dl>
          </section>
        ))}
        {articles.length > 0 && (
          <p className="mt-6">
            Mehr dazu: {articles.map((article, index) => (
              <Fragment key={article.slug}>{index > 0 && " · "}<Link className="underline" href={`/de/wissen/${article.slug}`}>{article.title}</Link></Fragment>
            ))}
          </p>
        )}
        <p className="mt-4 text-sm text-slate">Quellen geprüft zwischen {date(dates[0])} und {date(dates[dates.length - 1])}. Die einzelnen Quellen stehen auf den Produktseiten. <Link className="underline" href="/de/faq#methodik">So berechnen wir die Werte</Link></p>
      </header>

      {category.id === "protein-bar" && <BarBrands items={items} />}

      <section className={ui.section} aria-labelledby="alle">
        <div className={ui.sectionHead}><h2 id="alle">Alle {category.name}-Produkte</h2></div>
        <ProductTable key={category.id} initialSort={groups.length > 1 ? "density" : "per100"} rows={items.map((item) => tableRow(item, "category"))} caption={`${category.name}, sortierbar`} />
        <nav className={ui.chips} aria-label="Marken">
          {brandIds.map((id) => <Link key={id} href={`/de/marken/${id}`}>{brandById[id]?.name}</Link>)}
        </nav>
      </section>
    </main>
  );
}

// People search bars by shop ("proteinriegel aldi", "proteinriegel rossmann"), so the store brands are named with their shop.
function BarBrands({ items }: { items: Parameters<typeof brandRows>[0] }) {
  const rows = brandRows(items);
  const stores = rows.filter((row) => row.store);

  return (
    <section className={ui.section} aria-labelledby="marken">
      <div className={ui.sectionHead}><h2 id="marken">Proteinriegel von {new Intl.ListFormat("de-DE").format(stores.map((row) => row.store!).sort((a, b) => a.localeCompare(b, "de")))} neben bekannten Marken</h2></div>
      <p className="mt-3 max-w-3xl leading-7 text-slate">
        Protein pro 100 g im Durchschnitt der erfassten Riegel: {stores.map((row) => `${row.name.includes(row.store!) ? row.name : `${row.name} von ${row.store}`} ${format(row.protein)} g`).join(", ")}. Marken mit weniger als drei Riegeln fehlen in der Tabelle.
      </p>
      <div className={ui.tableCard}>
        <table className={ui.table}>
          <thead>
            <tr>
              <th scope="col">Marke</th>
              <th scope="col" className={ui.hideMobile}>Riegel</th>
              <th scope="col">Ø <span className={ui.hideMobile}>Protein </span>pro 100 g</th>
              <th scope="col"><span className={ui.hideMobile}>Protein </span>pro Riegel</th>
              <th scope="col" className={ui.hideMobile}>Ø Zucker pro 100 g</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.brandId}>
                <th scope="row" style={{ minWidth: "7.5rem" }}>
                  <Link href={`/de/marken/${row.brandId}`}>{row.name}</Link>
                  {row.store && <small className="block">Eigenmarke von {row.store}</small>}
                </th>
                <td className={ui.hideMobile}>{row.count}</td>
                <td>{format(row.protein)} g</td>
                <td>{row.portion ? `${portionRange(row.portion)} g` : "–"}</td>
                <td className={ui.hideMobile}>{format(row.sugar)} g</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function portionRange({ min, max }: { min: number; max: number }) {
  return format(min) === format(max) ? format(min) : `${format(min)}–${format(max)}`;
}
