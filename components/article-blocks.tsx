import Link from "next/link";
import ui from "@/components/ui/ui.module.css";
import {
  classicSkyr,
  isoclearPowders,
  lowFatQuark,
  ordinaryYogurts,
  plainSkyr,
  proteinPuddings,
  proteinYogurts,
  range,
} from "@/lib/content/article-data";
import { brandById } from "@/lib/data/brands";
import { packageProtein, proteinPer100, type Product } from "@/lib/data/products";
import { productPageHref } from "@/lib/page-routing";

// Data tables of the Wissen articles, keyed by slug.

const numberFormat = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const n = (value: number) => numberFormat.format(value);
const g = (value: number) => `${n(value)} g`;
const span = ({ min, max }: { min: number; max: number }, unit: string) => (n(min) === n(max) ? `${n(min)} ${unit}` : `${n(min)}–${n(max)} ${unit}`).trim();
const kcalOf = (product: Product) => product.nutritionPer100.energyKcal;
const sugarOf = (product: Product) => product.nutritionPer100.sugar;
const fatOf = (product: Product) => product.nutritionPer100.fat;
const fullName = (product: Product) => `${brandById[product.brandId]?.name ?? ""} ${product.name}`.trim();

type Row = { key: string; label: string; href?: string; cells: string[] };

function ArticleTable({ id, title, lead, columns, rows }: { id: string; title: string; lead: string; columns: string[]; rows: Row[] }) {
  return (
    <section className={ui.section} aria-labelledby={id}>
      <div className={ui.sectionHead}>
        <div>
          <h2 id={id}>{title}</h2>
          <p className={ui.sectionLead}>{lead}</p>
        </div>
      </div>
      <div className={ui.tableCard}>
        <table className={ui.table}>
          <thead>
            <tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <th scope="row">
                  {!row.href ? row.label : row.href.startsWith("/")
                    ? <Link href={row.href}>{row.label}</Link>
                    : <a href={row.href} target="_blank" rel="noreferrer">{row.label}</a>}
                </th>
                {row.cells.map((cell, index) => <td key={columns[index + 1]}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function packageCell(product: Product) {
  const total = packageProtein(product);
  return total === null ? "–" : `${g(total)} (${product.packageSize} g)`;
}

const skyrAmounts = [100, 150, 200, 250, 400, 450, 500];

function SkyrTables() {
  const protein = range(classicSkyr, proteinPer100);
  const kcal = range(classicSkyr, kcalOf);
  return (
    <>
      <ArticleTable
        id="skyr-menge"
        title="Protein und Kalorien nach Menge"
        lead={`Berechnet aus ${classicSkyr.length} fettarmen Naturskyrs in der Datenbank.`}
        columns={["Menge", "Protein", "kcal"]}
        rows={skyrAmounts.map((amount) => ({
          key: String(amount),
          label: `${amount} g Skyr`,
          cells: [
            span({ min: (protein.min * amount) / 100, max: (protein.max * amount) / 100 }, "g"),
            span({ min: Math.round((kcal.min * amount) / 100), max: Math.round((kcal.max * amount) / 100) }, ""),
          ],
        }))}
      />
      <ArticleTable
        id="skyr-marken"
        title="Naturskyr nach Marke"
        lead="Sortiert nach Protein pro 100 g. Die Quelle steht auf der Produktseite."
        columns={["Skyr", "pro 100 g", "pro Becher", "kcal / 100 g"]}
        rows={plainSkyr.map((product) => ({
          key: product.id,
          label: fullName(product),
          href: productPageHref(product),
          cells: [g(proteinPer100(product)), packageCell(product), n(kcalOf(product))],
        }))}
      />
    </>
  );
}

function SkyrQuarkTable() {
  const row = (label: string, items: Product[]): Row => ({
    key: label,
    label,
    cells: [span(range(items, proteinPer100), "g"), span(range(items, kcalOf), "kcal"), span(range(items, sugarOf), "g"), span(range(items, fatOf), "g")],
  });
  const plain = ordinaryYogurts[1];
  return (
    <ArticleTable
      id="skyr-quark-werte"
      title="Magerquark, Skyr und Joghurt pro 100 g"
      lead={`Spanne aus ${lowFatQuark.length} Magerquarks und ${classicSkyr.length} fettarmen Naturskyrs, dazu ein normaler Naturjoghurt zum Vergleich.`}
      columns={["Produkt", "Protein", "Kalorien", "Zucker", "Fett"]}
      rows={[
        row("Magerquark", lowFatQuark),
        row("Naturskyr", classicSkyr),
        { key: "joghurt", label: "Naturjoghurt, 3,5 % Fett", href: plain.url, cells: [g(plain.protein), `${plain.kcal} kcal`, g(plain.sugar), "3,5 g"] },
      ]}
    />
  );
}

function YogurtTable() {
  const rows = [
    ...proteinYogurts.map((product) => ({
      protein: proteinPer100(product),
      row: { key: product.id, label: fullName(product), href: productPageHref(product), cells: [g(proteinPer100(product)), packageCell(product), n(kcalOf(product)), g(sugarOf(product))] },
    })),
    ...ordinaryYogurts.map((yogurt) => ({
      protein: yogurt.protein,
      row: { key: yogurt.name, label: yogurt.name, href: yogurt.url, cells: [g(yogurt.protein), "–", n(yogurt.kcal), g(yogurt.sugar)] },
    })),
  ];
  return (
    <ArticleTable
      id="joghurt-werte"
      title="Protein in Joghurt"
      lead="Protein-Joghurts aus der Datenbank und drei normale Joghurts zum Vergleich, sortiert nach Protein pro 100 g."
      columns={["Joghurt", "pro 100 g", "pro Becher", "kcal / 100 g", "Zucker / 100 g"]}
      rows={rows.map(({ row }) => row)}
    />
  );
}

function PuddingTable() {
  const brandIds = Array.from(new Set(proteinPuddings.map((product) => product.brandId)));
  const groups = brandIds
    .map((brandId) => ({ brandId, items: proteinPuddings.filter((product) => product.brandId === brandId) }))
    .sort((a, b) => b.items.length - a.items.length || a.brandId.localeCompare(b.brandId));
  return (
    <ArticleTable
      id="pudding-marken"
      title="Protein-Pudding nach Marke"
      lead={`Werte pro 100 g aus ${proteinPuddings.length} Puddings, Mousses und Grießpuddings, Marken mit den meisten Sorten zuerst.`}
      columns={["Marke", "Sorten", "Protein", "Kalorien", "Zucker"]}
      rows={groups.map(({ brandId, items }) => ({
        key: brandId,
        label: brandById[brandId]?.name ?? brandId,
        href: `/de/marken/${brandId}`,
        cells: [String(items.length), span(range(items, proteinPer100), "g"), span(range(items, kcalOf), "kcal"), span(range(items, sugarOf), "g")],
      }))}
    />
  );
}

function IsoclearTable() {
  const serving = (value: number) => (value * 30) / 100;
  return (
    <ArticleTable
      id="isoclear-sorten"
      title="Alle Sorten nach Protein"
      lead="Portion mit 30 g Pulver, berechnet aus den Angaben pro 100 g. Mit * markierte Sorten stammen aus der Nährwertdatenbank FDDB, alle anderen von ESN."
      columns={["Sorte", "Protein / 30 g", "kcal / 30 g", "Zucker / 30 g", "Protein / 100 g"]}
      rows={isoclearPowders.map((product) => ({
        key: product.id,
        label: `${product.name.replace(/^Isoclear Whey Protein Isolate /, "")}${product.verificationStatus === "nutrition_database_verified" ? " *" : ""}`,
        href: productPageHref(product),
        cells: [g(serving(proteinPer100(product))), n(Math.round(serving(kcalOf(product)))), g(serving(sugarOf(product))), g(proteinPer100(product))],
      }))}
    />
  );
}

export const articleBlocks: Record<string, () => React.JSX.Element> = {
  "wie-viel-protein-hat-skyr": SkyrTables,
  "skyr-oder-quark": SkyrQuarkTable,
  "joghurt-mit-viel-protein": YogurtTable,
  "protein-pudding-vergleich": PuddingTable,
  "esn-isoclear-naehrwerte": IsoclearTable,
};
