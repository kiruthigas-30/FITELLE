import Link from "next/link";

// Labels copied from Figma node 36:344 (Global Footer).
const SHOP_LINKS = [
  { label: "Shop All", href: "/shop" },
  { label: "Custom Fit", href: "/smart-fit" },
  { label: "Measurement Guide", href: "/measurement-guide" },
  { label: "About Us", href: "/about" },
];

const SUPPORT_LINKS = [
  { label: "Contact Us", href: "/contact" },
  { label: "FAQ", href: "/faq" },
  { label: "Shipping and Returns", href: "/shipping-returns" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms and Conditions", href: "/terms" },
];

const SOCIAL_LINKS = [
  { label: "Instagram" },
  { label: "LinkedIn" },
  { label: "Pinterest" },
];

export default function Footer() {
  return (
    <footer className="bg-ink px-8 py-14">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
        <div className="flex flex-col gap-3">
          <p className="font-serif text-[26px] font-medium tracking-[0.65px] text-white">FITELLE</p>
          <p className="font-sans text-[12px] leading-[18px] tracking-[0.15px] text-sand">
            Fashion That Fits You.
          </p>
          <p className="font-sans text-[12px] leading-[18px] tracking-[0.15px] text-sand">
            Personalized-fit women&apos;s formalwear crafted for Indian professionals.
          </p>
        </div>

        <FooterColumn title="SHOP & FIT" links={SHOP_LINKS} />
        <FooterColumn title="SUPPORT & POLICIES" links={SUPPORT_LINKS} />

        <div className="flex flex-col gap-3">
          <h4 className="font-sans text-[13px] font-medium uppercase tracking-[0.65px] text-white">CONNECT</h4>
          <div className="flex flex-wrap gap-4">
            {SOCIAL_LINKS.map((item) => (
              <span
                key={item.label}
                title="Social profile URL pending"
                className="font-sans text-[12px] tracking-[0.15px] text-sand"
              >
                {item.label}
              </span>
            ))}
          </div>
          <p className="pt-2 font-sans text-[12px] tracking-[0.15px] text-sand">
            © 2026 FITELLE India. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div className="flex flex-col gap-3">
      <h4 className="font-sans text-[13px] font-medium uppercase tracking-[0.65px] text-white">{title}</h4>
      <ul className="flex flex-col gap-3">
        {links.map((item) => (
          <li key={item.label}>
            <Link href={item.href} className="font-sans text-[12px] tracking-[0.15px] text-sand hover:text-white">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
