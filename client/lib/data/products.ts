/**
 * Product data taken from confirmed Figma text (Shop page cards 1–8 and Home featured products),
 * paired with the original Stitch product imagery stored in client/public/images/.
 *
 * Rules:
 * - `priceINR: null` means the price text was not readable in Figma. The UI shows
 *   "Price unavailable" instead of inventing a price.
 * - `colors` lists only colors confirmed for that product in Figma. Only the
 *   Atelier Pleated Trouser has confirmed colors.
 * - `sizes` is the Figma label "XS – XL" (Shop) / "XS, S, M, L, XL" (Home), which
 *   corresponds to the standard size grid XS, S, M, L, XL.
 * - `nameNote` records where Figma shows two different names for one product.
 */

export const STANDARD_SIZES = ["XS", "S", "M", "L", "XL"] as const;
export type StandardSize = (typeof STANDARD_SIZES)[number];

export const FILTER_COLORS = ["Black", "Charcoal", "Sand", "Ivory"] as const;
export type FilterColor = (typeof FILTER_COLORS)[number];

export interface ProductImage {
  label: string;
  src: string;
}

export interface Product {
  slug: string;
  name: string;
  category: "Formal Trousers" | "Office Shirts" | "Blazers" | "Suits" | "Tops";
  priceINR: number | null;
  sizes: readonly StandardSize[];
  colors: string[];
  image: string;
  images: ProductImage[];
  description?: string;
  nameNote?: string;
}

export const products: Product[] = [
  {
    slug: "atelier-pleated-trouser",
    name: "The Atelier Pleated Trouser",
    category: "Formal Trousers",
    priceINR: 3490,
    sizes: STANDARD_SIZES,
    colors: ["Charcoal", "Warm Sand", "Classic Black"],
    image: "/images/atelier-pleated-trouser-front.jpg",
    images: [
      { label: "Front view", src: "/images/atelier-pleated-trouser-front.jpg" },
      { label: "Back view", src: "/images/atelier-pleated-trouser-back.jpg" },
      { label: "Close-up fabric detail", src: "/images/atelier-pleated-trouser-detail.jpg" },
      { label: "Warm Sand colorway", src: "/images/sand-cigarette-ankle-trouser.jpg" },
    ],
    description:
      "High-rise tailored formal trousers with crisp front pleats, breathable stretch-wool suiting, and a structured waistband engineered for all-day comfort.",
  },
  {
    slug: "sand-cigarette-ankle-trouser",
    name: "Sand Cigarette Ankle Trouser",
    category: "Formal Trousers",
    priceINR: 3290,
    sizes: STANDARD_SIZES,
    colors: [],
    image: "/images/sand-cigarette-ankle-trouser.jpg",
    images: [{ label: "Front view", src: "/images/sand-cigarette-ankle-trouser.jpg" }],
    nameNote: "Shop card heading reads 'Sand Cigarette Trouser'; Home card reads 'Sand Cigarette Ankle Trouser'.",
  },
  {
    slug: "ivory-poplin-office-shirt",
    name: "Ivory Poplin Office Shirt",
    category: "Office Shirts",
    priceINR: 2690,
    sizes: STANDARD_SIZES,
    colors: [],
    image: "/images/ivory-poplin-office-shirt.jpg",
    images: [{ label: "Front view", src: "/images/ivory-poplin-office-shirt.jpg" }],
  },
  {
    slug: "structured-espresso-blazer",
    name: "Structured Espresso Blazer",
    category: "Blazers",
    priceINR: 5890,
    sizes: STANDARD_SIZES,
    colors: [],
    image: "/images/structured-espresso-blazer.jpg",
    images: [{ label: "Front view", src: "/images/structured-espresso-blazer.jpg" }],
  },
  {
    slug: "ink-wide-leg-trouser",
    name: "Ink Wide-Leg Trouser",
    category: "Formal Trousers",
    priceINR: 3690,
    sizes: STANDARD_SIZES,
    colors: [],
    image: "/images/ink-wide-leg-trouser.jpg",
    images: [{ label: "Front view", src: "/images/ink-wide-leg-trouser.jpg" }],
  },
  {
    slug: "warm-sand-silk-blouse",
    name: "Warm Sand Silk Shirt",
    category: "Tops",
    priceINR: 2990,
    sizes: STANDARD_SIZES,
    colors: [],
    image: "/images/warm-sand-silk-blouse.jpg",
    images: [{ label: "Front view", src: "/images/warm-sand-silk-blouse.jpg" }],
    nameNote: "Figma layer is named 'Warm Sand Silk Blouse'; visible heading reads 'Warm Sand Silk Shirt'.",
  },
  {
    slug: "executive-taupe-suit-set",
    name: "Executive Taupe Suit Set",
    category: "Suits",
    priceINR: 7990,
    sizes: STANDARD_SIZES,
    colors: [],
    image: "/images/category-professional-wear.jpg",
    images: [{ label: "Front view", src: "/images/category-professional-wear.jpg" }],
  },
  {
    slug: "charcoal-tailored-blazer",
    name: "Charcoal Tailored Blazer",
    category: "Blazers",
    priceINR: null,
    sizes: STANDARD_SIZES,
    colors: [],
    image: "/images/category-blazers.jpg",
    images: [{ label: "Front view", src: "/images/category-blazers.jpg" }],
    nameNote: "Price text not readable in Figma metadata.",
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function formatINR(amount: number | null): string {
  if (amount === null) return "Price unavailable";
  return `₹${amount.toLocaleString("en-IN")}`;
}
