import { describe, expect, it } from "vitest";
import { proteinPer100 } from "@/lib/data/products";
import { brandRows, categoryProducts } from "@/lib/listing";

describe("bar brands", () => {
  const bars = categoryProducts("protein-bar");
  const rows = brandRows(bars);

  it("lists brands with at least three bars, highest average protein first", () => {
    expect(rows.every((row) => row.count >= 3)).toBe(true);
    expect(rows.map((row) => row.protein)).toEqual(rows.map((row) => row.protein).sort((a, b) => b - a));
  });

  it("names the shop behind each store brand", () => {
    expect(rows.filter((row) => row.store).map((row) => row.store).sort()).toEqual(["ALDI", "Rossmann", "dm"]);
  });

  it("averages the values of the bars it counts", () => {
    const wellmix = bars.filter((bar) => bar.brandId === "wellmix");
    const row = rows.find((item) => item.brandId === "wellmix")!;
    expect(row.count).toBe(wellmix.length);
    expect(row.protein).toBeCloseTo(wellmix.reduce((sum, bar) => sum + proteinPer100(bar), 0) / wellmix.length);
  });
});
