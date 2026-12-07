"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { formatINR } from "@/lib/data/products";

const STATUS_STEPS = ["Placed", "Processing", "Tailored", "Shipped", "Delivered"] as const;

interface OrderDetail {
  _id: string;
  orderNumber: string;
  status: string;
  createdAt: string;
  totalINR: number;
  address: { fullName: string; line1: string; city: string; state: string; pincode: string };
  items: {
    slug: string;
    name: string;
    qty: number;
    color: string | null;
    priceINR: number;
    fit: { type: "standard"; size: string } | { type: "custom"; profileName: string; silhouette: string; trouserLength: string };
  }[];
}

function formatStatusLabel(raw: string): string {
  const clean = raw.trim();
  if (!clean) return "Unknown";
  return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
}

export default function OrderTracking({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrder = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const d = await api<{ order: OrderDetail }>(`/orders/${orderId}`, { cache: "no-store" });
      setOrder(d.order);
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError && e.status === 404 ? "Order not found." : "Could not load this order.");
    } finally {
      if (isManual) setRefreshing(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder(false);
    const onFocus = () => {
      loadOrder(false);
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadOrder]);

  if (error) return <p role="alert" className="font-sans text-[14px] text-red-700">{error}</p>;
  if (!order) return <p className="font-sans text-[14px] text-muted">Loading…</p>;

  const normalizedStatus = (order.status ?? "").trim().toLowerCase();
  const isCancelled = normalizedStatus === "cancelled";
  const currentIndex = isCancelled
    ? -1
    : STATUS_STEPS.findIndex((s) => s.toLowerCase() === normalizedStatus);
  const statusLabel = formatStatusLabel(order.status ?? "");

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/account" className="self-start font-sans text-[13px] text-muted underline hover:text-ink">
          Back to My Account
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-[28px] font-medium text-ink">Order {order.orderNumber}</h2>
          <div className="flex items-center gap-3">
            <span className="border border-ink bg-stone px-3 py-1 font-sans text-[12px] font-medium uppercase tracking-[0.5px] text-ink">
              Status: {statusLabel}
            </span>
            <button
              type="button"
              disabled={refreshing}
              onClick={() => loadOrder(true)}
              className="font-sans text-[12px] text-muted underline hover:text-ink disabled:opacity-50"
            >
              {refreshing ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </div>
        <p className="font-sans text-[13px] text-muted">
          Placed on {new Date(order.createdAt).toLocaleDateString("en-IN")} • Total {formatINR(order.totalINR)}
        </p>
      </div>

      {isCancelled ? (
        <p role="status" className="border border-line bg-stone px-4 py-3 font-sans text-[13px] text-ink">
          This order was cancelled.
        </p>
      ) : (
        <ol aria-label="Order status" className="grid grid-cols-1 gap-3 sm:grid-cols-5">
          {STATUS_STEPS.map((step, i) => {
            const isCompleted = currentIndex >= 0 && i < currentIndex;
            const isCurrent = currentIndex >= 0 && i === currentIndex;
            const stageState = isCurrent ? "Current" : isCompleted ? "Completed" : "Pending";

            return (
              <li
                key={step}
                aria-current={isCurrent ? "step" : undefined}
                className={`flex flex-col gap-1.5 border p-3 transition-colors ${
                  isCurrent
                    ? "border-ink border-b-2 bg-stone text-ink"
                    : isCompleted
                      ? "border-line border-b-2 border-b-charcoal bg-white text-charcoal"
                      : "border-line border-b-2 bg-white text-muted"
                }`}
              >
                <div className="flex items-center gap-2">
                  {isCompleted ? (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      className="h-3.5 w-3.5 shrink-0 text-charcoal"
                    >
                      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : isCurrent ? (
                    <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-pill bg-ink" />
                  ) : (
                    <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-pill border border-sand bg-white" />
                  )}
                  <span className={`font-sans text-[13px] ${isCurrent ? "font-semibold text-ink" : "font-medium"}`}>
                    {step}
                  </span>
                </div>
                <span className={`font-sans text-[11px] uppercase tracking-[0.5px] ${isCurrent ? "text-ink" : "text-muted"}`}>
                  {stageState}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      <ul className="flex flex-col divide-y divide-line border border-line">
        {order.items.map((item, i) => (
          <li key={i} className="flex flex-col gap-1 p-5">
            <Link href={`/products/${item.slug}`} className="font-serif text-[18px] text-ink hover:underline">
              {item.name}
            </Link>
            <p className="font-sans text-[13px] text-muted">
              Qty {item.qty}
              {item.color ? ` • ${item.color}` : ""} •{" "}
              {item.fit.type === "standard" ? `Standard Size: ${item.fit.size}` : `Custom Fit (${item.fit.profileName}) • ${item.fit.silhouette} • ${item.fit.trouserLength}`}
            </p>
          </li>
        ))}
      </ul>

      <div className="border border-line p-5 font-sans text-[13px] text-charcoal">
        <p className="font-medium text-ink">Delivery address</p>
        <p>{order.address.fullName}</p>
        <p>{order.address.line1}, {order.address.city}, {order.address.state} {order.address.pincode}</p>
      </div>
    </div>
  );
}
