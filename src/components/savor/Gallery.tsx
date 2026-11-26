import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { galleryImages } from "@/data/savor";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export function Gallery() {
  const [index, setIndex] = useState<number | null>(null);
  const count = galleryImages.length;

  const step = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i === null ? i : (i + dir + count) % count)),
    [count],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, step]);

  const current = index === null ? null : galleryImages[index];

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="section-y scroll-mt-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="gallery-title"
          eyebrow="Gallery"
          title="A Glimpse of SAVOR"
          description="Inside our dining room, our kitchen and the plates that leave it."
        />

        <div className="mt-14 grid auto-rows-[160px] grid-flow-dense grid-cols-2 gap-3 sm:auto-rows-[220px] sm:gap-4 lg:grid-cols-4 lg:auto-rows-[240px]">
          {galleryImages.map((img, i) => (
            <Reveal key={img.src + i} delay={(i % 4) * 90} className={cn("h-full", img.span)}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Open image: ${img.caption}`}
                className="group relative size-full overflow-hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <span
                  className="absolute inset-0 bg-card-image opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  aria-hidden
                />
                <span className="absolute inset-x-4 bottom-4 flex translate-y-3 items-center justify-between text-left opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <span className="font-display text-xl text-foreground">{img.caption}</span>
                  <Expand className="size-4 text-primary" aria-hidden />
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      <Dialog open={index !== null} onOpenChange={(o) => !o && setIndex(null)}>
        <DialogContent className="max-w-5xl gap-0 border-border bg-background p-0 sm:rounded-2xl [&>button:last-child]:right-3 [&>button:last-child]:top-3 [&>button:last-child]:rounded-full [&>button:last-child]:bg-background/70 [&>button:last-child]:p-2">
          {current && (
            <figure>
              <div className="relative">
                <img
                  src={current.src}
                  alt={current.alt}
                  className="max-h-[75vh] w-full rounded-t-2xl object-contain"
                />
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/70 text-foreground backdrop-blur transition-colors hover:border-primary hover:text-primary"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/70 text-foreground backdrop-blur transition-colors hover:border-primary hover:text-primary"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>
              <figcaption className="flex items-center justify-between gap-4 px-6 py-4">
                <DialogTitle className="font-display text-2xl font-medium">
                  {current.caption}
                </DialogTitle>
                <DialogDescription className="text-xs uppercase tracking-[0.2em]">
                  {(index ?? 0) + 1} / {count}
                </DialogDescription>
              </figcaption>
            </figure>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
