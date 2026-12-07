"use client";

import Image from "next/image";
import Link from "next/link";
import AssetPlaceholder from "@/components/ui/AssetPlaceholder";
import { useCart, type BagLine } from "@/lib/cart/CartContext";
import { formatINR, getProductBySlug } from "@/lib/data/products";

// Figma 36:1571 "7. Shopping Bag": two line items, Coupon, Subtotal, Checkout, Continue Shopping.

function fitLabel(line: BagLine): string {
  if (line.fit.type === "standard") return `Standard Size: ${line.fit.size}`;
  return `Custom Fit (${line.fit.profileName}) • ${line.fit.silhouette} • ${line.fit.trouserLength}`;
}

export default function BagClient() {
  const { lines, ready, subtotalINR, hasUnpricedItems, updateQty, removeLine } = useCart();

  if (!ready) {
    return <div className="mx-auto max-w-[1280px] px-8 py-16 font-sans text-[14px] text-muted">Loading your bag…</div>;
  }

  return (
    <div className="mx-auto max-w-[1280px] px-8 py-12">
      <div className="flex flex-col gap-2 border-b border-line pb-6">
        <h1 className="font-serif text-[40px] font-semibold text-ink">Shopping Bag</h1>
        <p className="font-sans text-[14px] text-muted">
          {lines.length === 0 ? "Your bag is empty." : `${lines.reduce((s, l) => s + l.qty, 0)} items in your bag`}
        </p>
      </div>

      {lines.length === 0 ? (
        <div className="mt-10 flex flex-col items-start gap-4">
          <Link href="/shop" className="inline-flex border border-ink bg-ink px-[25px] py-[15px] font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-white">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_384px]">
          <ul className="flex flex-col gap-6">
            {lines.map((line) => {
              const product = getProductBySlug(line.slug);
              return (
                <li key={line.id} className="flex gap-6 border border-line p-5">
                  <Link href={`/products/${line.slug}`} className="relative block h-[149px] w-[112px] shrink-0 overflow-hidden bg-stone">
                    {product?.image ? (
                      <Image
                        src={product.image}
                        alt={line.name}
                        fill
                        quality={100}
                        sizes="112px"
                        className="object-cover"
                      />
                    ) : (
                      <AssetPlaceholder name={`${line.name} photo`} />
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col gap-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="font-serif text-[22px] font-medium text-ink">
                          <Link href={`/products/${line.slug}`} className="hover:underline">
                            {line.name}
                          </Link>
                        </h2>
                        <p className="font-sans text-[13px] text-muted">{fitLabel(line)}</p>
                        {line.color ? <p className="font-sans text-[13px] text-muted">Color: {line.color}</p> : null}
                      </div>
                      <p className="font-sans text-[15px] font-medium text-ink">
                        {line.priceINR === null ? "Price unavailable" : formatINR(line.priceINR * line.qty)}
                      </p>
                    </div>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex h-10 items-center border border-ink">
                        <button type="button" aria-label="Decrease quantity" onClick={() => updateQty(line.id, line.qty - 1)} className="h-full w-10 font-sans text-ink">−</button>
                        <span aria-live="polite" className="w-8 text-center font-sans text-[14px]">{line.qty}</span>
                        <button type="button" aria-label="Increase quantity" onClick={() => updateQty(line.id, line.qty + 1)} className="h-full w-10 font-sans text-ink">+</button>
                      </div>
                      <button type="button" onClick={() => removeLine(line.id)} className="font-sans text-[13px] text-muted underline hover:text-ink">
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside aria-label="Order summary" className="flex h-fit flex-col gap-5 border border-line p-6">
            <h2 className="font-serif text-[24px] font-medium text-ink">Summary</h2>
            <div className="flex justify-between font-sans text-[14px] text-charcoal">
              <span>Subtotal</span>
              <span>{formatINR(subtotalINR)}</span>
            </div>
            {hasUnpricedItems ? (
              <p role="alert" className="font-sans text-[13px] text-red-700">
                One or more items have no confirmed price. Remove unpriced items to continue to checkout.
              </p>
            ) : null}
            <p className="font-sans text-[13px] text-muted">Delivery and taxes are calculated at checkout.</p>
            {hasUnpricedItems ? (
              <button
                type="button"
                disabled
                className="block w-full cursor-not-allowed bg-ink py-4 text-center font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-white opacity-50"
              >
                Checkout
              </button>
            ) : (
              <Link href="/checkout" className="block bg-ink py-4 text-center font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-white hover:bg-charcoal">
                Checkout
              </Link>
            )}
            <Link href="/shop" className="block text-center font-sans text-[13px] text-ink underline">
              Continue Shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
