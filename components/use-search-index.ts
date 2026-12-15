"use client";

import { productMatcher } from "@/lib/product-search";

import { useCallback, useState } from "react";
import type { SearchEntry } from "@/lib/search-index";

let cache: Promise<SearchEntry[]> | null = null;

function loadIndex() {
  cache ??= fetch("/api/search-index").then((response) => (response.ok ? response.json() : [])).catch(() => {
    cache = null;
    return [];
  });
  return cache;
}

// Loads the index on first focus or input; returns entries matching every search term.
export function useSearchIndex() {
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const prepare = useCallback(() => {
    if (!entries) loadIndex().then(setEntries);
  }, [entries]);
  const search = useCallback((query: string, limit: number) => {
    if (!query.trim() || !entries) return [];
    const matches = productMatcher(query);
    return entries.filter((entry) => matches(`${entry[1]} ${entry[2]} ${entry[3]} ${entry[4]}`)).slice(0, limit);
  }, [entries]);
  return { ready: entries !== null, prepare, search };
}
