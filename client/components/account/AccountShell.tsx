"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/lib/auth/AuthContext";

// Figma 36:1982 "9. My Account": sidebar of eight items plus the dashboard header.
// Only "Dashboard" has a confirmed label in the file; the other labels are placeholders.
const NAV = [
  { label: "Dashboard", href: "/account", match: "exact" as const },
  { label: "Orders", href: "/account#orders", match: "orders" as const },
  { label: "Smart Fit Profiles", href: "/smart-fit", match: "exact" as const },
  { label: "Saved Addresses", href: "/account/addresses", match: "exact" as const },
  { label: "Wishlist", href: "/wishlist", match: "exact" as const },
  { label: "Fit Feedback", href: "/account/fit-feedback", match: "exact" as const },
];

export default function AccountShell({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/auth");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-[1280px] px-8 py-16 font-sans text-[14px] text-muted">Loading your account…</div>;
  }

  return (
    <div className="mx-auto max-w-[1280px] px-8 py-12">
      <div className="flex flex-col gap-2 pb-8">
        <h1 className="font-serif text-[40px] font-semibold text-ink">Hello, {user.name.split(" ")[0]}.</h1>
        <p className="font-sans text-[16px] text-muted">Manage your orders, Fit Profiles and feedback.</p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[280px_1fr]">
        <aside aria-label="Account navigation" className="flex h-fit flex-col border border-line">
          {NAV.map((item) => {
            const active =
              item.match === "orders"
                ? pathname.startsWith("/account/orders")
                : pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`border-b border-line px-5 py-3.5 font-sans text-[14px] ${active ? "bg-ink text-white" : "text-charcoal hover:bg-stone"}`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="px-5 py-3.5 text-left font-sans text-[14px] text-muted hover:text-ink"
          >
            Sign Out
          </button>
        </aside>
        <section>{children}</section>
      </div>
    </div>
  );
}
