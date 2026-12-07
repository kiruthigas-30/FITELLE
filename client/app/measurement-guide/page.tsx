import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = { title: "Measurement Guide | FITELLE" };

// Figma 36:1253 "5. Measurement Guide". All text below is copied from the Figma layers.
const MEASUREMENTS = [
  {
    title: "Waist",
    body: "Wrap the tape around the narrowest part of your natural waistline, just above your belly button.",
    avoid: "Avoid: Sucking in your stomach or measuring over thick waistbands.",
  },
  {
    title: "Hip",
    body: "Stand with feet together and measure around the fullest part of your hips, keeping the tape parallel to the floor.",
    avoid: "Avoid: Letting the tape dip at the back or pulling tightly.",
  },
  {
    title: "Thigh",
    body: "Measure horizontally around the fullest part of your upper thigh, roughly 2–3 cm below the crotch.",
    avoid: "Avoid: Bending your knee while taking the circumference.",
  },
  {
    title: "Inseam",
    body: "Measure straight down the inside of your leg from the top inner thigh to your ankle bone.",
    tip: "Tip: Ask someone for help when measuring inseam so you can stand straight.",
  },
  {
    title: "Trouser Length",
    body: "Measure along the outside of your leg from your natural waist down to where you want your trouser hem to rest (ankle bone for Ankle Length, or mid-heel for Full Length).",
    tip: "Tip: Wear the heel height you normally pair with office trousers when checking length.",
  },
];

const TIPS = [
  "Wear fitted innerwear and stand upright.",
  "Keep the tape snug but never pulled tight.",
  "Measure over bare skin or thin innerwear, not thick waistbands.",
  "Take each measurement twice and use the same value both times.",
  "Save your numbers as a Fit Profile so you can reuse them.",
];

const FAQS = [
  {
    q: "Summary text not readable in the Figma metadata",
    a: "Placeholder: answer pending the original Figma text.",
  },
  {
    q: "Summary text not readable in the Figma metadata",
    a: "Placeholder: answer pending the original Figma text.",
  },
  {
    q: "Summary text not readable in the Figma metadata",
    a: "Placeholder: answer pending the original Figma text.",
  },
];

export default function MeasurementGuidePage() {
  return (
    <>
      {/* Hero: "Find Your Measurements. Find Your Fit." */}
      <section className="bg-sandbg">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-8 py-20 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <h1 className="font-serif text-[40px] font-semibold leading-[52px] text-ink sm:text-[52px] sm:leading-[64px]">
              Find Your Measurements. Find Your Fit.
            </h1>
            <p className="font-sans text-[16px] leading-[26px] text-charcoal">
              Clear visual illustrations and tape-placement instructions before you measure. Measurements are entered and confirmed by you. FITELLE does not measure your body automatically.
            </p>
            <div>
              <ButtonLink href="/smart-fit">Create Your Fit Profile</ButtonLink>
            </div>
          </div>
          <div className="relative mx-auto aspect-[382/512] w-full max-w-[382px] overflow-hidden border border-line bg-stone">
            <Image
              src="/images/measurement-guide.jpg"
              alt="FITELLE measurement guide illustration"
              fill
              quality={100}
              sizes="(max-width: 640px) 100vw, 382px"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Five measurement cards */}
      <section className="mx-auto max-w-[1280px] px-8 py-20">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {MEASUREMENTS.map((m) => (
            <article key={m.title} className="flex flex-col gap-3 border border-line p-6">
              <h2 className="font-serif text-[22px] font-medium text-ink">{m.title}</h2>
              <p className="font-sans text-[14px] leading-[22px] text-charcoal">{m.body}</p>
              {"avoid" in m ? <p className="font-sans text-[13px] leading-[20px] text-muted">{m.avoid}</p> : null}
              {"tip" in m ? <p className="font-sans text-[13px] leading-[20px] text-muted">{m.tip}</p> : null}
            </article>
          ))}
        </div>
      </section>

      {/* Essential measurement tips */}
      <section className="bg-stone">
        <div className="mx-auto max-w-[1280px] px-8 py-16">
          <h2 className="font-serif text-[32px] font-medium text-ink">Essential Measurement Tips</h2>
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {TIPS.map((t) => (
              <li key={t} className="border border-line bg-white p-5 font-sans text-[13px] leading-[20px] text-charcoal">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ: Figma FAQ answers are the validation-guidance text; questions not readable */}
      <section className="mx-auto max-w-[896px] px-8 py-20">
        <h2 className="font-serif text-[32px] font-medium text-ink">Frequently Asked Questions</h2>
        <div className="mt-8 flex flex-col divide-y divide-line border-y border-line">
          {FAQS.map((item, i) => (
            <details key={i} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-serif text-[18px] text-ink">
                {item.q}
                <span aria-hidden className="font-sans text-ink group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-3 font-sans text-[14px] leading-[22px] text-muted">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 font-sans text-[13px] text-muted">
          Our Fit Profile page includes validation prompts to flag unusual numbers, and you can always review and edit your measurements before placing an order.
        </p>
      </section>

      {/* Bottom CTA */}
      <section className="bg-ink">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-6 px-8 py-16 text-center">
          <h2 className="font-serif text-[32px] font-medium text-white">Ready to Create Your Fit Profile?</h2>
          <Link href="/smart-fit" className="inline-flex border border-white bg-white px-[25px] py-[15px] font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-ink">
            Create Your Fit Profile
          </Link>
        </div>
      </section>
    </>
  );
}
