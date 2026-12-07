import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "outline";

const base =
  "inline-flex items-center justify-center border border-ink px-[25px] py-[15px] font-sans text-[13px] font-medium uppercase tracking-[0.6px] whitespace-nowrap transition-colors";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-charcoal",
  outline: "bg-white text-ink hover:bg-ink hover:text-white",
};

type CommonProps = {
  variant?: Variant;
  children: ReactNode;
  className?: string;
};

export function ButtonLink({
  href,
  variant = "primary",
  children,
  className = "",
}: CommonProps & { href: string }) {
  return (
    <Link href={href} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </Link>
  );
}

export function Button({
  variant = "primary",
  children,
  className = "",
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} className={`${base} ${variants[variant]} disabled:opacity-50 ${className}`}>
      {children}
    </button>
  );
}
