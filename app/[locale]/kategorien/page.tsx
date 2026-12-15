import type { Metadata } from "next";
import Link from "next/link";
import ui from "@/components/ui/ui.module.css";
import { categoryRows } from "@/lib/home-data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Proteinprodukte nach Kategorie",
  description: "Proteinriegel, Pulver, Drinks, Skyr, Quark, Pudding und pflanzliches Protein im Vergleich: Durchschnitt und Spanne pro 100 g und pro 100 kcal.",
  path: "/de/kategorien",
});

const format = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });

export default function CategoriesPage() {
  const rows = categoryRows();
  const maxRange = Math.max(...rows.map((row) => row.max));

  return (
    <main className={ui.page}>
      <header className={ui.pageHead}>
        <h1>Proteinprodukte nach Kategorie</h1>
        <p className={ui.lead}>Wie viel Protein liefern unterschiedliche Produkte für dieselbe Menge an Kalorien? Die letzte Spalte zeigt den Durchschnitt je 100 kcal. Bei gemischten Einheiten findest du die Werte je 100 g und 100 ml getrennt in der Kategorie.</p>
      </header>
      <section className={ui.section} aria-label="Alle Kategorien">
        <div className={ui.tableCard}>
          <table className={`${ui.table} ${ui.productTable}`}>
            <thead>
              <tr>
                <th scope="col">Kategorie</th>
                <th className={ui.hideMobile} scope="col">Produkte</th>
                <th scope="col">Ø Protein</th>
                <th scope="col" className={ui.hideMobile}>Spanne</th>
                <th scope="col">Ø pro 100 kcal</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row">
                    <Link href={`/de/kategorien/${row.id}`}>{row.name}</Link>
                    <small className="block min-[861px]:hidden">{row.count} Produkte</small>
                  </th>
                  <td className={ui.hideMobile}>{row.count}</td>
                  <td>{row.unit === "100 g/ml" ? "–" : <>{format.format(row.average)} g <small>/ {row.unit}</small></>}</td>
                  <td className={ui.hideMobile}>
                    {row.unit === "100 g/ml" ? "–" : <><span className={ui.range} aria-label={`${format.format(row.min)} bis ${format.format(row.max)} g`}>
                      <i style={{ left: `${(row.min / maxRange) * 100}%`, width: `${Math.max(((row.max - row.min) / maxRange) * 100, 1.5)}%` }} />
                    </span>
                    <small>{format.format(row.min)}–{format.format(row.max)} g</small></>}
                  </td>
                  <td>{format.format(row.density)} g</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
