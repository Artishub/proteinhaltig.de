import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { pageMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Proteinprodukte vergleichen",
  description: "Protein in Riegeln, Pulver, Drinks, Skyr und Pudding vergleichen: pro Portion, pro 100 g und pro 100 kcal, jeder Wert mit Quelle und Prüfdatum.",
  path: "/de",
});

// The showcase rotates daily.
export const revalidate = 86400;

const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "Proteinhaltig.de",
      url: `${siteUrl}/de`,
      inLanguage: "de",
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/de/produkte?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      name: "Proteinhaltig.de",
      url: `${siteUrl}/de`,
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }} />
      <HomePage />
    </>
  );
}
