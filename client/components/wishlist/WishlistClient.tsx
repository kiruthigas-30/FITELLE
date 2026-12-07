"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import AssetPlaceholder from "@/components/ui/AssetPlaceholder";
import { useAuth } from "@/lib/auth/AuthContext";
import { useWishlist } from "@/lib/wishlist/WishlistContext";
import { formatINR, getProductBySlug } from "@/lib/data/products";

// New page: wishlist. Uses the product names from the Figma Shop listing.

export default function WishlistClient() {
  const { user, loading } = useAuth();
  const { slugs, ready, error: loadError, remove } = useWishlist();
  const [actionError, setActionError] = useState<string | null>(null);

  const handleRemove = async (slug: string) => {
    setActionError(null);
    try {
      await remove(slug);
    } catch {
      setActionError("Could not remove this item.");
    }
  };

  if (loading || (user && !ready)) {
    return <Page><p className="font-sans text-[14px] text-muted">Loading…</p></Page>;
  }

  if (!user) {
    return (
      <Page>
        <p className="font-sans text-[14px] text-muted">Sign in to see your wishlist.</p>
        <Link href="/auth?next=/wishlist" className="mt-6 inline-flex border border-ink bg-ink px-[25px] py-[15px] font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-white">Sign In</Link>
      </Page>
    );
  }

  const error = actionError ?? loadError;

  return (
    <Page>
      {error ? <p role="alert" className="mb-4 font-sans text-[13px] text-red-700">{error}</p> : null}
      {slugs.length === 0 && !error ? (
        <p className="font-sans text-[14px] text-muted">Your wishlist is empty. <Link href="/shop" className="text-ink underline">Continue Shopping</Link></p>
      ) : null}
      {slugs.length > 0 ? (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {slugs.map((slug) => {
            const p = getProductBySlug(slug);
            if (!p) return null;
            return (
              <li key={slug} className="flex flex-col border border-line bg-white">
                <Link href={`/products/${slug}`} className="relative block aspect-[284/378] overflow-hidden bg-stone">
                  {p.image ? (
                    <Image
                      src={p.image}
                      alt={p.name}
                      fill
                      quality={100}
                      sizes="(max-width: 640px) 382px, (max-width: 1024px) 50vw, 284px"
                      className="object-cover"
                    />
                  ) : (
                    <AssetPlaceholder name={`${p.name} photo`} />
                  )}
                </Link>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <Link href={`/products/${slug}`} className="font-serif text-[18px] text-ink hover:underline">
                    {p.name}
                  </Link>
                  <p className="font-sans text-[15px] font-medium text-ink">{formatINR(p.priceINR)}</p>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                    <Link
                      href={`/products/${slug}`}
                      className="flex-1 border border-ink bg-ink py-2 text-center font-sans text-[12px] font-medium uppercase tracking-[0.6px] text-white hover:bg-charcoal"
                    >
                      View Details
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleRemove(slug)}
                      className="font-sans text-[13px] text-muted underline hover:text-ink"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </Page>
  );
}

function Page({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1280px] px-8 py-12">
      <h1 className="font-serif text-[40px] font-semibold text-ink">Wishlist</h1>
      <div className="mt-8">{children}</div>
    </div>
  );
}
