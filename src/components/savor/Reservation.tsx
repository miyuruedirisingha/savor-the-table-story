import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { CalendarCheck, Clock, Phone, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { contactInfo, openingHours } from "@/data/savor";
import { submitReservation } from "@/server/reservations";
import {
  MAX_GUESTS,
  formatSlot,
  getAvailableSlots,
  getRestaurantNow,
  validateReservation,
  type ReservationErrors,
  type ReservationValues,
} from "@/lib/reservation";
import { FormField } from "./FormField";
import { Reveal } from "./Reveal";

const empty: ReservationValues = {
  name: "",
  email: "",
  phone: "",
  date: "",
  time: "",
  guests: "2",
  requests: "",
};

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 0, (m ?? 1) - 1, d ?? 1).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function Reservation() {
  const [values, setValues] = useState<ReservationValues>(empty);
  const [errors, setErrors] = useState<ReservationErrors>({});
  const [confirmed, setConfirmed] = useState<ReservationValues | null>(null);
  const [today, setToday] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  useEffect(() => setToday(getRestaurantNow().date), []);

  const slots = useMemo(() => (values.date ? getAvailableSlots(values.date) : []), [values.date]);

  const update =
    (key: keyof ReservationValues) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value = e.target.value;
      setValues((v) => {
        const next = { ...v, [key]: value };
        // Clear a time that is no longer offered for the newly chosen date
        if (key === "date" && next.time && !getAvailableSlots(value).includes(next.time))
          next.time = "";
        return next;
      });
      if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
      if (serverError) setServerError("");
    };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const now = getRestaurantNow();
    const result = validateReservation(values, now.date, now.minutes);
    if (!result.success) {
      setErrors(result.errors);
      const first = Object.keys(result.errors)[0];
      if (first) document.getElementById(`res-${first}`)?.focus();
      return;
    }
    setSubmitting(true);
    setServerError("");
    try {
      const response = await submitReservation({ data: values });
      if (!response.success) {
        setErrors(response.errors);
        const first = Object.keys(response.errors)[0];
        if (first) document.getElementById(`res-${first}`)?.focus();
        return;
      }
      setErrors({});
      setConfirmed(values);
      setValues(empty);
    } catch (error) {
      console.error(error);
      setServerError("We couldn't send your request. Please try again or call us directly.");
    } finally {
      setSubmitting(false);
    }
  };

  const err = (k: keyof ReservationValues) => ({
    id: `res-${k}`,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": `res-${k}-error`,
  });

  return (
    <section
      id="reservation"
      aria-labelledby="reservation-title"
      className="section-y scroll-mt-16"
    >
      <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <Reveal className="lg:pt-6">
          <p className="eyebrow flex items-center gap-4">
            <span className="gold-rule" aria-hidden />
            Reservations
          </p>
          <h2
            id="reservation-title"
            className="mt-5 text-4xl leading-[1.1] sm:text-5xl lg:text-6xl"
          >
            Reserve Your <em className="font-normal text-primary">Table</em>
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            Planning a special evening? Let us make it memorable.
          </p>

          <dl className="mt-12 space-y-6">
            {openingHours.map((h) => (
              <div key={h.days} className="flex items-start gap-4">
                <Clock
                  className="mt-1 size-5 shrink-0 text-primary"
                  strokeWidth={1.5}
                  aria-hidden
                />
                <div>
                  <dt className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    {h.days}
                  </dt>
                  <dd className="mt-1 font-display text-2xl">{h.hours}</dd>
                </div>
              </div>
            ))}
            <div className="flex items-start gap-4">
              <Phone className="mt-1 size-5 shrink-0 text-primary" strokeWidth={1.5} aria-hidden />
              <div>
                <dt className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Groups over {MAX_GUESTS}
                </dt>
                <dd className="mt-1 font-display text-2xl">
                  <a href={contactInfo.phoneHref} className="transition-colors hover:text-primary">
                    {contactInfo.phone}
                  </a>
                </dd>
              </div>
            </div>
          </dl>
        </Reveal>

        <Reveal delay={120}>
          <div className="rounded-3xl border border-border bg-surface p-6 shadow-lift sm:p-10">
            {confirmed ? (
              <div
                className="flex flex-col items-center py-10 text-center"
                role="status"
                aria-live="polite"
              >
                <span className="flex size-16 items-center justify-center rounded-full border border-primary/50 text-primary">
                  <CalendarCheck className="size-7" strokeWidth={1.5} />
                </span>
                <h3 className="mt-6 text-4xl">Thank you, {confirmed.name.split(" ")[0]}</h3>
                <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
                  We've received your request for{" "}
                  <span className="text-foreground">
                    {confirmed.guests} {Number(confirmed.guests) === 1 ? "guest" : "guests"}
                  </span>{" "}
                  on <span className="text-foreground">{formatDate(confirmed.date)}</span> at{" "}
                  <span className="text-foreground">{formatSlot(confirmed.time)}</span>.
                </p>
                <p className="mt-6 rounded-lg border border-primary/30 bg-background/50 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                  Your request is pending. We will confirm your table by email once it has been
                  reviewed.
                </p>
                <Button
                  variant="outlineGold"
                  size="pill"
                  className="mt-8"
                  onClick={() => setConfirmed(null)}
                >
                  Make another request
                </Button>
              </div>
            ) : (
              <form
                noValidate
                onSubmit={onSubmit}
                aria-label="Table reservation"
                className="grid gap-x-5 gap-y-2 sm:grid-cols-2"
              >
                <FormField
                  id="res-name"
                  label="Full Name"
                  required
                  error={errors.name}
                  className="sm:col-span-2"
                >
                  <input
                    {...err("name")}
                    className="field"
                    autoComplete="name"
                    placeholder="Your full name"
                    value={values.name}
                    onChange={update("name")}
                  />
                </FormField>
                <FormField id="res-email" label="Email Address" required error={errors.email}>
                  <input
                    {...err("email")}
                    type="email"
                    className="field"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={values.email}
                    onChange={update("email")}
                  />
                </FormField>
                <FormField id="res-phone" label="Phone Number" required error={errors.phone}>
                  <input
                    {...err("phone")}
                    type="tel"
                    className="field"
                    autoComplete="tel"
                    placeholder="+94 77 123 4567"
                    value={values.phone}
                    onChange={update("phone")}
                  />
                </FormField>
                <FormField id="res-date" label="Reservation Date" required error={errors.date}>
                  <input
                    {...err("date")}
                    type="date"
                    className="field"
                    min={today || undefined}
                    value={values.date}
                    onChange={update("date")}
                  />
                </FormField>
                <FormField id="res-time" label="Reservation Time" required error={errors.time}>
                  <select
                    {...err("time")}
                    className="field"
                    value={values.time}
                    onChange={update("time")}
                    disabled={!values.date}
                  >
                    <option value="">
                      {values.date
                        ? slots.length > 0
                          ? "Select a time"
                          : "No times left on this date"
                        : "Choose a date first"}
                    </option>
                    {slots.map((s) => (
                      <option key={s} value={s}>
                        {formatSlot(s)}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField
                  id="res-guests"
                  label="Number of Guests"
                  required
                  error={errors.guests}
                  className="sm:col-span-2"
                >
                  <div className="relative">
                    <Users
                      className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-primary"
                      aria-hidden
                    />
                    <select
                      {...err("guests")}
                      className="field pl-11"
                      value={values.guests}
                      onChange={update("guests")}
                    >
                      <option value="">Select guests</option>
                      {Array.from({ length: MAX_GUESTS }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? "guest" : "guests"}
                        </option>
                      ))}
                    </select>
                  </div>
                </FormField>
                <FormField
                  id="res-requests"
                  label="Special Requests"
                  error={errors.requests}
                  className="sm:col-span-2"
                >
                  <textarea
                    {...err("requests")}
                    rows={4}
                    className="field h-auto py-3"
                    placeholder="Celebrations, allergies, seating preferences…"
                    value={values.requests}
                    onChange={update("requests")}
                  />
                </FormField>
                <div className="sm:col-span-2">
                  <Button
                    type="submit"
                    variant="gold"
                    size="xl"
                    className="w-full"
                    disabled={submitting}
                  >
                    {submitting ? "Sending..." : "Request a Table"}
                  </Button>
                  {serverError && (
                    <p className="mt-4 text-center text-xs text-destructive" role="alert">
                      {serverError}
                    </p>
                  )}
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
