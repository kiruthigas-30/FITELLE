import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import ContactForm from "@/components/about/ContactForm";

export const metadata = { title: "About Us | FITELLE" };

// Figma 36:2120 "10. About Us". All text is copied from the Figma layers, with these
// exceptions: the mission and vision quotes are kept as shown (quote marks removed), and
// the contact email is the Figma placeholder address.

const VALUES = [
  "Comfort",
  "Confidence",
  "Personalization",
  "Calibrated Sizing",
  "Breathable Fabrics",
  "Effortless Movement",
];

const REASONS = [
  { title: "Personalized Fit Profiles", body: "Save and manage multiple profiles for different silhouettes and heel heights." },
  { title: "Custom Trouser Length", body: "Choose Ankle Length, Full Length, or your exact custom inseam." },
  { title: "Measurement Guidance", body: "Illustrated step-by-step instructions help you measure accurately at home." },
  { title: "Standard & Custom Fit Options", body: "Freedom to pick XS–XL standard sizing or custom-tailored dimensions." },
  { title: "Reusable Measurements", body: "Apply saved measurements across future orders in one click." },
  { title: "Customer Fit Feedback", body: "Post-delivery feedback refines your profile over time." },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-sandbg">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-8 py-20 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <h1 className="font-serif text-[40px] font-semibold leading-[52px] text-ink sm:text-[52px] sm:leading-[64px]">Designed Around You.</h1>
            <p className="font-sans text-[16px] leading-[26px] text-charcoal">
              Professional fashion should fit your body, your lifestyle and your confidence.
            </p>
          </div>
          <div className="flex aspect-[588/368] w-full items-center justify-center bg-stone p-4 sm:p-6">
            <div className="relative aspect-[512/286] w-full max-w-[512px] overflow-hidden border border-line">
              <Image
                src="/images/about-atelier.jpg"
                alt="FITELLE tailoring atelier"
                fill
                quality={100}
                sizes="(max-width: 640px) 100vw, 512px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-8 py-20 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <h2 className="font-serif text-[36px] font-medium text-ink">Our Story</h2>
          <p className="font-sans text-[15px] leading-[26px] text-charcoal">
            Many women experience difficulty finding formal clothing that fits their body proportions—especially around waist, hips, thighs, and trouser length. Too often, a pair of trousers that fits at the hip gaps at the waist, or requires repeated local alterations before it can be worn to an interview or boardroom.
          </p>
          <p className="font-sans text-[15px] leading-[26px] text-charcoal">
            FITELLE was created in India to improve this experience by offering calibrated standard sizing alongside guided, personalized-fit options tailored to your saved measurements.
          </p>
        </div>
        <div className="flex flex-col gap-6">
          <div className="border border-line bg-white p-6">
            <h3 className="font-serif text-[22px] font-medium text-ink">Our Mission</h3>
            <p className="mt-3 font-sans text-[15px] leading-[24px] text-charcoal">To make professional fashion more comfortable, confident and personalized for every woman.</p>
          </div>
          <div className="border border-line bg-white p-6">
            <h3 className="font-serif text-[22px] font-medium text-ink">Our Vision</h3>
            <p className="mt-3 font-sans text-[15px] leading-[24px] text-charcoal">To build a trusted women&apos;s formalwear brand where finding the right fit becomes easier.</p>
          </div>
        </div>
      </section>

      <section className="bg-stone">
        <div className="mx-auto max-w-[1280px] px-8 py-16">
          <h2 className="font-serif text-[36px] font-medium text-ink">Our Core Values</h2>
          <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((v) => (
              <li key={v} className="border border-line bg-white p-6 font-serif text-[20px] text-ink">{v}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-8 py-20">
        <h2 className="font-serif text-[36px] font-medium text-ink">Why Choose FITELLE?</h2>
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {REASONS.map((r) => (
            <div key={r.title} className="border border-line bg-white p-6">
              <h3 className="font-serif text-[20px] font-medium text-ink">{r.title}</h3>
              <p className="mt-3 font-sans text-[14px] leading-[22px] text-muted">{r.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 border border-line bg-sandbg p-10 text-center">
          <p className="font-serif text-[24px] text-ink">Our promise: a better fit, from the first order.</p>
          <p className="mt-2 font-sans text-[13px] text-muted">Brand promise line: placeholder, the exact Figma wording was not readable.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1280px] grid-cols-1 gap-12 px-8 pb-20 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <h2 className="font-serif text-[36px] font-medium text-ink">Contact &amp; Support</h2>
          <p className="font-sans text-[15px] leading-[24px] text-charcoal">
            Questions about measuring, trouser lengths, or an existing order? Reach our fit support team.
          </p>
          <p className="font-sans text-[14px] text-charcoal">Support Email: support@fitelle-placeholder.in (placeholder)</p>
          <div>
            <ButtonLink href="/faq" variant="outline">Help Center: View Measurement &amp; Order FAQ</ButtonLink>
          </div>
        </div>
        <ContactForm />
      </section>
    </>
  );
}
