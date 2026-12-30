import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articleBySlug, articles } from "@/lib/content/articles";
import { articleBlocks } from "@/components/article-blocks";
import ui from "@/components/ui/ui.module.css";
import { brandById } from "@/lib/data/brands";
import { products, proteinPer100, proteinPer100Kcal } from "@/lib/data/products";
import { categoryRows } from "@/lib/home-data";
import { isProductPage, productPageHref } from "@/lib/page-routing";
import { heroAmount } from "@/lib/product-hero";
import { fitTitle, pageMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

type Props = {
  params: Promise<{ slug: string }>;
};

const numberFormat = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const format = (value: number) => numberFormat.format(value);
// No line break between a number and its unit.
const keepUnits = (text: string) => text.replace(/(\d) (g|mg|kcal|ml|kg|%)(?![a-zäöü])/g, "$1\u00a0$2");

const guideCategories: Record<string, { heading: string; lead: string; categoryIds: string[] }> = {
  "proteinriegel-vergleichen": {
    heading: "Proteinriegel mit der höchsten Proteindichte",
    lead: "Top 8 Proteinriegel aus der Datenbank, sortiert nach Protein pro 100 kcal.",
    categoryIds: ["protein-bar"],
  },
  "protein-joghurt-skyr-quark": {
    heading: "Skyr, Quark und Protein-Joghurt im Vergleich",
    lead: "Top 8 Produkte aus beiden Kategorien, sortiert nach Protein pro 100 kcal.",
    categoryIds: ["skyr-quark", "protein-yogurt"],
  },
  "proteinpulver-portionsgroesse": {
    heading: "Proteinpulver pro Portion und pro 100 g",
    lead: "Top 8 Proteinpulver aus der Datenbank mit Portions- und 100-g-Angaben, sortiert nach Protein pro 100 kcal.",
    categoryIds: ["protein-powder"],
  },
  "pflanzliches-protein-vergleichen": {
    heading: "Pflanzliche Proteinprodukte im Vergleich",
    lead: "Top 8 pflanzliche Produkte aus der Datenbank, sortiert nach Protein pro 100 kcal.",
    categoryIds: ["plant-protein"],
  },
};

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = articleBySlug[slug];
  if (!article) return {};
  return pageMetadata({
    title: article.title,
    absoluteTitle: fitTitle(article.title),
    description: article.description,
    path: `/de/wissen/${article.slug}`,
    type: "article",
    ...(article.image ? { image: article.image } : {}),
  });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = articleBySlug[slug];
  if (!article) notFound();

  const related = relatedLinks[article.slug] ?? [];
  const Block = articleBlocks[article.slug];
  const guide = guideCategories[article.slug];
  const guideProducts = guide
    ? products
        .filter((product) => isProductPage(product) && guide.categoryIds.includes(product.categoryId))
        .filter((product) => proteinPer100Kcal(product) !== null)
        .sort((a, b) => (proteinPer100Kcal(b) ?? 0) - (proteinPer100Kcal(a) ?? 0) || proteinPer100(b) - proteinPer100(a))
        .slice(0, 8)
    : [];
  const categoriesSummary = article.slug === "protein-pro-100g-verstehen" ? categoryRows() : [];

  const articleUrl = `${siteUrl}/de/wissen/${article.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Startseite", item: `${siteUrl}/de` },
          { "@type": "ListItem", position: 2, name: "Wissen", item: `${siteUrl}/de/wissen` },
          { "@type": "ListItem", position: 3, name: article.title, item: articleUrl },
        ],
      },
      {
        "@type": "Article",
        headline: article.title,
        description: article.description,
        url: articleUrl,
        inLanguage: "de",
        publisher: { "@type": "Organization", name: "Proteinhaltig.de", url: `${siteUrl}/de` },
        ...(article.image ? { image: `${siteUrl}${article.image.src}` } : {}),
        ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
      },
    ],
  };

  return (
    <main className={ui.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className={ui.prose}>
        <p className={ui.metaLine}>{article.minutes} Minuten Lesezeit</p>
        <h1>{article.title}</h1>
        <p className={ui.lead}>{keepUnits(article.answer ?? article.description)}</p>
        {article.image && (
          <Image
            src={article.image.src}
            alt={article.image.alt}
            width={article.image.width}
            height={article.image.height}
            sizes="(max-width: 768px) calc(100vw - 2.5rem), 704px"
            className={ui.articleImage}
            priority
          />
        )}
        {article.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </article>

      {Block && <Block />}

      {article.sections && (
        <div className={ui.prose}>
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{keepUnits(paragraph)}</p>)}
            </section>
          ))}
          {article.sources && (
            <section>
              <h2>Quellen</h2>
              <ul>
                {article.sources.map((source) => (
                  <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {guide && guideProducts.length > 0 && (
        <section className={ui.section} aria-labelledby="beispiele">
          <div className={ui.sectionHead}>
            <div>
              <h2 id="beispiele">{guide.heading}</h2>
              <p className={ui.sectionLead}>{guide.lead}</p>
            </div>
          </div>
          <div className={ui.tableCard}>
            <table className={ui.table}>
              <thead>
                <tr>
                  <th scope="col">Produkt</th>
                  <th scope="col">Portion / Packung</th>
                  <th scope="col">pro 100 g/ml</th>
                  <th scope="col">pro 100 kcal</th>
                </tr>
              </thead>
              <tbody>
                {guideProducts.map((product) => {
                  const hero = heroAmount(product);
                  const brandName = brandById[product.brandId]?.name ?? "";
                  return (
                    <tr key={product.id}>
                      <th scope="row">
                        <Link href={productPageHref(product)}>{brandName} {product.name}</Link>
                      </th>
                      <td>
                        {hero.basis === "per100" ? "–" : `${format(hero.grams)} g`}
                        {hero.basis !== "per100" && <small> ({hero.label.replace(/^pro /, "")})</small>}
                      </td>
                      <td>{format(proteinPer100(product))} g <small>/ 100 {product.unit}</small></td>
                      <td>{format(proteinPer100Kcal(product) ?? 0)} g</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {categoriesSummary.length > 0 && (
        <section className={ui.section} aria-labelledby="kategorien-ueberblick">
          <div className={ui.sectionHead}>
            <div>
              <h2 id="kategorien-ueberblick">Kategorien im Vergleich</h2>
              <p className={ui.sectionLead}>Durchschnittswerte direkt aus der Datenbank: Protein pro 100 g/ml im Vergleich zu Protein pro 100 kcal.</p>
            </div>
          </div>
          <div className={ui.tableCard}>
            <table className={ui.table}>
              <thead>
                <tr>
                  <th scope="col">Kategorie</th>
                  <th scope="col">Produkte</th>
                  <th scope="col">Ø Protein</th>
                  <th scope="col">Ø pro 100 kcal</th>
                </tr>
              </thead>
              <tbody>
                {categoriesSummary.map((row) => (
                  <tr key={row.id}>
                    <th scope="row"><Link href={`/de/kategorien/${row.id}`}>{row.name}</Link></th>
                    <td>{row.count}</td>
                    <td>{row.unit === "100 g/ml" ? "–" : <>{format(row.average)} g <small>/ {row.unit}</small></>}</td>
                    <td>{format(row.density)} g</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <nav className={`${ui.chips} ${ui.proseChips}`} aria-label="Weiterlesen">
        {related.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
        <Link href="/de/proteinbedarf-rechner">Proteinbedarf berechnen</Link>
        <Link href="/de/wissen">Alle Artikel</Link>
      </nav>
    </main>
  );
}

const relatedLinks: Record<string, { href: string; label: string }[]> = {
  "wie-viel-protein-hat-skyr": [{ href: "/de/wissen/skyr-oder-quark", label: "Skyr oder Quark" }, { href: "/de/kategorien/skyr-quark", label: "Alle Skyr- und Quark-Produkte" }],
  "skyr-oder-quark": [{ href: "/de/wissen/wie-viel-protein-hat-skyr", label: "Wie viel Protein hat Skyr?" }, { href: "/de/wissen/joghurt-mit-viel-protein", label: "Joghurt mit viel Protein" }, { href: "/de/kategorien/skyr-quark", label: "Alle Skyr- und Quark-Produkte" }],
  "joghurt-mit-viel-protein": [{ href: "/de/wissen/wie-viel-protein-hat-skyr", label: "Wie viel Protein hat Skyr?" }, { href: "/de/kategorien/protein-yogurt", label: "Alle Protein-Joghurts" }],
  "protein-pudding-vergleich": [{ href: "/de/kategorien/protein-pudding", label: "Alle Protein-Puddings" }, { href: "/de/wissen/skyr-oder-quark", label: "Skyr oder Quark" }],
  "esn-isoclear-naehrwerte": [{ href: "/de/wissen/proteinpulver-portionsgroesse", label: "Proteinpulver und Portionsgröße" }, { href: "/de/kategorien/protein-powder", label: "Proteinpulver im Vergleich" }],
  "proteinriegel-vergleichen": [{ href: "/de/kategorien/protein-bar", label: "Proteinriegel im Vergleich" }],
  "protein-joghurt-skyr-quark": [{ href: "/de/wissen/wie-viel-protein-hat-skyr", label: "Wie viel Protein hat Skyr?" }, { href: "/de/wissen/joghurt-mit-viel-protein", label: "Joghurt mit viel Protein" }, { href: "/de/wissen/skyr-oder-quark", label: "Skyr oder Quark" }, { href: "/de/kategorien/skyr-quark", label: "Skyr und Quark im Vergleich" }, { href: "/de/kategorien/protein-yogurt", label: "Protein-Joghurt" }],
  "proteinpulver-portionsgroesse": [{ href: "/de/kategorien/protein-powder", label: "Proteinpulver im Vergleich" }],
  "pflanzliches-protein-vergleichen": [{ href: "/de/kategorien/plant-protein", label: "Pflanzliches Protein im Vergleich" }],
  "protein-pro-100g-verstehen": [{ href: "/de/produkte", label: "Alle Produkte" }],
};
