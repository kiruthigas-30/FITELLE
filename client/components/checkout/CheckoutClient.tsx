"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormField, TextInput } from "@/components/ui/FormField";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth/AuthContext";
import { useCart } from "@/lib/cart/CartContext";
import { formatINR, getProductBySlug } from "@/lib/data/products";

// Figma 36:1749 "8. Checkout & Confirmation".
// Step labels, field labels and prefilled sample values are from the Figma layers.
// Payment options are a UI preview only, as the Figma note states ("payment gateway
// integration occurs at launch"). Payment option text is a placeholder.

const STEPS = ["1. Cart", "2. Address", "3. Payment", "4. Order Confirmation"];

type PaymentIconKind = "upi" | "card" | "netbanking" | "cod";

const PAYMENT_OPTIONS: { label: string; icon: PaymentIconKind }[] = [
  { label: "UPI (Google Pay, PhonePe, Paytm)", icon: "upi" },
  { label: "Credit / Debit Card", icon: "card" },
  { label: "Net Banking", icon: "netbanking" },
  { label: "Cash on Delivery (COD)", icon: "cod" },
];

interface Address {
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

interface SavedAddress extends Address {
  _id: string;
}

const EMPTY_ADDRESS: Address = {
  fullName: "",
  phone: "",
  line1: "",
  city: "",
  state: "",
  pincode: "",
};

export default function CheckoutClient() {
  const { user, loading } = useAuth();
  const { lines, subtotalINR, hasUnpricedItems, clear, ready } = useCart();

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [address, setAddress] = useState<Address>(EMPTY_ADDRESS);
  const [payment, setPayment] = useState(0);
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setSavedAddresses([]);
      setSelectedAddressId("");
      return;
    }
    let cancelled = false;
    api<{ addresses: SavedAddress[] }>("/addresses")
      .then((d) => {
        if (cancelled) return;
        setSavedAddresses(d.addresses);
        if (d.addresses.length > 0) {
          const first = d.addresses[0];
          setSelectedAddressId(first._id);
          setAddress({
            fullName: first.fullName,
            phone: first.phone,
            line1: first.line1,
            city: first.city,
            state: first.state,
            pincode: first.pincode,
          });
        }
      })
      .catch(() => {
        // User can still enter an address manually if saved addresses fail to load.
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (loading || !ready) return <Shell><p className="font-sans text-[14px] text-muted">Loading…</p></Shell>;

  if (orderId) {
    return (
      <Shell>
        <div className="flex flex-col gap-4 border border-line p-8">
          <h2 className="font-serif text-[28px] text-ink">Order placed</h2>
          <p className="font-sans text-[14px] text-charcoal">Your order number is {orderId}.</p>
          <div className="flex gap-4">
            <Link href={`/account/orders/${orderId}`} className="text-ink underline">Track your order</Link>
          </div>
        </div>
      </Shell>
    );
  }

  if (!user) {
    return (
      <Shell>
        <div className="border border-line p-8">
          <h2 className="font-serif text-[24px] text-ink">Sign in to check out</h2>
          <p className="mt-3 font-sans text-[14px] text-muted">Your bag is saved. Sign in to place your order.</p>
          <div className="mt-6">
            <Link href="/auth?next=/checkout" className="inline-flex border border-ink bg-ink px-[25px] py-[15px] font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-white">Sign In</Link>
          </div>
        </div>
      </Shell>
    );
  }

  if (lines.length === 0) {
    return (
      <Shell>
        <div className="border border-line p-8">
          <p className="font-sans text-[14px] text-muted">Your bag is empty.</p>
          <div className="mt-6"><Link href="/shop" className="text-ink underline">Continue Shopping</Link></div>
        </div>
      </Shell>
    );
  }

  const selectSavedAddress = (saved: SavedAddress) => {
    setSelectedAddressId(saved._id);
    setAddress({
      fullName: saved.fullName,
      phone: saved.phone,
      line1: saved.line1,
      city: saved.city,
      state: saved.state,
      pincode: saved.pincode,
    });
    setErrors({});
  };

  const setField = (key: keyof Address) => (value: string) => {
    setSelectedAddressId("");
    setAddress((a) => ({ ...a, [key]: value }));
  };

  const validate = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (address.fullName.trim().length < 2) e.fullName = "Enter your full name.";
    if (!/^\+?[0-9 ]{10,15}$/.test(address.phone.trim())) e.phone = "Enter a valid phone number.";
    if (address.line1.trim().length < 5) e.line1 = "Enter your house or street address.";
    if (address.city.trim().length < 2) e.city = "Enter your city.";
    if (address.state.trim().length < 2) e.state = "Enter your state.";
    if (!/^[0-9]{6}$/.test(address.pincode.trim())) e.pincode = "Enter a 6-digit PIN code.";
    if (!agree) e.agree = "Please accept the terms to place your order.";
    return e;
  };

  const onPlaceOrder = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    setFormError(null);
    if (hasUnpricedItems) {
      setFormError("Remove items with unavailable prices from your bag before placing an order.");
      return;
    }
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setPlacing(true);
    try {
      const data = await api<{ orderId: string }>("/orders", {
        method: "POST",
        json: {
          address: { ...address, fullName: address.fullName.trim(), line1: address.line1.trim() },
          paymentOption: payment,
          items: lines.map((l) => ({ slug: l.slug, qty: l.qty, color: l.color, fit: l.fit })),
        },
      });
      clear();
      setOrderId(data.orderId);
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        const map: Record<string, string> = {};
        err.errors?.forEach((x) => (map[x.field] = x.message));
        setErrors(map);
      } else {
        setFormError("Could not place your order. Please try again.");
      }
    } finally {
      setPlacing(false);
    }
  };

  return (
    <Shell>
      {/* Progress: exact labels, Address is the active step as shown in Figma */}
      <nav aria-label="Checkout progress" className="border border-line bg-white p-4">
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEPS.map((s, i) => (
            <li
              key={s}
              aria-current={i === 1 ? "step" : undefined}
              className={`pb-1.5 text-center font-sans text-[12px] tracking-[0.5px] ${
                i === 1 ? "border-b-2 border-ink font-semibold text-ink" : "text-muted"
              }`}
            >
              {s}
            </li>
          ))}
        </ol>
      </nav>

      <form onSubmit={onPlaceOrder} noValidate className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_488px]">
        <div className="flex flex-col gap-8">
          {/* 1. Delivery Address */}
          <section aria-labelledby="addr-title" className="flex flex-col gap-6 border border-line bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="addr-title" className="font-serif text-[24px] font-medium text-ink">1. Delivery Address</h2>
              <Link href="/account/addresses" className="font-sans text-[12px] text-ink underline">
                Manage saved addresses
              </Link>
            </div>

            {savedAddresses.length > 0 ? (
              <fieldset className="flex flex-col gap-3">
                <legend className="font-sans text-[13px] font-medium text-ink">Saved Addresses</legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {savedAddresses.map((saved) => (
                    <button
                      key={saved._id}
                      type="button"
                      aria-pressed={selectedAddressId === saved._id}
                      onClick={() => selectSavedAddress(saved)}
                      className={`flex flex-col gap-1 border p-3 text-left font-sans text-[12px] transition-colors ${
                        selectedAddressId === saved._id
                          ? "border-ink bg-stone text-ink"
                          : "border-line bg-white text-charcoal hover:border-ink"
                      }`}
                    >
                      <span className="font-medium text-ink">{saved.fullName}</span>
                      <span>{saved.line1}</span>
                      <span>{saved.city}, {saved.state} {saved.pincode}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <FormField label="Full Name" error={errors.fullName}>
                <TextInput value={address.fullName} onChange={(e) => setField("fullName")(e.target.value)} placeholder="Full Name" autoComplete="name" />
              </FormField>
              <FormField label="Phone Number" error={errors.phone}>
                <TextInput value={address.phone} onChange={(e) => setField("phone")(e.target.value)} placeholder="+91 98XXX XXXXX" autoComplete="tel" inputMode="tel" />
              </FormField>
              <div className="sm:col-span-2">
                <FormField label="House / Street Address" error={errors.line1}>
                  <TextInput value={address.line1} onChange={(e) => setField("line1")(e.target.value)} placeholder="Apartment, building, street name" autoComplete="address-line1" />
                </FormField>
              </div>
              <FormField label="City" error={errors.city}>
                <TextInput value={address.city} onChange={(e) => setField("city")(e.target.value)} placeholder="Bengaluru" autoComplete="address-level2" />
              </FormField>
              <FormField label="State" error={errors.state}>
                <TextInput value={address.state} onChange={(e) => setField("state")(e.target.value)} placeholder="Karnataka" autoComplete="address-level1" />
              </FormField>
              <FormField label="PIN Code" error={errors.pincode}>
                <TextInput value={address.pincode} onChange={(e) => setField("pincode")(e.target.value)} placeholder="560038" autoComplete="postal-code" inputMode="numeric" maxLength={6} />
              </FormField>
            </div>
          </section>

          {/* 2. Payment Method (UI preview) */}
          <section aria-labelledby="pay-title" className="flex flex-col gap-5 border border-line bg-white p-6">
            <h2 id="pay-title" className="font-serif text-[24px] font-medium text-ink">2. Payment Method</h2>
            <p className="font-sans text-[13px] text-muted">
              Select your preferred payment method (UI preview; payment gateway integration occurs at launch).
            </p>
            <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <legend className="sr-only">Payment method</legend>
              {PAYMENT_OPTIONS.map((opt, i) => {
                const selected = payment === i;
                return (
                  <label
                    key={opt.label}
                    className={`flex cursor-pointer items-center gap-3 border p-4 font-sans text-[13px] transition-colors ${
                      selected
                        ? "border-ink bg-stone font-medium text-ink"
                        : "border-line bg-white text-charcoal hover:border-ink"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={selected}
                      onChange={() => setPayment(i)}
                      className="h-4 w-4 shrink-0 accent-ink"
                    />
                    <PaymentIcon kind={opt.icon} />
                    <span className="leading-[18px]">{opt.label}</span>
                  </label>
                );
              })}
            </fieldset>
          </section>
        </div>

        {/* Order summary + place order */}
        <aside aria-label="Order summary" className="flex h-fit flex-col gap-5 border border-line bg-white p-6">
          <h2 className="font-serif text-[24px] font-medium text-ink">Order Summary</h2>
          <ul className="flex flex-col gap-4">
            {lines.map((l) => {
              const product = getProductBySlug(l.slug);
              return (
                <li key={l.id} className="flex items-start justify-between gap-4 font-sans text-[13px] text-charcoal">
                  <div className="flex items-start gap-3">
                    {product?.image ? (
                      <Link
                        href={`/products/${l.slug}`}
                        className="relative block h-16 w-12 shrink-0 overflow-hidden border border-line bg-stone"
                      >
                        <Image src={product.image} alt={l.name} fill quality={100} sizes="48px" className="object-cover" />
                      </Link>
                    ) : null}
                    <span>
                      <Link href={`/products/${l.slug}`} className="hover:underline">{l.name}</Link>
                      <br />
                      <span className="text-muted">
                        Qty: {l.qty} • {l.fit.type === "standard" ? `Standard Size: ${l.fit.size}` : `Custom Fit (${l.fit.profileName})`}
                      </span>
                    </span>
                  </div>
                  <span className="shrink-0">{l.priceINR === null ? "Price unavailable" : formatINR(l.priceINR * l.qty)}</span>
                </li>
              );
            })}
          </ul>
          <div className="flex justify-between border-t border-line pt-4 font-sans text-[14px] text-ink">
            <span>Subtotal</span>
            <span>{formatINR(subtotalINR)}</span>
          </div>
          {hasUnpricedItems ? (
            <p role="alert" className="font-sans text-[12px] text-red-700">
              Some items have no confirmed price. Please return to your bag and remove them before placing an order.
            </p>
          ) : null}

          <label className="flex items-start gap-3 font-sans text-[13px] text-charcoal">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-4 w-4 accent-ink" />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="text-ink underline">Terms and Conditions</Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-ink underline">Privacy Policy</Link>.
            </span>
          </label>
          {errors.agree ? <p role="alert" className="font-sans text-[12px] text-red-700">{errors.agree}</p> : null}

          {formError ? <p role="alert" className="font-sans text-[13px] text-red-700">{formError}</p> : null}

          <Button type="submit" disabled={placing || hasUnpricedItems} className="h-[46px] w-full">
            {placing ? "Placing order…" : "Place Order"}
          </Button>
          <Link href="/bag" className="text-center font-sans text-[13px] text-ink underline">Back to Shopping Bag</Link>
        </aside>
      </form>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1280px] px-8 py-12">
      <h1 className="font-serif text-[40px] font-semibold text-ink">Checkout</h1>
      <div className="mt-8">{children}</div>
    </div>
  );
}

function PaymentIcon({ kind }: { kind: PaymentIconKind }) {
  switch (kind) {
    case "upi":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5 shrink-0 text-ink">
          <rect x="6" y="2.75" width="12" height="18.5" rx="1.5" />
          <path d="M10 17.5h4" strokeLinecap="round" />
          <path d="M12.5 7.5 10 11.5h3l-1.5 3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "card":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5 shrink-0 text-ink">
          <rect x="2.75" y="5" width="18.5" height="14" rx="1.5" />
          <path d="M2.75 9.5h18.5" />
          <path d="M6.5 14.5h4" strokeLinecap="round" />
        </svg>
      );
    case "netbanking":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5 shrink-0 text-ink">
          <path d="M3 9.5 12 4l9 5.5H3Z" strokeLinejoin="round" />
          <path d="M5.5 10v7.5M9.8 10v7.5M14.2 10v7.5M18.5 10v7.5" strokeLinecap="round" />
          <path d="M3 19.5h18" strokeLinecap="round" />
        </svg>
      );
    case "cod":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5 shrink-0 text-ink">
          <rect x="2.75" y="6" width="18.5" height="12" rx="1.5" />
          <circle cx="12" cy="12" r="2.5" />
          <path d="M6 9.5v5M18 9.5v5" strokeLinecap="round" />
        </svg>
      );
  }
}
