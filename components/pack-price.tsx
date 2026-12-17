"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { packageProtein, sizeLabel } from "@/lib/data/product-utils";
import { proteinPrice } from "@/lib/protein-price";
import type { CompareProduct } from "./product-comparison-tool";

const euros = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
const grams = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });

export function PackPrice({ product }: { product: CompareProduct }) {
  const [input, setInput] = useState("");
  const price = proteinPrice(product, input);
  const name = `${product.brandName} ${product.name}`;
  if (!packageProtein(product)) return <p className="mt-2 text-sm">Preisvergleich für diese Packung nicht verfügbar.</p>;
  return (
    <div className="mt-3">
      <label className="block text-sm">
        Packungspreis für {sizeLabel(product)} in €
        <span className="sr-only"> für {name}</span>
        <input inputMode="decimal" value={input} onChange={(event) => setInput(event.target.value)}
          onBlur={() => { if (price) trackEvent("pack_price_calculate", { product_id: product.id }); }}
          aria-invalid={Boolean(input && !price)} placeholder="z. B. 1,99"
          className="focus-ring mt-1 block w-full rounded-md border border-ash bg-paper p-2 text-base" />
      </label>
      <output className="mt-2 block text-sm tabular-nums">
        {price ? <>
          <strong>{euros.format(price.per25)} pro 25 g Protein</strong><br />
          {euros.format(price.per100)} pro 100 g Protein<br />
          {grams.format(price.perEuro)} g Protein pro Euro
        </> : input ? "Gib einen positiven Preis mit bis zu zwei Nachkommastellen ein." : null}
      </output>
    </div>
  );
}
