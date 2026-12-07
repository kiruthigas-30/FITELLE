// Product seed data. Mirrors client/lib/data/products.ts.
// priceINR: null means the price was not readable in Figma and is shown as "Price unavailable".
// Do not invent prices or colors here. Replace these values only with confirmed data.

const STANDARD_SIZES = ["XS", "S", "M", "L", "XL"];

const PRODUCTS = [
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
  },
];

module.exports = { PRODUCTS, STANDARD_SIZES };
