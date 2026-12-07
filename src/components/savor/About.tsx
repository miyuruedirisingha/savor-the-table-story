import { ChefHat, Leaf, Sparkles } from "lucide-react";

import { images, restaurantLocation } from "@/data/savor";
import { Reveal } from "./Reveal";

const features = [
  {
    icon: Leaf,
    title: "Fresh Ingredients",
    text: "Sourced daily from local farms and trusted growers across Sri Lanka.",
  },
  {
    icon: ChefHat,
    title: "Expert Chefs",
    text: "A kitchen team trained in classic technique and bold modern flavors.",
  },
  {
    icon: Sparkles,
    title: "Memorable Experiences",
    text: "Warm hospitality and a setting made for long, unhurried evenings.",
  },
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section-y scroll-mt-16">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-2 lg:gap-24">
        <Reveal className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="overflow-hidden rounded-2xl shadow-lift">
            <img
              src={images.about}
              alt="SAVOR's head chef carefully plating a dish with tweezers"
              loading="lazy"
              className="aspect-[4/5] w-full object-cover transition-transform duration-[1.5s] hover:scale-105"
            />
          </div>
          <div className="absolute -bottom-8 -right-4 rounded-xl border border-primary/30 bg-surface px-7 py-5 shadow-card sm:-right-8">
            <p className="font-display text-5xl text-primary">12+</p>
            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-muted-foreground">
              Years of craft
            </p>
          </div>
          <div
            className="absolute -left-4 -top-4 -z-10 size-32 rounded-2xl border border-primary/40 sm:-left-6 sm:-top-6"
            aria-hidden
          />
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow flex items-center gap-4">
              <span className="gold-rule" aria-hidden />
              Our Story
            </p>
            <h2 id="about-title" className="mt-5 text-4xl leading-[1.1] sm:text-5xl lg:text-6xl">
              A Taste of <em className="font-normal text-primary">Something Special</em>
            </h2>
            <p className="mt-7 text-lg leading-relaxed text-foreground/90">
              At SAVOR, we believe great food brings people together. Our restaurant combines fresh
              ingredients, creative cooking, and warm hospitality to create memorable dining
              experiences.
            </p>
            <p className="mt-5 leading-relaxed text-muted-foreground">
              What began as a small family kitchen in {restaurantLocation} has grown into a place
              where local flavors meet international cuisine. Every plate is cooked to order, every
              guest is welcomed like an old friend.
            </p>
          </Reveal>

          <ul className="mt-12 grid gap-8 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {features.map(({ icon: Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={i * 120}>
                <span className="flex size-12 items-center justify-center rounded-full border border-primary/40 text-primary">
                  <Icon className="size-5" strokeWidth={1.5} />
                </span>
                <h3 className="mt-4 text-2xl">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
