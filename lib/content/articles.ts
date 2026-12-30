import {
  classicSkyr,
  flavouredSkyr,
  isoclearPowders,
  lowFatQuark,
  ordinaryYogurts,
  productById,
  proteinPuddings,
  proteinQuark,
  range,
  semolinaPuddings,
} from "@/lib/content/article-data";
import { skyrStats } from "@/lib/content/skyr";
import { products, proteinEnergyShare, proteinPer100 } from "@/lib/data/products";
import { isProductPage } from "@/lib/page-routing";
import { dgeProteinUrl, euClaimsRegulationUrl } from "@/lib/protein-context";

export type Article = {
  slug: string;
  title: string;
  description: string;
  minutes: number;
  body: string[];
  /** Answer to the title question, shown first. Articles without one start with the description. */
  answer?: string;
  sections?: { heading: string; paragraphs: string[] }[];
  sources?: { label: string; url: string }[];
  publishedAt?: string;
  image?: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
};

const format = (value: number) => new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(value);
const skyr = skyrStats(products.filter(isProductPage));
// Answers "wie viel Protein hat 500 g Skyr" with the database's natural skyr range.
const skyrSentence = skyr ? `Naturskyr hat in der Datenbank ${format(skyr.min)} bis ${format(skyr.max)} g Protein pro 100 g. 500 g Skyr liefern also ${format(skyr.min * 5)} bis ${format(skyr.max * 5)} g Protein.` : null;

const span = ({ min, max }: { min: number; max: number }) => (min === max ? format(min) : `${format(min)} bis ${format(max)}`);
const classic = range(classicSkyr, proteinPer100);
const flavoured = range(flavouredSkyr, proteinPer100);
const quark = range(lowFatQuark, proteinPer100);
const flavouredQuark = range(proteinQuark, proteinPer100);
const arlaNatural = productById("arla-skyr-natur-450");
const arlaVanilla = productById("arla-skyr-vanille-450");
const ehrmannSkyr = productById("ehrmann-high-protein-skyr-natural-450");
const topYogurt = productById("mevgal-high-protein-griechischer-joghurt-natur-180");
const fage = productById("fage-total-0-2-fett-450");
const [greekYogurt, plainYogurt, greekStyleYogurt] = ordinaryYogurts;
const energyShare = (yogurt: { protein: number; kcal: number }) => Math.round(((yogurt.protein * 4) / yogurt.kcal) * 100);
const isoclearServing = 30;
const isoclear = range(isoclearPowders, (product) => (proteinPer100(product) * isoclearServing) / 100);
const isoclearSugar = range(isoclearPowders, (product) => (product.nutritionPer100.sugar * isoclearServing) / 100);
const isoclearDrink = productById("esn-isoclear-protein-clear-drink-fresh-cherry-500");
const designerWhey = products.filter((product) => product.brandId === "esn" && /^designer whey/i.test(product.name));

const oekotestDairySource = { label: "Öko-Test: Joghurt, Skyr und Quark, wie unterscheiden sich die Produkte?", url: "https://www.oekotest.de/essen-trinken/joghurt-skyr-und-quark-wie-unterscheiden-sich-die-produkte_15455_1.html" };
const testSkyrSource = { label: "Stiftung Warentest: Skyr, Nährwerte im Vergleich mit Quark und Joghurt", url: "https://www.test.de/Skyr-Was-ist-das-Besondere-an-diesem-neuen-Milchprodukt-4950572-4951722/" };
const dgeSource = { label: "DGE: Referenzwerte für die Proteinzufuhr", url: dgeProteinUrl };
const claimsSource = { label: "EU-Verordnung 1924/2006: Angaben „Proteinquelle“ und „hoher Proteingehalt“", url: euClaimsRegulationUrl };

export const articles: Article[] = [
  {
    slug: "wie-viel-protein-hat-skyr",
    title: "Wie viel Protein hat Skyr?",
    description: `Naturskyr hat ${span(classic)} g Protein pro 100 g. Tabelle für 100 bis 500 g Skyr, Werte nach Marke und der Unterschied zu Skyr mit Geschmack.`,
    minutes: 3,
    publishedAt: "2026-12-30",
    body: [],
    answer: `Naturskyr hat ${span(classic)} g Protein pro 100 g. In 500 g Skyr stecken also ${format(classic.min * 5)} bis ${format(classic.max * 5)} g Protein, in einem 450-g-Becher Arla Skyr Natur ${format(proteinPer100(arlaNatural) * 4.5)} g.`,
    sections: [
      {
        heading: "Hat Skyr mit Geschmack weniger Protein?",
        paragraphs: [
          `Ja. Die Sorten mit Vanille oder Frucht kommen in unserer Datenbank auf ${span(flavoured)} g pro 100 g. Bei Arla hat Vanille ${format(proteinPer100(arlaVanilla))} g Protein und ${format(arlaVanilla.nutritionPer100.sugar)} g Zucker, Natur dagegen ${format(proteinPer100(arlaNatural))} g Protein und ${format(arlaNatural.nutritionPer100.sugar)} g Zucker.`,
          `Auch „High Protein“ auf dem Becher heißt nicht automatisch mehr. Der Ehrmann High Protein Skyr Natural liegt mit ${format(proteinPer100(ehrmannSkyr))} g unter dem normalen Naturskyr, hat aber mit ${format(ehrmannSkyr.nutritionPer100.energyKcal)} kcal auch weniger Kalorien.`,
        ],
      },
      {
        heading: "Warum hat Skyr so viel Protein?",
        paragraphs: [
          "Skyr wird aus entrahmter Milch gemacht, die gesäuert, mit Lab dickgelegt und dann stark entwässert wird. Laut Öko-Test braucht man dafür etwa viermal so viel Milch wie für Joghurt. Das Protein bleibt zum großen Teil in der festen Masse, deshalb ist es dort dichter gepackt.",
        ],
      },
      {
        heading: "Wie viel vom Tagesbedarf deckt ein Becher?",
        paragraphs: [
          `Die DGE nennt für Erwachsene unter 65 Jahren 0,8 g Protein pro kg Körpergewicht am Tag. Bei 70 kg sind das 56 g. Ein 450-g-Becher mit ${format(proteinPer100(arlaNatural) * 4.5)} g liefert davon knapp 90 Prozent, eine 150-g-Portion rund 30 Prozent.`,
        ],
      },
    ],
    sources: [oekotestDairySource, dgeSource],
  },
  {
    slug: "skyr-oder-quark",
    title: "Skyr oder Quark: Was hat mehr Protein?",
    description: "Magerquark und Skyr im Vergleich: Protein, Kalorien, Zucker, Fett und Calcium pro 100 g, dazu der Unterschied in der Herstellung.",
    minutes: 3,
    publishedAt: "2026-12-30",
    body: [],
    answer: `Magerquark hat etwas mehr Protein: ${span(quark)} g pro 100 g, Naturskyr ${span(classic)} g. Kalorien, Zucker und Fett sind fast gleich. Skyr enthält dafür mehr Calcium.`,
    sections: [
      {
        heading: "Was ist der Unterschied zwischen Skyr und Quark?",
        paragraphs: [
          "Beide entstehen aus Milch, die mit Milchsäurebakterien gesäuert und mit Lab dickgelegt wird. Skyr entsteht klassisch aus entrahmter Milch, Magerquark ebenfalls. Quark gibt es auch mit Sahne und dann mit deutlich mehr Fett, und auch cremiger Skyr kann um die 5 g Fett pro 100 g haben.",
          "Joghurt kommt ohne Lab aus und wird nicht so stark entwässert. Deshalb hat normaler Naturjoghurt weniger als halb so viel Protein. Wer kein tierisches Lab essen möchte, sollte bei Skyr und Quark auf den Hinweis „vegetarisch“ oder „mikrobielles Lab“ achten.",
        ],
      },
      {
        heading: "Was hat mehr Calcium?",
        paragraphs: [
          "Skyr. Stiftung Warentest nennt 151 mg Calcium pro 100 g Skyr und 92 mg pro 100 g Magerquark. Fettarmer Joghurt liegt mit 143 mg nahe am Skyr.",
        ],
      },
      {
        heading: "Gilt das auch für Quark mit Geschmack?",
        paragraphs: [
          `Nein, hier hilft nur das Etikett. Quarkcremes und Protein-Quarks mit Frucht oder Vanille reichen in unserer Datenbank von ${span(flavouredQuark)} g Protein pro 100 g. Der Protein Quark Erdbeere von Exquisa hat mit ${format(proteinPer100(productById("exquisa-protein-quark-erdbeere-400")))} g deutlich weniger als einfacher Magerquark.`,
        ],
      },
    ],
    sources: [testSkyrSource, oekotestDairySource, { label: "ALDI SÜD: Milsani Naturjoghurt 3,5 % Fett", url: plainYogurt.url }],
  },
  {
    slug: "joghurt-mit-viel-protein",
    title: "Joghurt mit viel Protein im Vergleich",
    description: `Welcher Joghurt hat am meisten Protein? Protein-Joghurts, griechischer Joghurt und Naturjoghurt pro 100 g und pro Becher im Vergleich.`,
    minutes: 3,
    publishedAt: "2026-12-30",
    body: [],
    answer: `Am meisten Protein hat in unserer Datenbank der Mevgal High Protein Griechischer Joghurt Natur mit ${format(proteinPer100(topYogurt))} g pro 100 g, danach folgt Fage Total 0,2 % mit ${format(proteinPer100(fage))} g. Normaler Naturjoghurt hat rund ${format(Math.round(plainYogurt.protein))} g.`,
    sections: [
      {
        heading: "Hat griechischer Joghurt viel Protein?",
        paragraphs: [
          `Nur manche Sorten. Der klassische griechische Joghurt mit 10 % Fett von Mevgal hat ${format(greekYogurt.protein)} g Protein und ${greekYogurt.kcal} kcal pro 100 g. Die fettarme High-Protein-Sorte derselben Marke hat ${format(proteinPer100(topYogurt))} g Protein bei ${format(topYogurt.nutritionPer100.energyKcal)} kcal.`,
          `Joghurt „griechischer Art“ kann sogar weniger Protein haben als einfacher Naturjoghurt. Der Lyttos Sahnejoghurt kommt auf ${format(greekStyleYogurt.protein)} g, der Milsani Naturjoghurt auf ${format(plainYogurt.protein)} g.`,
        ],
      },
      {
        heading: "Was bedeutet „High Protein“ auf dem Becher?",
        paragraphs: [
          "In der EU darf „hoher Proteingehalt“ auf der Packung stehen, wenn mindestens 20 Prozent der Kalorien aus Protein stammen. Eine Mindestmenge in Gramm gibt es nicht.",
          `Die Grenze ist bei Joghurt schnell erreicht. Beim Milsani Naturjoghurt kommen rechnerisch schon ${energyShare(plainYogurt)} Prozent der Kalorien aus Protein, beim Mevgal High Protein sind es ${Math.round((proteinEnergyShare(topYogurt) ?? 0) * 100)} Prozent. Vergleiche deshalb die Gramm pro 100 g.`,
        ],
      },
      {
        heading: "Gibt es Alternativen mit ähnlich viel Protein?",
        paragraphs: [
          `Ja. Naturskyr hat ${span(classic)} g und Magerquark ${span(quark)} g Protein pro 100 g.`,
        ],
      },
    ],
    sources: [
      claimsSource,
      ...ordinaryYogurts.map((yogurt) => ({ label: `ALDI SÜD: ${yogurt.name}`, url: yogurt.url })),
    ],
  },
  {
    slug: "protein-pudding-vergleich",
    title: "Protein-Pudding im Vergleich",
    description: `${proteinPuddings.length} Protein-Puddings, Mousses und Grießpuddings nach Marke: Protein, Kalorien und Zucker pro 100 g und was Verbraucherschützer dazu sagen.`,
    minutes: 4,
    publishedAt: "2026-12-30",
    body: [],
    answer: "Die meisten Protein-Puddings haben 10 g Protein pro 100 g, ein 200-g-Becher liefert also 20 g. Beim Protein unterscheiden sich die Marken kaum, bei Kalorien und Zucker schon eher.",
    sections: [
      {
        heading: "Welche Sorten haben weniger Protein?",
        paragraphs: [
          `Grießpudding. Die ${semolinaPuddings.length} Sorten in unserer Datenbank haben nur ${span(range(semolinaPuddings, proteinPer100))} g Protein pro 100 g. Auch die Ehrmann-Becher mit Schokostückchen oder Kreatin liegen mit ${format(proteinPer100(productById("ehrmann-high-protein-pudding-white-choc-chocsplits-230")))} g unter den üblichen 10 g, sind mit 230 g aber größer und kommen so ebenfalls auf 20 g pro Becher.`,
        ],
      },
      {
        heading: "Womit ist Protein-Pudding gesüßt?",
        paragraphs: [
          "Meist mit Süßstoffen. Die Verbraucherzentrale Niedersachsen fand bei drei Puddings Acesulfam K, Sucralose, Cyclamat und Saccharin, dazu Verdickungsmittel und Aromen.",
          "Der Hinweis „mit Süßungsmitteln“ gehört zum Produktnamen. Bei einer Untersuchung von 25 Protein-Puddings stand er 2022 in acht Fällen nur klein auf der Rückseite. Ein Blick auf die Zutatenliste lohnt sich also.",
        ],
      },
      {
        heading: "Lohnt sich Protein-Pudding?",
        paragraphs: [
          `Nötig ist er nicht. 20 g Protein stecken auch in rund ${Math.round(2000 / (lowFatQuark.reduce((sum, product) => sum + proteinPer100(product), 0) / lowFatQuark.length) / 10) * 10} g Magerquark, ohne Süßstoffe. Die Verbraucherzentrale Niedersachsen rät eher zu normalen Lebensmitteln.`,
          "Oft kostet das Extra-Protein auch mehr. Die Verbraucherzentrale Hamburg verglich 2025 vierzehn Protein-Produkte mit ähnlichen Produkten ohne Zusatz. Im Schnitt waren sie 88 Prozent teurer. Als Dessert mit wenig Zucker kann der Pudding trotzdem passen.",
        ],
      },
    ],
    sources: [
      { label: "Verbraucherzentrale Niedersachsen: High-Protein-Pudding im Check (2025)", url: "https://www.verbraucherzentrale-niedersachsen.de/themen/ernaehrung-lebensmittel/gesunde-ernaehrung/high-protein-pudding-im-check-wie-gesund-sind-die-eiweiss-desserts-wirklich" },
      { label: "Verbraucherzentrale Hamburg: Was Produkte mit extra Protein wirklich taugen (2025)", url: "https://www.vzhh.de/themen/lebensmittel-ernaehrung/ernaehrungstrends/was-produkte-extra-protein-wirklich-taugen" },
      { label: "Öko-Test/dpa: Proteinpudding, Hinweis auf Süßungsmittel fehlt häufig (2022)", url: "https://www.oekotest.de/essen-trinken/Proteinpudding-Extra-Hinweis-auf-Suessungsmittel-fehlt-haeufig_13300_1.html" },
    ],
  },
  {
    slug: "esn-isoclear-naehrwerte",
    title: "ESN Isoclear: Kalorien und Protein nach Sorte",
    description: `Protein, Kalorien und Zucker von ${isoclearPowders.length} ESN-Isoclear-Sorten pro 30-g-Portion und pro 100 g Pulver, mit Quelle für jede Sorte.`,
    minutes: 3,
    publishedAt: "2026-12-30",
    body: [],
    answer: `Eine 30-g-Portion ESN Isoclear hat je nach Sorte ${span(isoclear)} g Protein und rund ${Math.round((range(isoclearPowders, (product) => product.nutritionPer100.energyKcal).min * isoclearServing) / 100)} bis ${Math.round((range(isoclearPowders, (product) => product.nutritionPer100.energyKcal).max * isoclearServing) / 100)} kcal. Zucker ist mit höchstens ${format(isoclearSugar.max)} g kaum enthalten.`,
    sections: [
      {
        heading: "Wie wird Isoclear gemischt?",
        paragraphs: [
          "ESN empfiehlt 30 g Pulver auf 500 ml Wasser. Zuerst kommen 300 ml kaltes Wasser in den Shaker, nach 5 bis 10 Minuten Ruhezeit die restlichen 200 ml. Der Schaum setzt sich danach in etwa einer Minute.",
          "Mit Wasser gemischt ändern sich Protein und Kalorien nicht. Pro 100 ml fertigem Getränk sind es knapp 5 g Protein.",
        ],
      },
      {
        heading: "Isoclear oder Designer Whey?",
        paragraphs: [
          `Isoclear ist ein Molkenproteinisolat, schmeckt fruchtig und hat fast kein Fett. ESN Designer Whey ist cremig und hat je nach Sorte ${span(range(designerWhey, proteinPer100))} g Protein und ${span(range(designerWhey, (product) => product.nutritionPer100.fat))} g Fett pro 100 g. Laut ESN ist Isoclear laktosefrei. Vegan ist es nicht, denn das Protein stammt aus Milch.`,
        ],
      },
      {
        heading: "Und das fertige Isoclear-Getränk?",
        paragraphs: [
          `Die 500-ml-Flasche hat ${format(proteinPer100(isoclearDrink) * 5)} g Protein und ${format(isoclearDrink.nutritionPer100.energyKcal * 5)} kcal, also etwas weniger Protein als ein Shake aus 30 g Pulver.`,
        ],
      },
    ],
    sources: [
      { label: "ESN: Isoclear Whey Protein Isolate, Nährwerte nach Sorte", url: "https://www.esn.com/products/esn-isoclear-whey-isolate" },
      { label: "ESN: Isoclear Product Guide, Zubereitung", url: "https://www.esn.com/blogs/news/how-to-isoclear" },
    ],
  },
  {
    slug: "protein-pro-100g-verstehen",
    title: "Protein pro 100 g verstehen",
    description: "Warum Protein pro 100 g der faire Startpunkt für Riegel, Joghurt, Skyr und Pulver ist.",
    minutes: 3,
    image: {
      src: "/images/wissen/protein-pro-100g.webp",
      alt: "Messgefäß mit Hülsenfrüchten, Ei, Tofu und Joghurt in einer geometrischen Illustration",
      width: 1200,
      height: 800,
    },
    body: [
      "Proteinprodukte wirken erst vergleichbar, wenn alle Werte auf derselben Basis stehen. Darum startet Proteinhaltig.de mit Protein pro 100 g oder 100 ml.",
      "Ein Riegel mit 35 g Protein pro 100 g klingt hoch. Bei 55 g Packungsgröße sind es aber rund 19 g pro Riegel. Ein Skyr mit 11 g pro 100 g liefert in einem 500-g-Becher deutlich mehr Gesamtprotein.",
      "Für den Alltag zählt beides: der normierte Wert für den fairen Vergleich und das Gesamtprotein pro Packung oder Portion.",
    ],
  },
  {
    slug: "proteinriegel-vergleichen",
    title: "Proteinriegel vergleichen",
    description: "Proteinriegel nach Protein pro 100 g, Protein pro Riegel und Nährwerten einordnen.",
    minutes: 3,
    image: {
      src: "/images/wissen/proteinriegel-vergleichen.webp",
      alt: "Vier neutrale Proteinriegel in einer geometrischen Illustration",
      width: 1200,
      height: 800,
    },
    body: [
      "Proteinriegel unterscheiden sich stark: Manche liefern vor allem Protein, andere sind eher ein Snack mit Proteinclaim.",
      "Vergleiche zuerst Protein pro 100 g, dann die Riegelgröße. Ein kleiner Riegel mit hohem Prozentwert kann weniger Protein liefern als ein größerer Riegel mit moderatem Wert.",
      "Zusätzlich lohnen sich Zucker, Fett, Kalorien und Ballaststoffe. Der höchste Proteinwert ist nicht automatisch das passendste Produkt.",
    ],
  },
  {
    slug: "protein-joghurt-skyr-quark",
    title: "Protein-Joghurt, Skyr und Quark",
    description: "Kühlregal-Produkte nach Protein pro 100 g und Bechergröße vergleichen.",
    minutes: 3,
    image: {
      src: "/images/wissen/protein-joghurt-skyr-quark.webp",
      alt: "Drei Schalen mit Joghurt, Skyr und Quark in einer geometrischen Illustration",
      width: 1200,
      height: 800,
    },
    body: [
      "Protein-Joghurt, Skyr und Quark sind oft alltagstauglicher als Spezialprodukte, weil die Packungen größer und die Zutatenlisten kürzer sein können.",
      ...(skyrSentence ? [skyrSentence] : []),
      "Der 100-g-Wert zeigt die Dichte. Die Bechergröße zeigt, wie viel Protein tatsächlich zusammenkommt.",
      "Gerade bei 200-g- und 500-g-Packungen lohnt der Blick auf Gesamtprotein, Zucker und Kalorien pro Packung.",
    ],
  },
  {
    slug: "proteinpulver-portionsgroesse",
    title: "Proteinpulver und Portionsgröße",
    description: "Warum Pulver pro 100 g und pro Portion getrennt gelesen werden sollte.",
    minutes: 2,
    body: [
      "Proteinpulver hat sehr hohe Werte pro 100 g. Getrunken wird aber meist eine Portion von 25 bis 35 g.",
      "Darum zeigt Proteinhaltig.de Pulver mit einer Portionsgröße. So wird aus 76 g Protein pro 100 g ein realer Shake-Wert von etwa 23 g bei 30 g Pulver.",
      "Für genaue Planung zählt zusätzlich, womit das Pulver gemischt wird: Wasser, Milch oder Pflanzendrink ändern Kalorien und Proteinmenge.",
    ],
  },
  {
    slug: "pflanzliches-protein-vergleichen",
    title: "Pflanzliches Protein vergleichen",
    description: "Soja-, Erbsen- und andere pflanzliche Proteinprodukte nach Protein pro 100 g/ml, Packung und Quelle einordnen.",
    minutes: 3,
    body: [
      "Pflanzliche Proteinprodukte brauchen denselben nüchternen Vergleich wie Milchprodukte: Protein pro 100 g oder 100 ml, Packungsgröße, Nährwerte.",
      "Ein Drink mit 5 g Protein pro 100 ml kann als 250-ml-Portion sinnvoll sein, liegt aber anders als ein Skyr oder Riegel.",
      "Der Produktvergleich hilft, Claims und Portionsgrößen auseinanderzuhalten.",
    ],
  },
];

export const articleBySlug = Object.fromEntries(articles.map((article) => [article.slug, article]));

export const homepageArticleSlugs = [
  "protein-pro-100g-verstehen",
  "proteinriegel-vergleichen",
  "protein-joghurt-skyr-quark",
];
