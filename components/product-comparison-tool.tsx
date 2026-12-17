"use client";

import { productMatcher } from "@/lib/product-search";

import Link from "next/link";
import { PackPrice } from "./pack-price";
import { trackEvent } from "@/lib/analytics";
import { useSearchParams } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown, Copy, Search, X } from "lucide-react";
import {
  type Product,
  packageEnergyKcal,
  proteinPer100,
  packageProtein,
  proteinPer100Kcal,
  servingProtein,
  varietyNotice,
  sizeLabel,
} from "@/lib/data/product-utils";

// Options come from the server page (sorted, with brand, category and page link), so the product
// database is not bundled into the browser JavaScript.
export type CompareProduct = Product & { href: string; brandName: string; categoryName: string };
const OptionsContext = createContext<CompareProduct[]>([]);

type Metric = {
  label: string;
  value: (product: Product) => string;
  emphasized?: boolean;
};

const metrics: Metric[] = [
  { label: "Protein pro 100 g/ml", value: (product) => formatGrams(proteinPer100(product)), emphasized: true },
  { label: "Protein pro Packung", value: (product) => formatGrams(packageProtein(product)), emphasized: true },
  { label: "Protein pro Portion", value: (product) => product.servingSize ? `${formatGrams(servingProtein(product))} (${product.servingSize} ${product.unit})` : "/" },
  { label: "Protein pro 100 kcal", value: (product) => formatGrams(proteinPer100Kcal(product)) },
  { label: "Packungsgröße", value: sizeLabel },
  { label: "Energie pro 100 g/ml", value: (product) => `${formatNumber(product.nutritionPer100.energyKcal)} kcal` },
  { label: "Energie pro Packung", value: (product) => formatKcal(packageEnergyKcal(product)) },
  { label: "Kohlenhydrate pro 100 g/ml", value: (product) => formatNutrition(product, "carbohydrates") },
  { label: "davon Zucker pro 100 g/ml", value: (product) => formatNutrition(product, "sugar") },
  { label: "Fett pro 100 g/ml", value: (product) => formatNutrition(product, "fat") },
  { label: "Salz pro 100 g/ml", value: (product) => formatNutrition(product, "salt") },
];

export function ProductComparisonTool({ options }: { options: CompareProduct[] }) {
  const searchParams = useSearchParams();
  const [selectedIds, setSelectedIds] = useState<string[]>(() => initialSelection(searchParams, options));
  const [copied, setCopied] = useState(false);
  const slots = selectedIds.map((id) => options.find((product) => product.id === id));
  const selectedProducts = slots.filter(isProduct);

  useEffect(() => {
    const params = new URLSearchParams();
    const ids = selectedIds.filter(Boolean);
    if (ids.length) params.set("products", ids.join(","));
    const query = params.toString();
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
    setCopied(false);
  }, [selectedIds]);

  const setSlot = (index: number, id: string) => {
    setSelectedIds((current) => current.map((value, slot) => slot === index ? id : value));
    if (id) trackEvent("compare_add", { product_id: id, slot: index + 1 });
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    trackEvent("compare_share", { count: selectedProducts.length });
  };

  return (
    <OptionsContext.Provider value={options}>
    <div>
      <section className="rounded-[18px] border border-ash bg-mist p-4 md:p-6" aria-labelledby="selection-title">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="selection-title" className="text-2xl font-semibold tracking-[-0.02em]">Bis zu vier Produkte</h2>
          </div>
          {selectedProducts.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copyLink}
                className="focus-ring inline-flex h-9 items-center gap-2 rounded-md border border-ash bg-paper px-3 text-sm hover:border-marigold"
              >
                {copied ? <Check size={14} strokeWidth={1.75} aria-hidden="true" /> : <Copy size={14} strokeWidth={1.75} aria-hidden="true" />}
                {copied ? "Link kopiert" : "Link kopieren"}
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds(["", "", "", ""])}
                className="focus-ring inline-flex h-9 items-center gap-2 rounded-md border border-ash px-3 text-sm hover:border-marigold"
              >
                <X size={14} strokeWidth={1.75} aria-hidden="true" />
                Auswahl löschen
              </button>
            </div>
          )}
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {selectedIds.map((selectedId, index) => (
            <div key={index} className="block min-w-0">
              <p className="text-xs font-medium text-slate">Produkt {index + 1}</p>
              <div className="mt-2 flex gap-2">
                <ProductCombobox
                  value={selectedId}
                  disabledIds={selectedIds.filter((id) => id && id !== selectedId)}
                  onChange={(id) => setSlot(index, id)}
                />
                {selectedId && (
                  <button
                    type="button"
                    onClick={() => setSlot(index, "")}
                    className="focus-ring inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-ash bg-paper hover:border-marigold"
                    aria-label={`Produkt ${index + 1} entfernen`}
                  >
                    <X size={15} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                )}
              </div>
              {slots[index] && <PackPrice key={selectedId} product={slots[index]} />}
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-slate">Packungspreise sind optional und bleiben nur in diesem Tab. Der geteilte Link enthält die Produktauswahl ohne Preise. <Link className="underline" href="/de/faq#methodik">Rechenweg</Link></p>
      </section>

      {selectedProducts.length ? (
        <section className="mt-8" aria-labelledby="comparison-title">
          <div className="flex items-end justify-between gap-4 border-b border-ash pb-4">
            <div>
              <h2 id="comparison-title" className="text-3xl font-semibold tracking-[-0.02em]">Werte nebeneinander</h2>
            </div>
            <p className="hidden text-sm text-slate sm:block">{selectedProducts.length}/4 ausgewählt</p>
          </div>

          <div className="hidden overflow-x-auto lg:block">
            <div className="min-w-[960px]">
              <div className="grid grid-cols-[210px_minmax(0,1fr)] border-b border-ash">
                <div className="border-r border-ash p-4" />
                <div className="grid" style={{ gridTemplateColumns: `repeat(${selectedProducts.length}, minmax(0, 1fr))` }}>
                  {selectedProducts.map((product) => <ProductHeading key={product.id} product={product} />)}
                </div>
              </div>
              {metrics.map((metric) => (
                <div key={metric.label} className="grid grid-cols-[210px_minmax(0,1fr)] border-b border-ash">
                  <p className="border-r border-ash p-4 text-sm text-slate">{metric.label}</p>
                  <div className="grid" style={{ gridTemplateColumns: `repeat(${selectedProducts.length}, minmax(0, 1fr))` }}>
                    {selectedProducts.map((product) => (
                      <p key={product.id} className={`border-r border-ash p-4 text-right tabular-nums last:border-r-0 ${metric.emphasized ? "text-xl font-medium" : "text-sm"}`}>
                        {metric.value(product)}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 space-y-4 lg:hidden">
            {selectedProducts.map((product) => (
              <article key={product.id} className="rounded-lg border border-ash bg-mist p-4">
                <ProductHeading product={product} compact />
                <dl className="mt-4">
                  {metrics.map((metric) => (
                    <div key={metric.label} className="flex items-baseline justify-between gap-4 border-t border-ash py-3 text-sm">
                      <dt className="text-slate">{metric.label}</dt>
                      <dd className={`shrink-0 text-right tabular-nums ${metric.emphasized ? "font-medium" : ""}`}>{metric.value(product)}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>

          <p className="mt-5 max-w-3xl text-sm leading-6 text-slate">Packungswerte werden aus dem hinterlegten 100-g/ml-Wert und der Packungsgröße berechnet.</p>
        </section>
      ) : (
        <section className="mt-8 border-y border-ash py-12 text-center">
          <p className="text-lg font-medium">Noch kein Produkt ausgewählt.</p>
          <p className="mt-2 text-sm text-slate">Nutze eines der Suchfelder oben.</p>
        </section>
      )}
    </div>
    </OptionsContext.Provider>
  );
}

function ProductHeading({ product, compact = false }: { product: CompareProduct; compact?: boolean }) {
  const brand = product.brandName;
  const category = product.categoryName;

  return (
    <div className={compact ? "" : "border-r border-ash bg-mist p-4 last:border-r-0"}>
      <span className="inline-flex rounded-md bg-paper px-2 py-1 text-xs font-medium text-slate">{category}</span>
      <h3 className="mt-2 text-lg font-medium leading-tight">{product.name}</h3>
      <p className="mt-1 text-sm text-slate">{brand} · {sizeLabel(product)}</p>
      {varietyNotice(product) && <p className="mt-2 text-sm text-slate">{varietyNotice(product)}</p>}
      <a className="mt-2 block text-xs text-slate underline" href={product.sourceUrl} target="_blank" rel="noreferrer">
        Quelle geprüft am {product.lastCheckedAt.split("-").reverse().join(".")}
      </a>
      <Link href={product.href} className="focus-ring mt-4 inline-flex items-center gap-2 rounded-md text-sm font-medium underline decoration-ash underline-offset-4 hover:decoration-marigold">
        Details
        <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
      </Link>
    </div>
  );
}

function ProductCombobox({ value, disabledIds, onChange }: { value: string; disabledIds: string[]; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const options = useContext(OptionsContext);
  const selected = options.find((product) => product.id === value);
  const filtered = useMemo(() => {
    const matches = productMatcher(query);
    return options.filter((product) => {
      const brand = product.brandName;
      return matches(`${product.name} ${brand} ${product.categoryName} ${sizeLabel(product)}`);
    }).slice(0, 50);
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        containerRef.current?.querySelector("button")?.focus();
      }
    }}>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="focus-ring flex h-11 w-full items-center justify-between gap-2 rounded-md border border-ash bg-paper px-3 text-left text-sm hover:border-marigold"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="min-w-0 truncate">{selected ? `${selected.name} · ${sizeLabel(selected)}` : "Produkt auswählen"}</span>
        <ChevronDown className={`shrink-0 transition ${open ? "rotate-180" : ""}`} size={16} strokeWidth={1.75} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-12 z-30 rounded-lg border border-ash bg-mist p-2 shadow-[0_18px_60px_rgba(23,32,29,0.12)]">
          <div className="flex h-10 items-center gap-2 rounded-md border border-ash bg-paper px-3">
            <Search size={15} strokeWidth={1.75} aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Name, Marke oder Größe"
              placeholder="Name, Marke oder Größe"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </div>
          <div className="mt-2 max-h-72 overflow-y-auto" role="listbox">
            {filtered.map((product) => {
              const disabled = disabledIds.includes(product.id);
              return (
                <button
                  key={product.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(product.id);
                    setQuery("");
                    setOpen(false);
                  }}
                  className="block w-full rounded-md px-2 py-2 text-left hover:bg-paper disabled:cursor-not-allowed disabled:opacity-35"
                  role="option"
                  aria-selected={product.id === value}
                >
                  <span className="block truncate text-sm font-medium">{product.name}</span>
                  <span className="block truncate text-xs text-slate">{product.brandName} · {sizeLabel(product)}</span>
                </button>
              );
            })}
            {!filtered.length && <p className="px-2 py-3 text-sm text-slate">Kein Produkt gefunden.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

function initialSelection(searchParams: ReturnType<typeof useSearchParams>, options: CompareProduct[]) {
  const validIds = new Set(options.map((product) => product.id));
  const ids = Array.from(new Set(searchParams.get("products")?.split(",") ?? [searchParams.get("product") ?? ""]))
    .filter((id) => validIds.has(id))
    .slice(0, 4);
  return [...ids, "", "", "", ""].slice(0, 4);
}

function isProduct(product: CompareProduct | undefined): product is CompareProduct {
  return Boolean(product);
}

function formatNutrition(product: Product, key: "carbohydrates" | "sugar" | "fat" | "salt") {
  const value = product.nutritionPer100[key];
  return value === null ? "–" : `${formatNumber(value)} g`;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(value);
}

function formatGrams(value: number | null) {
  return value === null ? "/" : `${formatNumber(value)} g`;
}

function formatKcal(value: number | null) {
  return value === null ? "/" : `${formatNumber(value)} kcal`;
}

