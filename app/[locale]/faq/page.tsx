import type { Metadata } from "next";
import Link from "next/link";
import ui from "@/components/ui/ui.module.css";
import { faq, faqCategories } from "@/lib/content/faq";
import { pageMetadata } from "@/lib/seo";
import styles from "./faq.module.css";

export const metadata: Metadata = pageMetadata({
  title: "FAQ: Protein in Skyr, Riegeln und Pudding",
  description: "Wie viel Protein haben Skyr, Proteinriegel und Protein-Pudding? Antworten aus der Datenbank, dazu EU-Grenzwerte und der Tagesbedarf laut DGE.",
  path: "/de/faq",
});

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
  };

  return (
    <main className={ui.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className={ui.pageHead}>
        <h1>Häufige Fragen zu Protein</h1>
        <p className={ui.lead}>Die Zahlen in den Antworten kommen direkt aus der Produktdatenbank und ändern sich mit ihr.</p>
        <nav className={ui.chips} aria-label="Themen">
          <a href="#methodik">Quellen und Berechnung</a>
          {faqCategories.map((category) => <a key={category.id} href={`#${category.id}`}>{category.title}</a>)}
        </nav>
      </header>
      {faqCategories.map((category) => (
        <section key={category.id} id={category.id} className={`${ui.section} ${styles.group}`} aria-labelledby={`${category.id}-title`}>
          <h2 id={`${category.id}-title`}>{category.title}</h2>
          <div className={styles.list}>
            {category.items.map((item) => (
              <article key={item.question} className={styles.item}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
                {item.href && <Link href={item.href}>{item.linkLabel}</Link>}
              </article>
            ))}
          </div>
        </section>
      ))}
      <section className={`${ui.section} ${styles.group}`} aria-labelledby="methodik">
        <h2 id="methodik">Quellen und Berechnung</h2>
        <div className={styles.list}>
          <article className={styles.item}>
            <h3>Woher kommen die Angaben?</h3>
            <p>Wir verwenden Nährwerttabellen von Herstellern, Händlern und aus Nährwertdatenbanken. Auf der Produktseite findest du unter „Quelle“ den Link, die Art der Quelle und das Prüfdatum. Rezepturen können sich ändern. Vergleiche deshalb die Sorte und die Angaben auf deiner Packung.</p>
            <p>Bei Abweichungen kannst du uns über „Wert falsch? Hinweis senden“ auf der Produktseite die Sorte, Packungsgröße und ein Foto der Nährwerttabelle schicken.</p>
          </article>
          <article className={styles.item}>
            <h3>Wie viel Protein steckt in einer Portion?</h3>
            <p>Wir multiplizieren die Gramm Protein je 100 g oder 100 ml mit der Portionsgröße in derselben Einheit und teilen durch 100. Für die ganze Packung verwenden wir stattdessen den Packungsinhalt. Eine Portion entspricht nur dann der ganzen Packung, wenn beide gleich groß sind.</p>
            <p>Für Protein pro 100 kcal teilen wir die Proteinmenge durch die Kilokalorien derselben Menge und multiplizieren mit 100. Wir zeigen Proteinwerte mit höchstens einer Nachkommastelle an.</p>
          </article>
          <article className={styles.item}>
            <h3>Welche Produkte zählen zum Durchschnitt?</h3>
            <p>Jede Sorte zählt in ihrer Kategorie einmal, auch wenn sie in mehreren Größen erhältlich ist. Für die Berechnung verwenden wir die auf der Produktseite gezeigte Hauptgröße. Alle Sorten zählen gleich viel, unabhängig davon, wie oft sie verkauft werden.</p>
            <p>Im Preisvergleich teilen wir deinen Packungspreis durch die Gramm Protein der Packung und multiplizieren das Ergebnis mit 25 oder 100. Der Preis gilt nur für die gewählte Größe.</p>
            <Link href="/de/produkte/vergleich">Produkte und Preise vergleichen</Link>
          </article>
        </div>
      </section>
    </main>
  );
}
