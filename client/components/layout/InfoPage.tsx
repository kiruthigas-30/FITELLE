import Link from "next/link";

/**
 * Footer information pages (FAQ, Shipping and Returns, Privacy Policy,
 * Terms and Conditions). The Figma file lists these links in the footer but has
 * no frames for their content, so the body is a labelled placeholder.
 */
export default function InfoPage({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-[896px] px-8 py-16">
      <h1 className="font-serif text-[40px] font-semibold text-ink">{title}</h1>
      <div className="mt-8 border border-dashed border-sand bg-stone p-8 font-sans text-[14px] leading-[24px] text-muted">
        PLACEHOLDER: {title} content. The Figma file links to this page in the footer but does not include its design or text. Provide the approved copy to replace this placeholder.
      </div>
      <nav aria-label="Related pages" className="mt-8 flex flex-wrap gap-6 font-sans text-[13px] text-ink">
        <Link href="/" className="underline">Back to Home</Link>
        <Link href="/shop" className="underline">Shop Collection</Link>
        <Link href="/contact" className="underline">Contact Us</Link>
      </nav>
    </div>
  );
}
