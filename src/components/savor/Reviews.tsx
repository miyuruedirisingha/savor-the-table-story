import { Quote, Star } from "lucide-react";

import { reviews } from "@/data/savor";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .replace(/[^A-Z]/gi, "")
    .toUpperCase();
}

export function Reviews() {
  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="section-y scroll-mt-16 bg-surface/40"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="reviews-title" eyebrow="Testimonials" title="What Our Guests Say" />
        <ul className="mt-16 grid gap-7 md:grid-cols-3">
          {reviews.map((r, i) => (
            <Reveal as="li" key={r.name} delay={i * 120}>
              <figure className="group relative flex h-full flex-col rounded-2xl border border-border bg-background p-8 shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/40">
                <Quote
                  className="absolute right-7 top-7 size-10 text-primary/20 transition-colors group-hover:text-primary/40"
                  aria-hidden
                />
                <div
                  className="flex gap-1 text-primary"
                  role="img"
                  aria-label="Rated 5 out of 5 stars"
                >
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className="size-4 fill-current" aria-hidden />
                  ))}
                </div>
                <blockquote className="mt-6 flex-1 font-display text-2xl leading-snug text-foreground/95">
                  “{r.quote}”
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4 border-t border-border pt-6">
                  <span className="flex size-12 items-center justify-center rounded-full border border-primary/50 bg-surface font-display text-lg font-semibold text-primary">
                    {initials(r.name)}
                  </span>
                  <span>
                    <span className="block font-normal text-foreground">{r.name}</span>
                    <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      Verified guest
                    </span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
