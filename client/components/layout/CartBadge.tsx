"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart/CartContext";

export default function CartBadge() {
  const { count, ready } = useCart();
  return (
    <Link
      href="/bag"
      aria-label={`Shopping Bag with ${count} items`}
      className="relative flex h-9 items-center justify-center px-2 font-sans text-[12px] font-medium text-ink"
    >
      Bag
      {ready && count > 0 ? (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-pill bg-ink px-1 font-sans text-[11px] font-medium text-white">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
