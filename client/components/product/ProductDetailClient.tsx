"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import AssetPlaceholder from "@/components/ui/AssetPlaceholder";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth/AuthContext";
import { useCart } from "@/lib/cart/CartContext";
import { useWishlist } from "@/lib/wishlist/WishlistContext";
import { formatINR, type Product, type StandardSize } from "@/lib/data/products";
import { SILHOUETTES, TROUSER_LENGTHS, type Silhouette, type TrouserLength } from "@/lib/fit/fitRules";

// Figma 36:818 Choose Your Fit: Standard Size vs Custom Fit.

interface SavedFitProfile {
  _id: string;
  name: string;
  waist: number;
  hip: number;
  inseam: number;
  silhouette: Silhouette;
  preferredHem: TrouserLength;
}

type FitMode = "standard" | "custom";

export default function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addLine } = useCart();
  const { has: inWishlist, toggle: toggleWishlist } = useWishlist();

  const [fitMode, setFitMode] = useState<FitMode>("standard");
  const [size, setSize] = useState<StandardSize | null>(null);
  const [color, setColor] = useState<string | null>(product.colors[0] ?? null);

  const [profiles, setProfiles] = useState<SavedFitProfile[]>([]);
  const [profilesLoading, setProfilesLoading] = useState(false);
  const [profilesError, setProfilesError] = useState<string | null>(null);
  const [profileName, setProfileName] = useState("");
  const [silhouette, setSilhouette] = useState<Silhouette>("Regular");
  const [trouserLength, setTrouserLength] = useState<TrouserLength>("Full Length");

  const [activeView, setActiveView] = useState(0);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);
  const [wishError, setWishError] = useState<string | null>(null);

  const hasColors = product.colors.length > 0;
  const isUnpriced = product.priceINR === null;
  const savedInWishlist = user ? inWishlist(product.slug) : false;

  const galleryViews = useMemo(() => {
    if (product.images && product.images.length > 0) {
      return product.images.map((img) => ({ label: img.label, src: img.src as string | null }));
    }
    const baseLabels = ["Front view", "Back view", "Close-up detail"];
    const fourthLabel = product.colors[1]
      ? `${product.colors[1]} colorway`
      : product.colors[0]
        ? `${product.colors[0]} colorway`
        : "Tailored fit view";
    return [...baseLabels, fourthLabel].map((label) => ({ label, src: null as string | null }));
  }, [product.images, product.colors]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setProfiles([]);
      setProfileName("");
      setProfilesError(null);
      return;
    }

    let cancelled = false;
    setProfilesLoading(true);
    setProfilesError(null);
    api<{ profiles: SavedFitProfile[] }>("/fit-profiles")
      .then((data) => {
        if (cancelled) return;
        setProfiles(data.profiles);
        if (data.profiles.length > 0) {
          const first = data.profiles[0];
          setProfileName(first.name);
          setSilhouette(first.silhouette);
          setTrouserLength(first.preferredHem);
        } else {
          setProfileName("");
        }
      })
      .catch(() => {
        if (!cancelled) setProfilesError("Could not load your saved Fit Profiles.");
      })
      .finally(() => {
        if (!cancelled) setProfilesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const onSelectProfile = (name: string) => {
    setProfileName(name);
    const match = profiles.find((p) => p.name === name);
    if (match) {
      setSilhouette(match.silhouette);
      setTrouserLength(match.preferredHem);
    }
  };

  const handleToggleWishlist = async () => {
    setWishError(null);
    if (!user) {
      router.push(`/auth?next=${encodeURIComponent(`/products/${product.slug}`)}`);
      return;
    }
    setWishBusy(true);
    try {
      await toggleWishlist(product.slug);
    } catch {
      setWishError("Could not update your wishlist.");
    } finally {
      setWishBusy(false);
    }
  };

  const handleAdd = () => {
    setError(null);
    setAdded(false);

    if (isUnpriced) {
      setError("Price unavailable. This item cannot be purchased online yet.");
      return;
    }
    if (hasColors && !color) {
      setError("Please choose a color.");
      return;
    }
    if (fitMode === "standard") {
      if (!size) {
        setError("Please choose a size.");
        return;
      }
      addLine({
        slug: product.slug,
        name: product.name,
        priceINR: product.priceINR,
        color,
        fit: { type: "standard", size },
        qty,
      });
    } else {
      if (!user) {
        setError("Please sign in and select a saved Fit Profile to order Custom Fit.");
        return;
      }
      if (!profileName) {
        setError("Please create and select a saved Fit Profile.");
        return;
      }
      addLine({
        slug: product.slug,
        name: product.name,
        priceINR: product.priceINR,
        color,
        fit: { type: "custom", profileName, silhouette, trouserLength },
        qty,
      });
    }
    setAdded(true);
  };

  const currentView = galleryViews[activeView] ?? galleryViews[0];

  return (
    <div className="mx-auto max-w-[1280px] px-8 py-10">
      <nav aria-label="Breadcrumb" className="font-sans text-[12px] tracking-[0.5px] text-muted">
        <Link href="/" className="hover:text-ink">Home</Link> /{" "}
        <Link href="/shop" className="hover:text-ink">Shop</Link> / {product.name}
      </nav>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Gallery: switches between views; renders real images when available or AssetPlaceholder */}
        <div>
          <div className="flex aspect-[588/784] w-full items-center justify-center bg-stone p-4 sm:p-6">
            <div
              className={`relative w-full overflow-hidden ${
                currentView?.src?.includes("-detail")
                  ? "aspect-square max-w-[512px]"
                  : "aspect-[382/512] max-w-[382px]"
              }`}
            >
              {currentView?.src ? (
                <Image
                  src={currentView.src}
                  alt={`${product.name} — ${currentView.label}`}
                  fill
                  quality={100}
                  sizes={currentView.src.includes("-detail") ? "(max-width: 640px) 100vw, 512px" : "(max-width: 640px) 100vw, 382px"}
                  className="object-cover"
                />
              ) : (
                <AssetPlaceholder name={`${product.name} (${currentView?.label ?? "Front view"})`} />
              )}
            </div>
          </div>
          {galleryViews.length > 1 ? (
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {galleryViews.map((view, index) => (
                <button
                  key={view.label}
                  type="button"
                  aria-pressed={activeView === index}
                  aria-label={`View ${view.label}`}
                  onClick={() => setActiveView(index)}
                  className={`relative aspect-[138/184] overflow-hidden border bg-stone text-left transition-colors ${
                    activeView === index ? "border-ink ring-1 ring-ink" : "border-line hover:border-ink"
                  }`}
                >
                  {view.src ? (
                    <Image
                      src={view.src}
                      alt={`${product.name} — ${view.label}`}
                      fill
                      quality={100}
                      sizes="138px"
                      className="object-cover"
                    />
                  ) : (
                    <AssetPlaceholder name={view.label} />
                  )}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Product details + fit selection */}
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-3 border-b border-line pb-6">
            <h1 className="font-serif text-[36px] font-semibold leading-[44px] text-ink">{product.name}</h1>
            <p className="font-sans text-[18px] font-medium text-ink">{formatINR(product.priceINR)}</p>
            {isUnpriced ? (
              <p role="status" className="font-sans text-[13px] text-muted">
                Price unavailable — this item cannot be added to your bag yet.
              </p>
            ) : null}
            {product.description ? (
              <p className="font-sans text-[15px] leading-[26px] text-charcoal">{product.description}</p>
            ) : null}
          </div>

          {/* Colors: only colors confirmed for this product */}
          {hasColors ? (
            <fieldset className="flex flex-col gap-3">
              <legend className="font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-ink">
                Color: {color ?? "Select"}
              </legend>
              <div className="flex gap-3">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={c}
                    aria-pressed={color === c}
                    onClick={() => setColor(c)}
                    className={`h-8 w-8 rounded-pill border border-sand ${color === c ? "shadow-swatch" : ""}`}
                    style={{ backgroundColor: SWATCH_HEX[c] ?? "#f2f0ec" }}
                  />
                ))}
              </div>
            </fieldset>
          ) : (
            <p className="font-sans text-[13px] text-muted">Colors are not yet confirmed for this product.</p>
          )}

          {/* Choose your fit */}
          <section aria-label="Choose your fit" className="flex flex-col gap-5 border border-line p-6">
            <h2 className="font-serif text-[22px] font-medium text-ink">Choose Your Fit</h2>
            <div role="tablist" className="grid grid-cols-2 gap-3">
              {(["standard", "custom"] as FitMode[]).map((mode) => (
                <button
                  key={mode}
                  role="tab"
                  aria-selected={fitMode === mode}
                  type="button"
                  onClick={() => {
                    setFitMode(mode);
                    setError(null);
                  }}
                  className={`h-12 border font-sans text-[13px] font-medium uppercase tracking-[0.6px] ${
                    fitMode === mode ? "border-ink bg-ink text-white" : "border-ink bg-white text-ink"
                  }`}
                >
                  {mode === "standard" ? "Standard Size" : "Custom Fit"}
                </button>
              ))}
            </div>

            {fitMode === "standard" ? (
              <fieldset className="flex flex-col gap-3">
                <legend className="font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-ink">Size</legend>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={size === s}
                      onClick={() => setSize(s)}
                      className={`h-10 w-14 border font-sans text-[13px] font-medium ${
                        size === s ? "border-ink bg-ink text-white" : "border-line bg-white text-charcoal hover:border-ink"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : (
              <div className="flex flex-col gap-5">
                {!user ? (
                  <div className="flex flex-col gap-3 border border-line bg-stone p-4">
                    <p className="font-sans text-[13px] text-charcoal">
                      Sign in to load your saved Fit Profiles for Custom Fit ordering.
                    </p>
                    <div className="flex flex-wrap gap-4 font-sans text-[13px]">
                      <Link
                        href={`/auth?next=${encodeURIComponent(`/products/${product.slug}`)}`}
                        className="text-ink underline"
                      >
                        Sign In
                      </Link>
                      <Link href="/smart-fit" className="text-ink underline">
                        Open Smart Fit Profile
                      </Link>
                    </div>
                  </div>
                ) : profilesLoading ? (
                  <p className="font-sans text-[13px] text-muted">Loading your saved Fit Profiles…</p>
                ) : profilesError ? (
                  <p role="alert" className="font-sans text-[13px] text-red-700">{profilesError}</p>
                ) : profiles.length === 0 ? (
                  <div className="flex flex-col gap-3 border border-line bg-stone p-4">
                    <p className="font-sans text-[13px] text-charcoal">
                      You have not saved a Fit Profile yet.
                    </p>
                    <Link href="/smart-fit" className="font-sans text-[13px] text-ink underline">
                      Create Your Fit Profile
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <label className="flex flex-col gap-2 font-sans text-[13px] font-medium text-ink">
                      Saved Fit Profile
                      <select
                        value={profileName}
                        onChange={(e) => onSelectProfile(e.target.value)}
                        className="h-11 border border-line bg-white px-3 font-sans text-[14px] font-normal focus:border-ink focus:outline-none"
                      >
                        {profiles.map((p) => (
                          <option key={p._id} value={p.name}>
                            {`${p.name} (Waist ${p.waist} cm • Hip ${p.hip} cm • Inseam ${p.inseam} cm)`}
                          </option>
                        ))}
                      </select>
                    </label>
                    <Link href="/smart-fit" className="self-start font-sans text-[12px] text-ink underline">
                      Manage or create Fit Profiles
                    </Link>
                  </div>
                )}

                <ChoiceGroup label="Fit" options={SILHOUETTES} value={silhouette} onChange={setSilhouette} />
                <ChoiceGroup label="Trouser Length" options={TROUSER_LENGTHS} value={trouserLength} onChange={setTrouserLength} />
                <p className="font-sans text-[13px] text-muted">
                  Measurements come from the Fit Profile you saved and confirmed. FITELLE does not measure your body automatically.
                </p>
              </div>
            )}
          </section>

          {/* Quantity, add to bag, and wishlist */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-12 items-center border border-ink">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={isUnpriced}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="h-full w-12 font-sans text-[18px] text-ink disabled:opacity-40"
                >
                  −
                </button>
                <span aria-live="polite" className="w-10 text-center font-sans text-[14px] text-ink">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={isUnpriced}
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  className="h-full w-12 font-sans text-[18px] text-ink disabled:opacity-40"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                disabled={isUnpriced}
                onClick={handleAdd}
                className="h-12 min-w-[180px] flex-1 bg-ink font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-white hover:bg-charcoal disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isUnpriced ? "Price Unavailable" : "Add to Bag"}
              </button>
            </div>

            <button
              type="button"
              disabled={wishBusy}
              aria-pressed={savedInWishlist}
              onClick={handleToggleWishlist}
              className="h-11 border border-ink bg-white font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-ink transition-colors hover:bg-stone disabled:opacity-50"
            >
              {savedInWishlist ? "Saved in Wishlist" : "Add to Wishlist"}
            </button>

            {wishError ? <p role="alert" className="font-sans text-[13px] text-red-700">{wishError}</p> : null}
            {error ? <p role="alert" className="font-sans text-[13px] text-red-700">{error}</p> : null}
            {added ? (
              <p role="status" className="font-sans text-[13px] text-charcoal">
                Added to your bag.{" "}
                <Link href="/bag" className="underline">View Shopping Bag</Link>
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

// Hex values for the verified Figma swatches only.
const SWATCH_HEX: Record<string, string> = {
  Charcoal: "#222222",
  "Warm Sand": "#c8b8a5",
  "Classic Black": "#111111",
  Black: "#111111",
  Sand: "#c8b8a5",
  Ivory: "#f8f6f2",
};

function ChoiceGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            onClick={() => onChange(o)}
            className={`h-10 border px-4 font-sans text-[13px] font-medium ${
              value === o ? "border-ink bg-ink text-white" : "border-line bg-white text-charcoal hover:border-ink"
            }`}
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
