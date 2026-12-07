"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ApiError, api } from "@/lib/api";

// Figma 36:303 "Continuous Fit Feedback": waist, hip, thigh and trouser length comfort.
// The rating scale (1–5) and the comments box are placeholders, since Figma did not
// show the feedback form itself.

const AREAS = [
  { key: "waist", label: "Waist comfort" },
  { key: "hip", label: "Hip comfort" },
  { key: "thigh", label: "Thigh comfort" },
  { key: "trouserLength", label: "Trouser length" },
] as const;

interface OrderOption {
  _id: string;
  orderNumber: string;
  items: { name: string }[];
}

export default function FitFeedbackClient() {
  const [orders, setOrders] = useState<OrderOption[]>([]);
  const [orderId, setOrderId] = useState("");
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ orders: OrderOption[] }>("/orders")
      .then((d) => {
        setOrders(d.orders);
        if (d.orders[0]) setOrderId(d.orders[0]._id);
      })
      .catch(() => setError("Could not load your orders."));
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!orderId) return setError("Choose an order first.");
    if (AREAS.some((a) => !ratings[a.key])) return setError("Rate all four areas.");
    try {
      await api("/feedback", { method: "POST", json: { orderId, ratings, comment: comment.trim() || undefined } });
      setMessage("Thank you. Your feedback will refine your Fit Profile.");
      setRatings({});
      setComment("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send feedback.");
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-[640px] flex-col gap-6 border border-line p-6">
      <h2 className="font-serif text-[24px] font-medium text-ink">Fit Feedback</h2>
      {orders.length === 0 ? (
        <p className="font-sans text-[14px] text-muted">Feedback is available after you place an order.</p>
      ) : (
        <>
          <label className="flex flex-col gap-2 font-sans text-[13px] font-medium text-ink">
            Order
            <select value={orderId} onChange={(e) => setOrderId(e.target.value)} className="h-11 border border-line bg-white px-3 font-sans text-[14px] font-normal">
              {orders.map((o) => (
                <option key={o._id} value={o._id}>{o.orderNumber} • {o.items.map((i) => i.name).join(", ")}</option>
              ))}
            </select>
          </label>

          {AREAS.map((a) => (
            <fieldset key={a.key} className="flex flex-col gap-2">
              <legend className="font-sans text-[13px] font-medium text-ink">{a.label}</legend>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={ratings[a.key] === n}
                    onClick={() => setRatings((r) => ({ ...r, [a.key]: n }))}
                    className={`h-10 w-10 border font-sans text-[13px] ${ratings[a.key] === n ? "border-ink bg-ink text-white" : "border-line text-charcoal hover:border-ink"}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}

          <label className="flex flex-col gap-2 font-sans text-[13px] font-medium text-ink">
            Comments (optional)
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} maxLength={500} className="border border-line p-3 font-sans text-[14px] font-normal focus:border-ink focus:outline-none" />
          </label>

          {error ? <p role="alert" className="font-sans text-[13px] text-red-700">{error}</p> : null}
          {message ? <p role="status" className="font-sans text-[13px] text-charcoal">{message}</p> : null}
          <Button type="submit">Send Feedback</Button>
        </>
      )}
    </form>
  );
}
