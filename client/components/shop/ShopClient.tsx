"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProductCard from "@/components/product/ProductCard";
import {
  FILTER_COLORS,
  STANDARD_SIZES,
  products,
  type FilterColor,
  type Product,
  type StandardSize,
} from "@/lib/data/products";

type SortKey = "featured" | "price-asc" | "price-desc" | "name";

const CATEGORY_OPTIONS: { slug: string; label: Product["category"] }[] = [
  { slug: "formal-trousers", label: "Formal Trousers" },
  { slug: "office-shirts", label: "Office Shirts" },
  { slug: "blazers", label: "Blazers" },
  { slug: "suits", label: "Suits" },
  { slug: "tops", label: "Tops" },
];

function categoryFromParam(param: string | null): Product["category"] | null {
  if (!param) return null;
  const match = CATEGORY_OPTIONS.find(
    (c) => c.slug === param.toLowerCase() || c.label.toLowerCase() === param.toLowerCase(),
  );
  return match ? match.label : null;
}

function productMatchesColor(productColors: string[], filterColor: FilterColor): boolean {
  const needle = filterColor.toLowerCase();
  return productColors.some((pc) => pc.toLowerCase().includes(needle));
}

export default function ShopClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const paramCategory = categoryFromParam(searchParams.get("category"));
  const [category, setCategory] = useState<Product["category"] | null>(paramCategory);
  const [search, setSearch] = useState("");
  const [sizes, setSizes] = useState<StandardSize[]>([]);
  const [colors, setColors] = useState<FilterColor[]>([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");

  useEffect(() => {
    setCategory(categoryFromParam(searchParams.get("category")));
  }, [searchParams]);

  useEffect(() => {
    if (searchParams.get("focus") === "search") {
      searchInputRef.current?.focus();
    }
  }, [searchParams]);

  const toggle = <T,>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const selectCategory = (next: Product["category"] | null) => {
    setCategory(next);
    const params = new URLSearchParams(searchParams.toString());
    if (next) {
      const opt = CATEGORY_OPTIONS.find((c) => c.label === next);
      if (opt) params.set("category", opt.slug);
    } else {
      params.delete("category");
    }
    params.delete("focus");
    const qs = params.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  };

  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    const min = minPrice === "" ? null : Number(minPrice);
    const max = maxPrice === "" ? null : Number(maxPrice);

    const filtered = products.filter((p) => {
      if (category && p.category !== category) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) return false;
      if (sizes.length && !sizes.every((s) => p.sizes.includes(s))) return false;
      if (colors.length && !colors.some((c) => productMatchesColor(p.colors, c))) return false;
      if (min !== null && !Number.isNaN(min) && (p.priceINR === null || p.priceINR < min)) return false;
      if (max !== null && !Number.isNaN(max) && (p.priceINR === null || p.priceINR > max)) return false;
      return true;
    });

    const sorted = [...filtered];
    if (sort === "price-asc") sorted.sort((a, b) => (a.priceINR ?? Infinity) - (b.priceINR ?? Infinity));
    if (sort === "price-desc") sorted.sort((a, b) => (b.priceINR ?? -Infinity) - (a.priceINR ?? -Infinity));
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [category, search, sizes, colors, minPrice, maxPrice, sort]);

  const reset = () => {
    setCategory(null);
    setSearch("");
    setSizes([]);
    setColors([]);
    setMinPrice("");
    setMaxPrice("");
    setSort("featured");
    router.replace("/shop", { scroll: false });
  };

  return (
    <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-8 py-12 lg:grid-cols-[280px_1fr]">
      {/* Filter sidebar (Figma 36:445 "Aside - Filter Sidebar") */}
      <aside aria-label="Filters" className="flex flex-col gap-8">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <h2 className="font-serif text-[24px] font-medium text-ink">Filters</h2>
          <button type="button" onClick={reset} className="font-sans text-[12px] text-muted underline hover:text-ink">
            Reset
          </button>
        </div>

        <FilterGroup title="CATEGORY">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              aria-pressed={category === null}
              onClick={() => selectCategory(null)}
              className={`text-left font-sans text-[14px] ${category === null ? "font-medium text-ink underline" : "text-charcoal hover:text-ink"}`}
            >
              All Categories
            </button>
            {CATEGORY_OPTIONS.map((c) => (
              <button
                key={c.slug}
                type="button"
                aria-pressed={category === c.label}
                onClick={() => selectCategory(category === c.label ? null : c.label)}
                className={`text-left font-sans text-[14px] ${category === c.label ? "font-medium text-ink underline" : "text-charcoal hover:text-ink"}`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </FilterGroup>

        <FilterGroup title="STANDARD SIZE">
          <div className="grid grid-cols-5 gap-2">
            {STANDARD_SIZES.map((s) => (
              <ToggleChip key={s} active={sizes.includes(s)} onClick={() => setSizes(toggle(sizes, s))}>
                {s}
              </ToggleChip>
            ))}
          </div>
        </FilterGroup>

        <FilterGroup title="COLOR">
          <div className="flex flex-col gap-2">
            {FILTER_COLORS.map((c) => (
              <label key={c} className="flex items-center gap-3 font-sans text-[14px] text-charcoal">
                <input
                  type="checkbox"
                  checked={colors.includes(c)}
                  onChange={() => setColors(toggle(colors, c))}
                  className="h-4 w-4 accent-ink"
                />
                {c}
              </label>
            ))}
            <p className="pt-1 font-sans text-[12px] leading-[18px] text-muted">
              Matches products with confirmed color swatches.
            </p>
          </div>
        </FilterGroup>

        <FilterGroup title="PRICE RANGE (INR)">
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Min"
              aria-label="Minimum price in INR"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="h-10 border border-ink px-3 font-sans text-[14px] focus:outline-none"
            />
            <input
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Max"
              aria-label="Maximum price in INR"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="h-10 border border-ink px-3 font-sans text-[14px] focus:outline-none"
            />
          </div>
        </FilterGroup>

        <FilterGroup title="FIT TYPE / TROUSER LENGTH">
          <p className="font-sans text-[13px] leading-[20px] text-muted">
            Fit type and trouser length options are shown in the Figma design, but their option text was not readable. They are not active yet.
          </p>
        </FilterGroup>
      </aside>

      {/* Catalog */}
      <section aria-label="Products" className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <input
            ref={searchInputRef}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products"
            aria-label="Search products"
            className="h-11 w-full border border-line px-4 font-sans text-[14px] focus:border-ink focus:outline-none sm:max-w-[384px]"
          />
          <div className="flex items-center gap-4">
            <p className="font-sans text-[13px] text-muted">
              {results.length} {results.length === 1 ? "product" : "products"}
            </p>
            <label className="flex items-center gap-2 font-sans text-[13px] text-charcoal">
              <span className="sr-only">Sort products</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-10 border border-line bg-white px-3 font-sans text-[13px] focus:border-ink focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name</option>
              </select>
            </label>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="border border-dashed border-sand p-10 text-center font-sans text-[14px] text-muted">
            No products match these filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3 border-b border-line pb-6">
      <legend className="mb-3 font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-ink">{title}</legend>
      {children}
    </fieldset>
  );
}

function ToggleChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`h-9 border font-sans text-[13px] font-medium transition-colors ${
        active ? "border-ink bg-ink text-white" : "border-line bg-white text-charcoal hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}
