"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormField, TextInput } from "@/components/ui/FormField";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth/AuthContext";

// Figma 36:1481 "Main - Split-Screen Auth": left photo, right panel with mode tabs.
// Sign-in labels and placeholder text are from Figma. The "Register" tab label and
// register form fields are placeholders (the Register frame was not in the file).

type Mode = "signin" | "register";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9 ]{10,15}$/;

function safeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/account";
  return raw;
}

export default function AuthClient({ initialMode = "signin" }: { initialMode?: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, login, register } = useAuth();

  const paramMode = searchParams.get("mode");
  const resolvedInitial: Mode =
    paramMode === "register" || paramMode === "signin" ? paramMode : initialMode;

  const [mode, setMode] = useState<Mode>(resolvedInitial);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotNote, setShowForgotNote] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    setMode(resolvedInitial);
  }, [resolvedInitial]);

  const switchMode = (nextMode: Mode) => {
    setMode(nextMode);
    setFormError(null);
    setFieldErrors({});
    setShowForgotNote(false);
  };

  const validate = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    const trimmedEmail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(trimmedEmail)) {
      errors.email = "Enter a valid email address.";
    }
    if (mode === "signin") {
      if (!password) errors.password = "Enter your password.";
    } else {
      const trimmedName = name.trim();
      const trimmedPhone = phone.trim();
      if (trimmedName.length < 2 || trimmedName.length > 60) {
        errors.name = "Enter your full name (2 to 60 characters).";
      }
      if (!PHONE_RE.test(trimmedPhone)) {
        errors.phone = "Enter a valid phone number.";
      }
      if (password.length < 8) {
        errors.password = "Password must be at least 8 characters.";
      } else if (password.length > 128) {
        errors.password = "Password must be 128 characters or fewer.";
      }
    }
    return errors;
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const localErrors = validate();
    setFieldErrors(localErrors);
    if (Object.keys(localErrors).length > 0) return;

    setSubmitting(true);
    try {
      if (mode === "signin") {
        await login(email.trim(), password);
      } else {
        await register({ name: name.trim(), email: email.trim(), phone: phone.trim(), password });
      }
      router.push(safeNextPath(searchParams.get("next")));
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        const map: Record<string, string> = {};
        err.errors?.forEach((x) => (map[x.field] = x.message));
        setFieldErrors(map);
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-[684px] grid-cols-1 lg:grid-cols-2">
      <div className="hidden min-h-[684px] items-center justify-center bg-stone p-8 lg:flex">
        <div className="relative aspect-[382/512] w-full max-w-[382px] overflow-hidden border border-line">
          <Image
            src="/images/auth-executive.jpg"
            alt="Indian woman executive adjusting tailored blazer cuff"
            fill
            quality={100}
            sizes="382px"
            className="object-cover"
          />
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[448px]">
          {user ? (
            <div className="mb-8 border border-line bg-stone p-4 font-sans text-[13px] text-charcoal">
              Signed in as <span className="font-medium text-ink">{user.email}</span>.{" "}
              <Link href="/account" className="text-ink underline">Go to My Account</Link>
            </div>
          ) : null}

          <div role="tablist" className="grid grid-cols-2">
            {(["signin", "register"] as Mode[]).map((m) => (
              <button
                key={m}
                role="tab"
                aria-selected={mode === m}
                type="button"
                onClick={() => switchMode(m)}
                className={`h-11 border-b-2 font-sans text-[13px] font-medium uppercase tracking-[0.6px] ${
                  mode === m ? "border-ink text-ink" : "border-line text-muted"
                }`}
              >
                {m === "signin" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} noValidate className="mt-10 flex flex-col gap-6">
            <h1 className="font-serif text-[32px] font-semibold text-ink">
              {mode === "signin" ? "Sign In to Your Account" : "Create Your Account"}
            </h1>

            {mode === "register" ? (
              <>
                <FormField label="Full Name *" error={fieldErrors.name}>
                  <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" autoComplete="name" />
                </FormField>
                <FormField label="Phone Number *" error={fieldErrors.phone} hint="Placeholder field: not in the Figma register frame.">
                  <TextInput value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98XXX XXXXX" autoComplete="tel" inputMode="tel" />
                </FormField>
              </>
            ) : null}

            <FormField label="Email Address *" error={fieldErrors.email}>
              <TextInput
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ananya.sharma@domain.in"
                autoComplete="email"
              />
            </FormField>

            <FormField label="Password *" error={fieldErrors.password}>
              <div className="relative">
                <TextInput
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  className="pr-12"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 font-sans text-[12px] text-muted hover:text-ink"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </FormField>

            {mode === "signin" ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between font-sans text-[13px]">
                  <label className="flex items-center gap-2 text-charcoal">
                    <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-ink" />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotNote((v) => !v)}
                    className="text-ink underline"
                  >
                    Forgot password?
                  </button>
                </div>
                {showForgotNote ? (
                  <p role="status" className="border border-line bg-stone p-3 font-sans text-[12px] leading-[18px] text-charcoal">
                    Online password reset is not enabled yet. Please reach out on our{" "}
                    <Link href="/contact" className="text-ink underline">Contact Us</Link> page for account assistance.
                  </p>
                ) : null}
              </div>
            ) : null}

            {formError ? <p role="alert" className="font-sans text-[13px] text-red-700">{formError}</p> : null}

            <Button type="submit" disabled={submitting} className="h-[42px] w-full">
              {submitting ? "Please wait…" : mode === "signin" ? "Sign In" : "Create Account"}
            </Button>

            <p className="text-center font-sans text-[13px] text-muted">
              {mode === "signin" ? "New to FITELLE? " : "Already have an account? "}
              <button type="button" onClick={() => switchMode(mode === "signin" ? "register" : "signin")} className="text-ink underline">
                {mode === "signin" ? "Create an account" : "Sign in"}
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
