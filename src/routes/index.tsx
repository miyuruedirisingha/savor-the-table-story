import { createFileRoute } from "@tanstack/react-router";

import { About } from "@/components/savor/About";
import { Contact } from "@/components/savor/Contact";
import { Footer } from "@/components/savor/Footer";
import { Gallery } from "@/components/savor/Gallery";
import { Hero } from "@/components/savor/Hero";
import { MenuSection } from "@/components/savor/MenuSection";
import { Navbar } from "@/components/savor/Navbar";
import { Reservation } from "@/components/savor/Reservation";
import { Reviews } from "@/components/savor/Reviews";
import { SpecialOffer } from "@/components/savor/SpecialOffer";
import { restaurantLocation } from "@/data/savor";

const title = `SAVOR — Modern International Restaurant in ${restaurantLocation}`;
const description = `Good food. Great moments. Discover SAVOR's local and international cuisine in ${restaurantLocation} — explore the menu, view the gallery and reserve your table.`;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <MenuSection />
        <SpecialOffer />
        <Gallery />
        <Reviews />
        <Reservation />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
