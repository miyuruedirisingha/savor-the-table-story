import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <a
      href="#home"
      aria-label="SAVOR — back to top"
      className={cn("group inline-flex flex-col leading-none", className)}
    >
      <span className="font-display text-3xl font-semibold tracking-[0.28em] text-foreground transition-colors group-hover:text-primary">
        SAVOR
      </span>
      <span className="mt-1 flex items-center gap-2 text-[0.6rem] font-medium uppercase tracking-[0.4em] text-primary">
        <span className="h-px w-4 bg-primary" aria-hidden />
        Restaurant
      </span>
    </a>
  );
}
