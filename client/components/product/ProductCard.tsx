"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import AssetPlaceholder from "@/components/ui/AssetPlaceholder";
import { useAuth } from "@/lib/auth/AuthContext";
import { useWishlist } from "@/lib/wishlist/WishlistContext";
import { formatINR, type Product } from "@/lib/data/products";

/**
 * Product card: 1px #E4E2DE border, image area (placeholder until the Figma export
 * is uploaded), name (Playfair), sizes line (Poppins), price, action links.
 * The action labels are placeholders because the Figma button text was not readable.
 */
export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const { has, toggle } = useWishlist();
  const [busy, setBusy] = useState(false);
  const [wishError, setWishError] = useState<string | null>(null);

  const saved = user ? has(product.slug) : false;

  const onToggleWishlist = async () => {
    setWishError(null);
    if (!user) {
      router.push(`/auth?next=${encodeURIComponent(pathname || "/shop")}`);
      return;
    }
    setBusy(true);
    try {
      await toggle(product.slug);
    } catch {
      setWishError("Could not update wishlist.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="flex w-full flex-col border border-line bg-white">
      <Link href={`/products/${product.slug}`} className="relative block aspect-[284/378] w-full overflow-hidden bg-stone">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            quality={100}
            sizes="(max-width: 640px) 382px, (max-width: 1024px) 50vw, 284px"
            className="object-cover"
          />
        ) : (
          <AssetPlaceholder name={`${product.name} photo`} />
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-serif text-[20px] leading-[28px] text-ink">
          <Link href={`/products/${product.slug}`} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <p className="font-sans text-[13px] leading-[18px] text-muted">
          {product.sizes[0]} – {product.sizes[product.sizes.length - 1]} • Custom Fit
        </p>
        <p className="font-sans text-[18px] font-medium text-ink">{formatINR(product.priceINR)}</p>
        {wishError ? <p role="alert" className="font-sans text-[12px] text-red-700">{wishError}</p> : null}
        <div className="mt-auto flex gap-2 pt-3">
          <Link
            href={`/products/${product.slug}`}
            className="flex-1 border border-ink bg-ink py-2 text-center font-sans text-[12px] font-medium uppercase tracking-[0.6px] text-white hover:bg-charcoal"
          >
            View Details
          </Link>
          <button
            type="button"
            disabled={busy}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            onClick={onToggleWishlist}
            className={`border px-3 py-2 font-sans text-[12px] font-medium uppercase tracking-[0.6px] transition-colors ${
              saved
                ? "border-ink bg-stone text-ink"
                : "border-line bg-white text-ink hover:border-ink"
            }`}
          >
            {saved ? "Saved" : "Save"}
          </button>
        </div>
      </div>
    </article>
  );
}
