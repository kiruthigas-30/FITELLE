import { Suspense } from "react";
import AuthClient from "@/components/auth/AuthClient";

export const metadata = { title: "Register | FITELLE" };

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1280px] px-8 py-16 font-sans text-[14px] text-muted">Loading…</div>}>
      <AuthClient initialMode="register" />
    </Suspense>
  );
}
