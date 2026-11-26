import { useState } from "react";

import { filterMenu, menuCategories, menuItems, type MenuItem } from "@/data/savor";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

function MenuCard({ item, index }: { item: MenuItem; index: number }) {
  return (
    <article
      className="group flex animate-fade-up flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-lift"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          className="size-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div
          className="absolute inset-0 bg-card-image opacity-70 transition-opacity duration-500 group-hover:opacity-100"
          aria-hidden
        />
        <span className="absolute left-4 top-4 rounded-full border border-primary/40 bg-background/70 px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.2em] text-primary backdrop-blur-sm">
          {item.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-2xl leading-tight text-foreground transition-colors group-hover:text-primary">
            {item.name}
          </h3>
          <p className="shrink-0 font-display text-2xl font-semibold text-primary">
            ${item.price.toFixed(2)}
          </p>
        </div>
        <span className="my-4 h-px w-full bg-border" aria-hidden />
        <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
      </div>
    </article>
  );
}

export function MenuSection() {
  const [category, setCategory] = useState<(typeof menuCategories)[number]>("All");
  const visible = filterMenu(menuItems, category);

  return (
    <section
      id="menu"
      aria-labelledby="menu-title"
      className="section-y scroll-mt-16 bg-surface/40"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="menu-title"
          eyebrow="Our Menu"
          title="Explore Our Menu"
          description="Discover delicious dishes prepared with fresh ingredients and exceptional attention to detail."
        />

        <Reveal className="mt-12 flex justify-center">
          <div
            role="group"
            aria-label="Filter menu by category"
            className="flex max-w-full gap-2 overflow-x-auto rounded-full border border-border bg-background/60 p-1.5"
          >
            {menuCategories.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                className={cn(
                  "shrink-0 rounded-full px-5 py-2.5 text-xs font-medium uppercase tracking-[0.15em] transition-all duration-300",
                  category === c
                    ? "bg-primary text-primary-foreground shadow-gold"
                    : "text-muted-foreground hover:text-primary",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </Reveal>

        <div
          key={category}
          className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3"
          aria-live="polite"
        >
          {visible.map((item, i) => (
            <MenuCard key={item.name} item={item} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
