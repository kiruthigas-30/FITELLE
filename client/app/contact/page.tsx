import Link from "next/link";
import ContactForm from "@/components/about/ContactForm";

export const metadata = { title: "Contact Us | FITELLE" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[896px] px-8 py-16">
      <h1 className="font-serif text-[40px] font-semibold text-ink">Contact Us</h1>
      <p className="mt-4 font-sans text-[15px] leading-[24px] text-charcoal">
        Questions about measuring, trouser lengths, or an existing order? Reach our fit support team.
      </p>
      <div className="mt-6 border border-dashed border-sand bg-stone p-5 font-sans text-[13px] leading-[22px] text-muted">
        PLACEHOLDER: Support Email: support@fitelle-placeholder.in. Additional studio address and hours from the Figma design are pending.
      </div>
      <div className="mt-8">
        <ContactForm />
      </div>
      <nav aria-label="Related pages" className="mt-8 flex flex-wrap gap-6 font-sans text-[13px] text-ink">
        <Link href="/faq" className="underline">FAQ</Link>
        <Link href="/measurement-guide" className="underline">Measurement Guide</Link>
        <Link href="/about" className="underline">About Us</Link>
      </nav>
    </div>
  );
}
