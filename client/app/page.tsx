import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import ProductCard from "@/components/product/ProductCard";
import NewsletterForm from "@/components/home/NewsletterForm";
import { products } from "@/lib/data/products";

// Section 1 (Figma 36:37): hero banner, 12-column grid, 540px tall.
// Section 2 (36:53): personalized fit introduction with four cards.
// Section 3 (36:92): shop by category.
// Section 4 (36:137): featured products.
// Section 5 (36:229): How FITELLE Works, four steps.
// Section 6 (36:262): Smart Fit Features, six tiles.
// Sections 7 & 8 (36:303): Fit Confidence and Fit Feedback.
// Section 9 (36:317): brand story.
// Section 10 (36:329): newsletter.

const INTRO_CARDS = [
  { title: "Standard Size", body: "Choose from XS to XL when our calibrated Indian formalwear size chart already matches your frame." },
  { title: "Custom Fit", body: "Enter your waist, hip, thigh, inseam, and trouser length with our step-by-step measurement guide." },
  { title: "Save Your Fit Profile", body: "Store multiple profiles such as My Workwear Fit or My Formal Trouser Fit and edit them anytime." },
  { title: "Reuse Your Measurements", body: "Apply any saved Fit Profile across trousers, shirts, and blazers in one click on future orders." },
];

const CATEGORIES = [
  { title: "Formal Trousers", href: "/shop?category=formal-trousers", image: "/images/category-formal-trousers.jpg" },
  { title: "Office Shirts", href: "/shop?category=office-shirts", image: "/images/category-office-shirts.jpg" },
  { title: "Blazers", href: "/shop?category=blazers", image: "/images/category-blazers.jpg" },
  { title: "Professional Wear", href: "/shop", image: "/images/category-professional-wear.jpg" },
];

const STEPS = [
  { step: "STEP 1", title: "Explore Collection", body: "Browse formal trousers, office shirts, and blazers crafted for Indian workdays." },
  { step: "STEP 2", title: "Choose Standard Size or Custom Fit", body: "Pick a calibrated standard size or switch to Custom Fit on any garment." },
  { step: "STEP 3", title: "Enter and Review Measurements", body: "Follow our Measurement Guide to enter and confirm your exact dimensions." },
  { step: "STEP 4", title: "Wear with Confidence", body: "Receive formalwear tailored to your profile—no last-minute local alterations." },
];

const SMART_FIT_FEATURES = [
  { title: "Personalized Fit Profiles", body: "Create separate profiles for workwear trousers, relaxed weekends, or blazers." },
  { title: "Custom Trouser Length", body: "Select Ankle Length, Full Length, or specify your exact inseam in centimetres." },
  { title: "Slim, Regular and Relaxed Fit", body: "Choose the ease and leg silhouette that matches your comfort and office dress code." },
  { title: "Measurement Guide", body: "Clear visual illustrations and tape-placement instructions before you measure." },
  { title: "Saved Measurements", body: "Update your measurements anytime your proportions or preferences change." },
  { title: "Review and Validation Guidance", body: "Helpful prompts catch missing or unusual entries before your order is placed." },
];

export default function HomePage() {
  return (
    <>
      {/* Section 1: Hero banner */}
      <section className="bg-sandbg">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-center gap-6 px-6 py-24 sm:px-12 lg:col-span-5 lg:px-12 lg:py-32">
            <h1 className="font-serif text-[40px] font-semibold leading-[1.15] tracking-[-0.5px] text-ink sm:text-[56px] sm:leading-[64px]">
              Fashion That
              <br />
              Fits You.
            </h1>
            <p className="max-w-[560px] font-sans text-[16px] leading-[26px] text-charcoal">
              Discover professional wear designed around your measurements, your comfort and your confidence.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <ButtonLink href="/shop">Explore Collection</ButtonLink>
              <ButtonLink href="/smart-fit" variant="outline">Create Your Fit Profile</ButtonLink>
            </div>
          </div>
          <div className="relative h-[360px] overflow-hidden bg-stone sm:h-[480px] lg:col-span-7 lg:h-[540px]">
            <Image
              src="/images/hero-home.jpg"
              alt="Confident Indian working woman wearing tailored charcoal formal trousers and ivory silk office shirt"
              fill
              priority
              quality={100}
              sizes="(max-width: 1024px) 100vw, 747px"
              className="object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Personalized fit introduction */}
      <section className="mx-auto max-w-[1280px] px-8 py-20">
        <div className="max-w-[768px]">
          <h2 className="font-serif text-[36px] font-medium leading-[44px] text-ink">
            Your Body. Your Measurements. Your Perfect Fit.
          </h2>
          <p className="mt-4 font-sans text-[16px] leading-[26px] text-charcoal">
            Standard sizing forces your body to adapt to fixed averages. FITELLE lets you shop standard sizes or enter your own guided measurements once, save them to a Fit Profile, and order tailored formalwear built around your proportions.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {INTRO_CARDS.map((card) => (
            <div key={card.title} className="border border-line bg-white p-6">
              <h3 className="font-serif text-[20px] font-medium leading-[28px] text-ink">{card.title}</h3>
              <p className="mt-3 font-sans text-[14px] leading-[22px] text-muted">{card.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-10">
          <ButtonLink href="/measurement-guide" variant="outline">Read the Measurement Guide</ButtonLink>
        </div>
      </section>

      {/* Section 3: Shop by category */}
      <section className="mx-auto max-w-[1280px] px-8 pb-20">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-serif text-[36px] font-medium leading-[44px] text-ink">Shop by Category</h2>
          <ButtonLink href="/shop" variant="outline">View All</ButtonLink>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link key={cat.title} href={cat.href} className="group flex flex-col border border-line bg-white">
              <div className="relative aspect-[284/379] overflow-hidden bg-stone">
                <Image
                  src={cat.image}
                  alt={cat.title}
                  fill
                  quality={100}
                  sizes="(max-width: 640px) 382px, (max-width: 1024px) 50vw, 284px"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between p-5">
                <h3 className="font-serif text-[20px] font-medium text-ink">{cat.title}</h3>
                <span aria-hidden className="font-sans text-ink group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 4: Featured products */}
      <section className="mx-auto max-w-[1280px] px-8 pb-20">
        <div className="flex flex-col gap-2">
          <h2 className="font-serif text-[36px] font-medium leading-[44px] text-ink">Featured Products</h2>
          <p className="font-sans text-[16px] leading-[22px] text-muted">
            Tailored for workdays, from office shirts to structured blazers.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      {/* Section 5: How FITELLE works */}
      <section className="bg-stone">
        <div className="mx-auto max-w-[1280px] px-8 py-20">
          <h2 className="font-serif text-[36px] font-medium leading-[44px] text-ink">How FITELLE Works</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {STEPS.map((s) => (
              <div key={s.step} className="border border-line bg-white p-6">
                <p className="font-sans text-[13px] font-medium uppercase tracking-[0.6px] text-muted">{s.step}</p>
                <h3 className="mt-3 font-serif text-[20px] font-medium text-ink">{s.title}</h3>
                <p className="mt-3 font-sans text-[14px] leading-[22px] text-muted">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Smart Fit features */}
      <section className="mx-auto max-w-[1280px] px-8 py-20">
        <h2 className="font-serif text-[36px] font-medium leading-[44px] text-ink">Built Around Personal Fit</h2>
        <p className="mt-4 max-w-[640px] font-sans text-[16px] leading-[26px] text-charcoal">
          Every FITELLE garment is supported by tools that put you in control of your measurements and silhouette preferences.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {SMART_FIT_FEATURES.map((f) => (
            <div key={f.title} className="border border-line bg-white p-6">
              <h3 className="font-serif text-[20px] font-medium text-ink">{f.title}</h3>
              <p className="mt-3 font-sans text-[14px] leading-[22px] text-muted">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sections 7 & 8: Fit confidence and feedback */}
      <section className="mx-auto grid max-w-[1280px] grid-cols-1 gap-6 px-8 pb-20 lg:grid-cols-2">
        <div className="border border-line bg-white p-8">
          <h2 className="font-serif text-[28px] font-medium leading-[34px] text-ink">The Right Fit Makes All the Difference.</h2>
          <p className="mt-4 font-sans text-[14px] leading-[22px] text-muted">
            Off-the-rack formalwear often gaps at the waist, pulls across the hip or thigh, or drags past the heel. FITELLE gives you choice: select standard sizing when it works for you, or customize key trouser and top dimensions so every piece feels composed from morning commute to evening meetings.
          </p>
        </div>
        <div className="border border-line bg-white p-8">
          <h2 className="font-serif text-[28px] font-medium leading-[34px] text-ink">Continuous Fit Feedback</h2>
          <p className="mt-4 font-sans text-[14px] leading-[22px] text-muted">
            After your order arrives, share quick feedback in your account on waist, hip, thigh, and trouser length comfort. Your feedback helps you refine your saved Fit Profile for every future purchase.
          </p>
          <div className="mt-6">
            <ButtonLink href="/account/fit-feedback" variant="outline">Explore Fit Feedback in My Account</ButtonLink>
          </div>
        </div>
      </section>

      {/* Section 9: Brand story */}
      <section className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-8 pb-20 lg:grid-cols-2">
        <div className="flex h-[360px] items-center justify-center bg-stone p-4 sm:p-6">
          <div className="relative aspect-[512/286] w-full max-w-[512px] overflow-hidden border border-line">
            <Image
              src="/images/about-atelier.jpg"
              alt="FITELLE tailoring atelier table with fabric swatches and measuring tape"
              fill
              quality={100}
              sizes="(max-width: 640px) 100vw, 512px"
              className="object-cover"
            />
          </div>
        </div>
        <div>
          <h2 className="font-serif text-[36px] font-medium leading-[44px] text-ink">More Than Fashion. A Better Fit Experience.</h2>
          <p className="mt-4 font-sans text-[16px] leading-[26px] text-charcoal">
            FITELLE was founded in India with a clear purpose: working women deserve formalwear that respects real proportions, breathable fabrics, and effortless daily movement.
          </p>
          <div className="mt-6">
            <ButtonLink href="/about" variant="outline">Read Our Story</ButtonLink>
          </div>
        </div>
      </section>

      {/* Section 10: Newsletter */}
      <section className="bg-sandbg">
        <NewsletterForm />
      </section>
    </>
  );
}
