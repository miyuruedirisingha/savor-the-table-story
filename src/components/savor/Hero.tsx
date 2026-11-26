import { Button } from "@/components/ui/button";
import { images } from "@/data/savor";

export function Hero() {
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] items-center overflow-hidden"
    >
      <img
        src={images.hero}
        alt="Seared steak with glossy jus and microgreens on a dark stone plate, by candlelight"
        className="absolute inset-0 size-full animate-slow-zoom object-cover object-[70%_center]"
        fetchPriority="high"
      />
      <div className="absolute inset-0 bg-hero-overlay" aria-hidden />
      <div className="absolute inset-0 bg-fade-bottom" aria-hidden />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-24 pt-32 sm:px-8">
        <div className="max-w-2xl">
          <p className="eyebrow flex animate-fade-up items-center gap-4">
            <span className="gold-rule" aria-hidden />
            Welcome to SAVOR
          </p>
          <h1
            id="hero-title"
            className="mt-6 animate-fade-up text-5xl leading-[1.02] text-foreground [animation-delay:150ms] sm:text-7xl lg:text-[5.75rem]"
          >
            Good Food.
            <br />
            <em className="font-normal text-primary">Great Moments.</em>
          </h1>
          <p className="mt-7 max-w-lg animate-fade-up text-lg leading-relaxed text-muted-foreground [animation-delay:300ms] sm:text-xl">
            Discover unforgettable flavors, crafted with passion and served with love.
          </p>
          <div className="mt-10 flex animate-fade-up flex-col gap-4 [animation-delay:450ms] sm:flex-row">
            <Button asChild variant="gold" size="xl">
              <a href="#menu">Explore Our Menu</a>
            </Button>
            <Button asChild variant="outlineLight" size="xl">
              <a href="#reservation">Reserve a Table</a>
            </Button>
          </div>
        </div>
      </div>

      <a
        href="#about"
        aria-label="Scroll to About"
        className="absolute bottom-8 left-1/2 flex -translate-x-1/2 animate-fade-in flex-col items-center gap-3 text-[0.65rem] uppercase tracking-[0.35em] text-muted-foreground transition-colors [animation-delay:900ms] hover:text-primary"
      >
        Scroll
        <span className="flex h-10 w-6 justify-center rounded-full border border-foreground/30 pt-2">
          <span className="size-1.5 animate-scroll-dot rounded-full bg-primary" />
        </span>
      </a>
    </section>
  );
}
