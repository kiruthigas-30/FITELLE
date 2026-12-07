"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import CartBadge from "@/components/layout/CartBadge";

// Labels copied exactly from Figma node 36:9 (Primary Navigation).
const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Custom Fit", href: "/smart-fit" },
  { label: "Measurement Guide", href: "/measurement-guide" },
  { label: "About Us", href: "/about" },
];

// Icons: original Figma icon exports are pending, so text labels are used.
const UTILITY_ITEMS = [
  { label: "Search", href: "/shop?focus=search" },
  { label: "My Account", href: "/account" },
  { label: "Wishlist", href: "/wishlist" },
];
// Note: the Search, My Account and Wishlist labels are placeholders for the Figma icons.

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="relative border-b border-line bg-white">
      <div className="mx-auto flex h-[65px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-9 items-center justify-center border border-line px-3 font-sans text-[12px] font-medium uppercase tracking-[0.6px] text-ink hover:border-ink lg:hidden"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
          <Link href="/" className="font-serif text-[26px] font-medium tracking-[0.65px] text-ink">
            FITELLE
          </Link>
        </div>

        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`py-1 font-sans text-[13px] font-medium tracking-[0.6px] whitespace-nowrap ${
                  active ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {UTILITY_ITEMS.map((item) => {
            const baseHref = item.href.split("?")[0];
            const active = isActivePath(pathname, baseHref) && item.label !== "Search";
            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className={`hidden h-9 items-center justify-center px-2 font-sans text-[12px] font-medium sm:flex ${
                  active ? "underline text-ink" : "text-ink hover:text-muted"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <CartBadge />
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile navigation"
          className="border-t border-line bg-white px-4 py-4 sm:px-8 lg:hidden"
        >
          <ul className="flex flex-col divide-y divide-line">
            {NAV_ITEMS.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`block py-3 font-sans text-[13px] font-medium tracking-[0.6px] ${
                      active ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="pt-2 sm:hidden">
              <div className="flex flex-wrap gap-4 py-2">
                {UTILITY_ITEMS.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="font-sans text-[12px] font-medium text-ink underline"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
