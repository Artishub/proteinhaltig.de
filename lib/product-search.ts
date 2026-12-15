function normalize(value: string) {
  return value.toLowerCase().replace(/ß/g, "ss").normalize("NFD")
    .replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, " ")
    .replace(/(\d)\s+(g|ml|kg)\b/g, "$1$2").trim();
}

// Match brand, flavour and pack size in any order. Empty filters show all rows.
export function productMatcher(query: string) {
  const terms = normalize(query).split(" ").filter(Boolean);
  return (text: string) => {
    if (!terms.length) return !query.trim();
    const value = normalize(text);
    return terms.every((term) => value.includes(term));
  };
}
