import { contactInfo, navItems, openingHours, restaurantLocation } from "@/data/savor";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";

export function Footer() {
  return (
    <footer className="border-t border-border bg-overlay">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.4fr_1fr_1.2fr_1.2fr] lg:py-20">
        <div>
          <Logo />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-muted-foreground">
            A modern international restaurant in {restaurantLocation}, serving local and world
            flavors with fresh ingredients and warm hospitality.
          </p>
          <SocialLinks className="mt-6" />
        </div>

        <nav aria-label="Footer">
          <h2 className="eyebrow">Explore</h2>
          <ul className="mt-6 space-y-3">
            {[...navItems, { id: "reservation", label: "Book a Table" }].map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="eyebrow">Opening Hours</h2>
          <ul className="mt-6 space-y-4">
            {openingHours.map((h) => (
              <li key={h.days} className="text-sm">
                <span className="block text-foreground">{h.days}</span>
                <span className="text-muted-foreground">{h.hours}</span>
              </li>
            ))}
          </ul>
        </div>

        <address className="not-italic">
          <h2 className="eyebrow">Contact</h2>
          <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
            <li>{contactInfo.address}</li>
            <li>
              <a href={contactInfo.phoneHref} className="transition-colors hover:text-primary">
                {contactInfo.phone}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${contactInfo.email}`}
                className="break-all transition-colors hover:text-primary"
              >
                {contactInfo.email}
              </a>
            </li>
          </ul>
        </address>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-5 py-6 text-center text-xs tracking-wide text-muted-foreground sm:px-8">
          © 2026 SAVOR Restaurant. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
