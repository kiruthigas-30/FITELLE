"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormField, TextInput } from "@/components/ui/FormField";
import { ApiError, api } from "@/lib/api";

// Figma 36:2254 contact form: Your Name, Email Address, Message.

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus(null);
    setFormError(null);
    const v: Record<string, string> = {};
    if (name.trim().length < 2) v.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) v.email = "Enter a valid email address.";
    if (message.trim().length < 5) v.message = "Enter a message.";
    setErrors(v);
    if (Object.keys(v).length) return;
    try {
      await api("/contact", { method: "POST", json: { name, email, message } });
      setStatus("Thank you. Our fit team will reply by email.");
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not send your message.");
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5 border border-line bg-white p-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField label="Your Name" error={errors.name}>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" />
        </FormField>
        <FormField label="Email Address" error={errors.email}>
          <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@domain.in" />
        </FormField>
      </div>
      <FormField label="Message" error={errors.message}>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can our fit team help you?"
          rows={4}
          className="border border-line p-[15px] font-sans text-[14px] font-normal text-ink placeholder:text-muted focus:border-ink focus:outline-none"
        />
      </FormField>
      {formError ? <p role="alert" className="font-sans text-[13px] text-red-700">{formError}</p> : null}
      {status ? <p role="status" className="font-sans text-[13px] text-charcoal">{status}</p> : null}
      <Button type="submit" className="self-start">Send Message</Button>
    </form>
  );
}
