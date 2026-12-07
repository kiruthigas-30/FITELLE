"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormField, TextInput } from "@/components/ui/FormField";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  SILHOUETTES,
  TROUSER_LENGTHS,
  cmToInches,
  inchesToCm,
  validateFitProfile,
  type Silhouette,
  type TrouserLength,
} from "@/lib/fit/fitRules";

// Figma 36:1008 "4. Smart Fit Profile" and its saved-profiles bar.
// Field helper text and the sample values (74, 98, 56, 76, 102) are from Figma.

interface FitProfile {
  _id: string;
  name: string;
  label?: string;
  waist: number;
  hip: number;
  thigh: number;
  inseam: number;
  trouserLength: number;
  silhouette: Silhouette;
  preferredHem: TrouserLength;
  notes?: string;
  updatedAt: string;
}

interface FormState {
  name: string;
  label: string;
  waist: string;
  hip: string;
  thigh: string;
  inseam: string;
  trouserLength: string;
  silhouette: Silhouette;
  preferredHem: TrouserLength;
  notes: string;
}

const EMPTY_FORM: FormState = {
  name: "",
  label: "",
  waist: "",
  hip: "",
  thigh: "",
  inseam: "",
  trouserLength: "",
  silhouette: "Regular",
  preferredHem: "Full Length",
  notes: "",
};

// Helper text copied from the Figma measurement fields.
const HELPERS = {
  waist: "Narrowest part of your natural waist.",
  hip: "Fullest part of your hips, tape parallel to floor.",
  thigh: "Around the fullest part of your upper thigh.",
  inseam: "From inner thigh down to your ankle bone.",
  trouserLength: "From your natural waist along the outer leg to your preferred hem.",
};

export default function FitProfileClient() {
  const { user, loading } = useAuth();
  const [profiles, setProfiles] = useState<FitProfile[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadProfiles = async () => {
    const data = await api<{ profiles: FitProfile[] }>("/fit-profiles");
    setProfiles(data.profiles);
  };

  useEffect(() => {
    if (user) loadProfiles().catch(() => setFormError("Could not load your Fit Profiles."));
  }, [user]);

  if (loading) return <Shell><p className="font-sans text-[14px] text-muted">Loading…</p></Shell>;

  if (!user) {
    return (
      <Shell>
        <div className="border border-line p-8">
          <h2 className="font-serif text-[24px] text-ink">Sign in to save your Fit Profile</h2>
          <p className="mt-3 font-sans text-[14px] text-muted">
            Fit Profiles are saved to your account so you can reuse them on future orders.
          </p>
          <div className="mt-6">
            <Link href="/auth?next=/smart-fit" className="inline-flex border border-ink bg-ink px-[25px] py-[15px] font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-white">
              Sign In
            </Link>
          </div>
        </div>
      </Shell>
    );
  }

  const toDisplay = (cm: number) => (unit === "cm" ? String(cm) : String(cmToInches(cm)));

  const startEdit = (p: FitProfile) => {
    setEditingId(p._id);
    setErrors({});
    setSaved(null);
    setForm({
      name: p.name,
      label: p.label ?? "",
      waist: toDisplay(p.waist),
      hip: toDisplay(p.hip),
      thigh: toDisplay(p.thigh),
      inseam: toDisplay(p.inseam),
      trouserLength: toDisplay(p.trouserLength),
      silhouette: p.silhouette,
      preferredHem: p.preferredHem,
      notes: p.notes ?? "",
    });
  };

  const reset = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormError(null);
  };

  const toCm = (value: string): number => {
    const n = Number(value);
    if (value.trim() === "" || Number.isNaN(n)) return NaN;
    return unit === "cm" ? n : inchesToCm(n);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setSaved(null);

    const payload = {
      name: form.name.trim(),
      label: form.label.trim() || undefined,
      waist: toCm(form.waist),
      hip: toCm(form.hip),
      thigh: toCm(form.thigh),
      inseam: toCm(form.inseam),
      trouserLength: toCm(form.trouserLength),
      silhouette: form.silhouette,
      preferredHem: form.preferredHem,
      notes: form.notes.trim() || undefined,
    };

    const validation = validateFitProfile(payload);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setBusy(true);
    try {
      if (editingId) {
        await api(`/fit-profiles/${editingId}`, { method: "PUT", json: payload });
        setSaved("Fit Profile updated.");
      } else {
        await api("/fit-profiles", { method: "POST", json: payload });
        setSaved("Fit Profile saved.");
      }
      await loadProfiles();
      reset();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        const map: Record<string, string> = {};
        err.errors?.forEach((x) => (map[x.field] = x.message));
        setErrors(map);
      } else {
        setFormError("Could not save. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this Fit Profile?")) return;
    try {
      await api(`/fit-profiles/${id}`, { method: "DELETE" });
      if (editingId === id) reset();
      await loadProfiles();
    } catch {
      setFormError("Could not delete the Fit Profile.");
    }
  };

  const set = (key: keyof FormState) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
  const unitLabel = unit;

  return (
    <Shell>
      <div className="flex flex-col gap-10">
        {/* Saved fit profiles bar */}
        <section aria-label="Your saved Fit Profiles" className="flex flex-col gap-4">
          <h2 className="font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-muted">Your Saved Fit Profiles</h2>
          {profiles.length === 0 ? (
            <p className="font-sans text-[14px] text-muted">No Fit Profiles saved yet.</p>
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {profiles.map((p) => (
                <li key={p._id} className={`flex flex-col gap-3 border p-5 ${editingId === p._id ? "border-ink" : "border-line"}`}>
                  <div>
                    <p className="font-serif text-[20px] text-ink">{p.name}</p>
                    <p className="font-sans text-[13px] text-muted">
                      Waist {p.waist} cm • Hip {p.hip} cm • Inseam {p.inseam} cm
                    </p>
                  </div>
                  <div className="mt-auto flex gap-4 font-sans text-[13px]">
                    <button type="button" onClick={() => startEdit(p)} className="text-ink underline">Edit</button>
                    <button type="button" onClick={() => remove(p._id)} className="text-muted underline hover:text-ink">Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_483px]">
          {/* Form */}
          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6 border border-line p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif text-[28px] font-medium text-ink">{editingId ? "Edit Fit Profile" : "Create Fit Profile"}</h2>
              <div role="group" aria-label="Measurement unit" className="flex border border-ink">
                {(["cm", "in"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    aria-pressed={unit === u}
                    onClick={() => setUnit(u)}
                    className={`h-8 px-4 font-sans text-[12px] font-medium ${unit === u ? "bg-ink text-white" : "text-ink"}`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <FormField label="Fit Profile Name *" error={errors.name}>
                <TextInput value={form.name} onChange={(e) => set("name")(e.target.value)} placeholder="My Workwear Fit" />
              </FormField>
              <FormField label="Profile Label" error={errors.label} hint="Optional">
                <TextInput value={form.label} onChange={(e) => set("label")(e.target.value)} placeholder="Office Trousers & Blazers" />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <MeasurementField label={`Waist (${unitLabel}) *`} helper={HELPERS.waist} value={form.waist} onChange={set("waist")} error={errors.waist} />
              <MeasurementField label={`Hip (${unitLabel}) *`} helper={HELPERS.hip} value={form.hip} onChange={set("hip")} error={errors.hip} />
              <MeasurementField label={`Thigh (${unitLabel}) *`} helper={HELPERS.thigh} value={form.thigh} onChange={set("thigh")} error={errors.thigh} />
              <MeasurementField label={`Inseam (${unitLabel}) *`} helper={HELPERS.inseam} value={form.inseam} onChange={set("inseam")} error={errors.inseam} />
              <div className="sm:col-span-2">
                <MeasurementField label={`Trouser Length (${unitLabel}) *`} helper={HELPERS.trouserLength} value={form.trouserLength} onChange={set("trouserLength")} error={errors.trouserLength} />
              </div>
            </div>

            <fieldset className="flex flex-col gap-3">
              <legend className="font-sans text-[13px] font-medium text-ink">Preferred Silhouette</legend>
              <div className="flex flex-wrap gap-2">
                {SILHOUETTES.map((s) => (
                  <ChipButton key={s} active={form.silhouette === s} onClick={() => setForm((f) => ({ ...f, silhouette: s }))}>{s}</ChipButton>
                ))}
              </div>
              {errors.silhouette ? <p role="alert" className="text-[12px] text-red-700">{errors.silhouette}</p> : null}
            </fieldset>

            <fieldset className="flex flex-col gap-3">
              <legend className="font-sans text-[13px] font-medium text-ink">Preferred Trouser Length</legend>
              <div className="flex flex-wrap gap-2">
                {TROUSER_LENGTHS.map((t) => (
                  <ChipButton key={t} active={form.preferredHem === t} onClick={() => setForm((f) => ({ ...f, preferredHem: t }))}>{t}</ChipButton>
                ))}
              </div>
            </fieldset>

            <FormField label="Optional Notes" error={errors.notes}>
              <textarea
                value={form.notes}
                onChange={(e) => set("notes")(e.target.value)}
                placeholder="e.g. Prefer extra room around knees, wear with 2-inch block heels."
                rows={3}
                className="w-full border border-line bg-white p-[15px] font-sans text-[14px] font-normal text-ink placeholder:text-muted focus:border-ink focus:outline-none"
              />
            </FormField>

            {formError ? <p role="alert" className="font-sans text-[13px] text-red-700">{formError}</p> : null}
            {saved ? <p role="status" className="font-sans text-[13px] text-charcoal">{saved}</p> : null}

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={busy}>{busy ? "Saving…" : editingId ? "Save Changes" : "Save Fit Profile"}</Button>
              {editingId ? <Button type="button" variant="outline" onClick={reset}>Cancel</Button> : null}
            </div>
          </form>

          {/* Visual guide */}
          <aside className="flex flex-col gap-4">
            <h2 className="font-serif text-[24px] font-medium text-ink">Where to Measure</h2>
            <div className="relative aspect-[382/512] w-full max-w-[382px] overflow-hidden border border-line bg-stone">
              <Image
                src="/images/measurement-guide.jpg"
                alt="Body measurement placement guide for waist, hip, thigh, inseam, and trouser length"
                fill
                quality={100}
                sizes="(max-width: 640px) 100vw, 382px"
                className="object-cover"
              />
            </div>
            <p className="font-sans text-[13px] leading-[20px] text-muted">
              Stand upright in fitted innerwear with a flexible measuring tape held comfortably—never pulled tight.{" "}
              <Link href="/measurement-guide" className="text-ink underline">Read full step-by-step guide.</Link>
            </p>
          </aside>
        </div>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1280px] px-8 py-12">
      <h1 className="font-serif text-[40px] font-semibold leading-[52px] text-ink">Smart Fit Profile</h1>
      <div className="mt-10">{children}</div>
    </div>
  );
}

function MeasurementField({
  label,
  helper,
  value,
  onChange,
  error,
}: {
  label: string;
  helper: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  return (
    <FormField label={label} error={error} hint={helper}>
      <TextInput
        type="number"
        inputMode="decimal"
        step="0.1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="0"
      />
    </FormField>
  );
}

function ChipButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`h-10 border px-4 font-sans text-[13px] font-medium ${
        active ? "border-ink bg-ink text-white" : "border-line bg-white text-charcoal hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}
