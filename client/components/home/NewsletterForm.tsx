"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ApiError, api } from "@/lib/api";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus(null);
    setError(null);

    const trimmed = email.trim();
    if (!EMAIL_RE.test(trimmed)) {
      setError("Enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      await api("/newsletter", { method: "POST", json: { email: trimmed } });
      setStatus("Thank you for joining the FITELLE list.");
      setEmail("");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Newsletter signup is currently unavailable. Please try again later.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto flex max-w-[768px] flex-col items-center gap-6 px-8 py-16 text-center"
      aria-labelledby="newsletter-title"
    >
      <h2 id="newsletter-title" className="font-serif text-[28px] font-medium text-ink">
        Join the FITELLE List
      </h2>
      <div className="flex w-full max-w-[560px] flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">Email address</label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          className="h-12 flex-1 border border-ink bg-white px-4 font-sans text-[14px] text-ink placeholder:text-muted focus:outline-none"
        />
        <Button type="submit" disabled={submitting}>
          {submitting ? "Subscribing…" : "Subscribe"}
        </Button>
      </div>
      {error ? <p role="alert" className="font-sans text-[13px] text-red-700">{error}</p> : null}
      {status ? <p role="status" className="font-sans text-[13px] text-charcoal">{status}</p> : null}
    </form>
  );
}
