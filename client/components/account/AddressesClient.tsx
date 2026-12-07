"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormField, TextInput } from "@/components/ui/FormField";
import { ApiError, api } from "@/lib/api";

// New page: saved addresses. Field labels reuse the checkout form labels from Figma.

interface SavedAddress {
  _id: string;
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

const EMPTY = { fullName: "", phone: "", line1: "", city: "", state: "", pincode: "" };

const PHONE_RE = /^\+?[0-9 ]{10,15}$/;
const PIN_RE = /^[0-9]{6}$/;

function validateAddressForm(a: typeof EMPTY): Record<string, string> {
  const e: Record<string, string> = {};
  if (a.fullName.trim().length < 2) e.fullName = "Enter your full name.";
  if (!PHONE_RE.test(a.phone.trim())) e.phone = "Enter a valid phone number.";
  if (a.line1.trim().length < 5) e.line1 = "Enter your house or street address.";
  if (a.city.trim().length < 2) e.city = "Enter your city.";
  if (a.state.trim().length < 2) e.state = "Enter your state.";
  if (!PIN_RE.test(a.pincode.trim())) e.pincode = "Enter a 6-digit PIN code.";
  return e;
}

export default function AddressesClient() {
  const [items, setItems] = useState<SavedAddress[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    const d = await api<{ addresses: SavedAddress[] }>("/addresses");
    setItems(d.addresses);
  };

  useEffect(() => {
    load().catch(() => setFormError("Could not load addresses.")).finally(() => setLoaded(true));
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const localErrors = validateAddressForm(form);
    setErrors(localErrors);
    if (Object.keys(localErrors).length > 0) return;
    try {
      await api("/addresses", { method: "POST", json: form });
      setForm(EMPTY);
      setErrors({});
      await load();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        const map: Record<string, string> = {};
        err.errors?.forEach((x) => (map[x.field] = x.message));
        setErrors(map);
      } else {
        setFormError("Could not save the address.");
      }
    }
  };

  const remove = async (id: string) => {
    try {
      await api(`/addresses/${id}`, { method: "DELETE" });
      await load();
    } catch {
      setFormError("Could not delete the address.");
    }
  };

  const field = (key: keyof typeof EMPTY, label: string, placeholder: string) => (
    <FormField label={label} error={errors[key]}>
      <TextInput value={form[key]} placeholder={placeholder} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
    </FormField>
  );

  return (
    <div className="flex flex-col gap-10">
      <h2 className="font-serif text-[24px] font-medium text-ink">Saved Addresses</h2>
      {loaded && items.length === 0 ? <p className="font-sans text-[14px] text-muted">No saved addresses yet.</p> : null}
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((a) => (
          <li key={a._id} className="flex flex-col gap-2 border border-line p-5 font-sans text-[13px] text-charcoal">
            <p className="font-medium text-ink">{a.fullName}</p>
            <p>{a.line1}</p>
            <p>{a.city}, {a.state} {a.pincode}</p>
            <p>{a.phone}</p>
            <button type="button" onClick={() => remove(a._id)} className="mt-2 self-start text-muted underline hover:text-ink">Remove</button>
          </li>
        ))}
      </ul>

      <form onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-5 border border-line p-6 sm:grid-cols-2">
        <h3 className="font-serif text-[20px] text-ink sm:col-span-2">Add an address</h3>
        {field("fullName", "Full Name", "Full Name")}
        {field("phone", "Phone Number", "+91 98XXX XXXXX")}
        <div className="sm:col-span-2">{field("line1", "House / Street Address", "Apartment, building, street name")}</div>
        {field("city", "City", "Bengaluru")}
        {field("state", "State", "Karnataka")}
        {field("pincode", "PIN Code", "560038")}
        {formError ? <p role="alert" className="font-sans text-[13px] text-red-700 sm:col-span-2">{formError}</p> : null}
        <div className="sm:col-span-2">
          <Button type="submit">Save Address</Button>
        </div>
      </form>
    </div>
  );
}
