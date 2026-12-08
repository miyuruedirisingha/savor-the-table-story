import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { navItems } from "@/data/savor";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0] ?? "");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

const sectionIds = [...navItems.map((n) => n.id), "reservation"];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sectionIds);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const solid = scrolled || open;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        solid
          ? "border-b border-border bg-background/90 py-3 shadow-card backdrop-blur-md"
          : "border-b border-transparent py-6",
      )}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8"
      >
        <Logo />

        <ul className="hidden items-center gap-9 lg:flex">
          {navItems.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "relative py-2 text-[0.8rem] font-normal uppercase tracking-[0.2em] transition-colors hover:text-primary",
                    "after:absolute after:inset-x-0 after:-bottom-0.5 after:mx-auto after:h-px after:bg-primary after:transition-all after:duration-300",
                    isActive ? "text-primary after:w-full" : "text-foreground/85 after:w-0",
                  )}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3">
          <Button asChild variant="gold" size="pill" className="hidden sm:inline-flex">
            <a href="#reservation">Book a Table</a>
          </Button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-11 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-primary hover:text-primary lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        aria-hidden={!open}
        className={cn(
          "overflow-hidden transition-[max-height,opacity] duration-500 lg:hidden",
          open ? "max-h-[32rem] opacity-100" : "pointer-events-none max-h-0 opacity-0",
        )}
      >
        <ul className="mx-auto flex max-w-7xl flex-col px-5 pb-6 pt-4 sm:px-8">
          {navItems.map((item) => (
            <li key={item.id} className="border-b border-border">
              <a
                href={`#${item.id}`}
                onClick={() => setOpen(false)}
                tabIndex={open ? 0 : -1}
                className={cn(
                  "flex items-center justify-between py-4 font-display text-2xl transition-colors hover:text-primary",
                  active === item.id ? "text-primary" : "text-foreground",
                )}
              >
                {item.label}
              </a>
            </li>
          ))}
          <li className="pt-6">
            <Button asChild variant="gold" size="xl" className="w-full">
              <a href="#reservation" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
                Book a Table
              </a>
            </Button>
          </li>
        </ul>
      </div>
    </header>
  );
}
