import { Button } from "@/components/ui/button";
import { images } from "@/data/savor";
import { Reveal } from "./Reveal";

export function SpecialOffer() {
  return (
    <section aria-labelledby="special-title" className="px-5 py-20 sm:px-8 lg:py-28">
      <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-primary/25 shadow-lift">
        <img
          src={images.special}
          alt="Chef's special selection of grilled salmon, truffle risotto and roasted vegetables"
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-special-overlay" aria-hidden />
        <div
          className="pointer-events-none absolute inset-4 rounded-2xl border border-primary/20 sm:inset-6"
          aria-hidden
        />

        <div className="relative max-w-xl px-8 py-20 sm:px-14 lg:py-28">
          <p className="eyebrow flex items-center gap-4">
            <span className="gold-rule" aria-hidden />
            Chef's Selection
          </p>
          <h2
            id="special-title"
            className="mt-5 text-4xl uppercase leading-[1.1] tracking-wide sm:text-5xl"
          >
            A Special Taste,
            <br />
            <em className="font-normal normal-case text-primary">just for you</em>
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            Enjoy our chef's special selection, prepared fresh with carefully selected ingredients.
          </p>
          <Button asChild variant="gold" size="xl" className="mt-10">
            <a href="#menu">Discover Specials</a>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}
