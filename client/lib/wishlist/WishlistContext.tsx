"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth/AuthContext";

interface WishlistContextValue {
  slugs: string[];
  ready: boolean;
  error: string | null;
  has: (slug: string) => boolean;
  toggle: (slug: string) => Promise<boolean>;
  remove: (slug: string) => Promise<void>;
  reload: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [slugs, setSlugs] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!user) {
      setSlugs([]);
      setError(null);
      setReady(true);
      return;
    }
    try {
      const data = await api<{ slugs: string[] }>("/wishlist");
      setSlugs(data.slugs);
      setError(null);
    } catch {
      setError("Could not load your wishlist.");
    } finally {
      setReady(true);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    setReady(false);
    reload();
  }, [authLoading, reload]);

  const value = useMemo<WishlistContextValue>(
    () => ({
      slugs,
      ready,
      error,
      has: (slug) => slugs.includes(slug),
      toggle: async (slug) => {
        if (!user) return false;
        if (slugs.includes(slug)) {
          const data = await api<{ slugs: string[] }>(`/wishlist/${slug}`, { method: "DELETE" });
          setSlugs(data.slugs);
          return false;
        }
        const data = await api<{ slugs: string[] }>("/wishlist", { method: "POST", json: { slug } });
        setSlugs(data.slugs);
        return true;
      },
      remove: async (slug) => {
        if (!user) return;
        const data = await api<{ slugs: string[] }>(`/wishlist/${slug}`, { method: "DELETE" });
        setSlugs(data.slugs);
      },
      reload,
    }),
    [slugs, ready, error, user, reload],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
