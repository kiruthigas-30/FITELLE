import type { InputHTMLAttributes, ReactNode } from "react";

/** Label above input, matching the Figma "Label" + "Input" structure (label 16px, input 45px tall). */
export function FormField({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2 font-sans text-[13px] font-medium text-ink">
      {label}
      {children}
      {hint && !error ? <span className="font-normal text-muted text-[12px]">{hint}</span> : null}
      {error ? <span role="alert" className="font-normal text-[12px] text-red-700">{error}</span> : null}
    </label>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`h-[45px] w-full border border-line bg-white px-[15px] font-sans text-[14px] font-normal text-ink placeholder:text-muted focus:border-ink focus:outline-none ${props.className ?? ""}`}
    />
  );
}
