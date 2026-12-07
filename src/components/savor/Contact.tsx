import { Clock, Mail, MapPin, Phone } from "lucide-react";

import { contactInfo, openingHours, restaurantLocation } from "@/data/savor";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const cards = [
  { icon: MapPin, title: "Address", lines: [contactInfo.address], href: contactInfo.mapsUrl },
  { icon: Phone, title: "Phone", lines: [contactInfo.phone], href: contactInfo.phoneHref },
  { icon: Mail, title: "Email", lines: [contactInfo.email], href: `mailto:${contactInfo.email}` },
  { icon: Clock, title: "Opening Hours", lines: openingHours.flatMap((h) => [h.days, h.hours]) },
];

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="section-y scroll-mt-16 bg-surface/40"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="contact-title"
          eyebrow="Find Us"
          title="Visit Us"
          description={`Visit us in ${restaurantLocation} — we'd love to welcome you.`}
        />

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ icon: Icon, title, lines, href }, i) => {
            const body = (
              <>
                <span className="flex size-12 items-center justify-center rounded-full border border-primary/40 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-5" strokeWidth={1.5} aria-hidden />
                </span>
                <h3 className="mt-5 text-2xl">{title}</h3>
                {lines.map((l) => (
                  <p
                    key={l}
                    className="mt-2 break-words text-sm leading-relaxed text-muted-foreground"
                  >
                    {l}
                  </p>
                ))}
              </>
            );
            const cls =
              "group block h-full rounded-2xl border border-border bg-background p-7 shadow-card transition-all duration-500 hover:-translate-y-1 hover:border-primary/40";
            return (
              <Reveal as="li" key={title} delay={i * 90}>
                {href ? (
                  <a
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className={cls}
                  >
                    {body}
                  </a>
                ) : (
                  <div className={cls}>{body}</div>
                )}
              </Reveal>
            );
          })}
        </ul>

        <Reveal className="relative mt-10 min-h-[22rem] overflow-hidden rounded-2xl border border-border">
          <iframe
            title={`Map showing SAVOR at ${contactInfo.address}`}
            src={contactInfo.mapsEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 size-full grayscale invert-[0.9] hue-rotate-180 contrast-[0.9]"
          />
          <a
            href={contactInfo.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-background/90 px-4 py-2 text-xs uppercase tracking-[0.18em] text-primary shadow-card backdrop-blur transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <MapPin className="size-4" aria-hidden /> Open in Google Maps
          </a>
        </Reveal>
      </div>
    </section>
  );
}
