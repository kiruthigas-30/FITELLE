import { Suspense } from "react";
import ShopClient from "@/components/shop/ShopClient";

export const metadata = {
  title: "Shop | FITELLE",
};

export default function ShopPage() {
  return (
    <>
      <section className="mx-auto max-w-[1280px] px-8 pt-12">
        <p className="font-sans text-[12px] tracking-[0.5px] text-muted">Home / Shop</p>
        <h1 className="mt-3 font-serif text-[40px] font-semibold leading-[52px] text-ink sm:text-[48px]">
          Discover Your Perfect Fit.
        </h1>
      </section>
      <Suspense fallback={<div className="mx-auto max-w-[1280px] px-8 py-12 font-sans text-[14px] text-muted">Loading catalog…</div>}>
        <ShopClient />
      </Suspense>
    </>
  );
}
