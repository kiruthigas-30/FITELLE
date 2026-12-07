"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatINR } from "@/lib/data/products";

interface OrderSummary {
  _id: string;
  orderNumber: string;
  status: string;
  totalINR: number;
  createdAt: string;
  items: { name: string; qty: number }[];
}

// Figma 36:2064 "Quick Recent Order & Fit Feedback CTA".
export default function OrdersList() {
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ orders: OrderSummary[] }>("/orders", { cache: "no-store" })
      .then((d) => setOrders(d.orders))
      .catch(() => setError("Could not load your orders."));
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 border border-line p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-[22px] font-medium text-ink">Share fit feedback on your recent order</h2>
          <p className="mt-2 font-sans text-[14px] text-muted">Your feedback helps refine your saved Fit Profile.</p>
        </div>
        <Link href="/account/fit-feedback" className="inline-flex shrink-0 border border-ink bg-ink px-[21px] py-[11px] font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-white">
          Fit Feedback
        </Link>
      </div>

      <div id="orders">
        <h2 className="font-serif text-[22px] font-medium text-ink">Your Orders</h2>
        {error ? <p role="alert" className="mt-4 font-sans text-[13px] text-red-700">{error}</p> : null}
        {orders === null && !error ? <p className="mt-4 font-sans text-[14px] text-muted">Loading…</p> : null}
        {orders && orders.length === 0 ? (
          <p className="mt-4 font-sans text-[14px] text-muted">
            You have not placed any orders yet.{" "}
            <Link href="/shop" className="text-ink underline">Browse Shop</Link>
          </p>
        ) : null}
        {orders && orders.length > 0 ? (
          <ul className="mt-4 flex flex-col divide-y divide-line border border-line">
            {orders.map((o) => (
              <li key={o._id} className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-sans text-[14px] font-medium text-ink">Order {o.orderNumber}</p>
                  <p className="font-sans text-[13px] text-muted">
                    {new Date(o.createdAt).toLocaleDateString("en-IN")} • {o.items.reduce((s, i) => s + i.qty, 0)} items • {formatINR(o.totalINR)}
                  </p>
                </div>
                <div className="flex items-center gap-4 font-sans text-[13px]">
                  <span className="capitalize text-charcoal">{o.status}</span>
                  <Link href={`/account/orders/${o._id}`} className="text-ink underline">Track order</Link>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
