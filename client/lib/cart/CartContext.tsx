"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type FitSelection =
  | { type: "standard"; size: string }
  | {
      type: "custom";
      profileName: string;
      size?: never;
      silhouette: string;
      trouserLength: string;
    };

export interface BagLine {
  id: string;
  slug: string;
  name: string;
  priceINR: number | null;
  color: string | null;
  fit: FitSelection;
  qty: number;
}

interface CartContextValue {
  lines: BagLine[];
  ready: boolean;
  count: number;
  subtotalINR: number;
  hasUnpricedItems: boolean;
  addLine: (line: Omit<BagLine, "id" | "qty"> & { qty?: number }) => void;
  updateQty: (id: string, qty: number) => void;
  removeLine: (id: string) => void;
  clear: () => void;
}

const STORAGE_KEY = "fitelle-bag-v1";

const CartContext = createContext<CartContextValue | null>(null);

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<BagLine[]>([]);
  const [ready, setReady] = useState(false);

  // Load from localStorage after mount to avoid server/client mismatch.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setLines(JSON.parse(raw) as BagLine[]);
    } catch {
      // Corrupt storage: start with an empty bag.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Storage unavailable (private mode): bag still works for this session.
    }
  }, [lines, ready]);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((sum, l) => sum + l.qty, 0);
    const subtotalINR = lines.reduce((sum, l) => sum + (l.priceINR ?? 0) * l.qty, 0);
    const hasUnpricedItems = lines.some((l) => l.priceINR === null);
    return {
      lines,
      ready,
      count,
      subtotalINR,
      hasUnpricedItems,
      addLine: (line) =>
        setLines((prev) => [
          ...prev,
          { ...line, id: makeId(), qty: Math.max(1, Math.min(10, line.qty ?? 1)) },
        ]),
      updateQty: (id, qty) =>
        setLines((prev) =>
          prev.map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(10, qty)) } : l)),
        ),
      removeLine: (id) => setLines((prev) => prev.filter((l) => l.id !== id)),
      clear: () => setLines([]),
    };
  }, [lines, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
