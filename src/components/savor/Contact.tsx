import { useState, type FormEvent } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { contactInfo, openingHours } from "@/data/savor";
import { contactSchema } from "@/lib/reservation";
import { FormField } from "./FormField";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { SocialLinks } from "./SocialLinks";

type ContactValues = { name: string; email: string; message: string };
type ContactErrors = Partial<Record<keyof ContactValues, string | undefined>>;

const cards = [
  { icon: MapPin, title: "Address", lines: [contactInfo.address], href: contactInfo.mapsUrl },
  { icon: Phone, title: "Phone", lines: [contactInfo.phone], href: contactInfo.phoneHref },
  { icon: Mail, title: "Email", lines: [contactInfo.email], href: `mailto:${contactInfo.email}` },
  { icon: Clock, title: "Opening Hours", lines: openingHours.flatMap((h) => [h.days, h.hours]) },
];

export function Contact() {
  const [values, setValues] = useState<ContactValues>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<ContactErrors>({});

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = contactSchema.safeParse(values);
    if (!result.success) {
      const next: ContactErrors = {};
      for (const issue of result.error.issues) {
        const k = issue.path[0] as keyof ContactValues;
        if (!next[k]) next[k] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setValues({ name: "", email: "", message: "" });
    toast.success(`Thanks, ${result.data.name.split(" ")[0]}!`, {
      description: "Demo only — your message wasn't sent. Please email or call us for now.",
    });
  };

  const bind = (k: keyof ContactValues) => ({
    id: `contact-${k}`,
    value: values[k],
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": `contact-${k}-error`,
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [k]: e.target.value }));
      if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
    },
  });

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
          description="In the heart of Colombo — we'd love to welcome you."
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

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <Reveal className="relative min-h-[22rem] overflow-hidden rounded-2xl border border-border">
            <iframe
              title="Map showing SAVOR on Main Street, Colombo"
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

          <Reveal delay={120} className="rounded-2xl border border-border bg-background p-6 sm:p-9">
            <h3 className="text-3xl">Send us a message</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Questions about events, private dining or the menu.
            </p>
            <form
              noValidate
              onSubmit={onSubmit}
              aria-label="Contact"
              className="mt-7 grid gap-x-5 gap-y-2 sm:grid-cols-2"
            >
              <FormField id="contact-name" label="Name" required error={errors.name}>
                <input
                  {...bind("name")}
                  className="field"
                  autoComplete="name"
                  placeholder="Your name"
                />
              </FormField>
              <FormField id="contact-email" label="Email" required error={errors.email}>
                <input
                  {...bind("email")}
                  type="email"
                  className="field"
                  autoComplete="email"
                  placeholder="you@example.com"
                />
              </FormField>
              <FormField
                id="contact-message"
                label="Message"
                required
                error={errors.message}
                className="sm:col-span-2"
              >
                <textarea
                  {...bind("message")}
                  rows={4}
                  className="field h-auto py-3"
                  placeholder="How can we help?"
                />
              </FormField>
              <div className="flex flex-col-reverse items-start gap-6 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                <SocialLinks />
                <Button type="submit" variant="gold" size="pill" className="w-full sm:w-auto">
                  Send Message
                </Button>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
