import { z } from "zod";

/** Local calendar date as YYYY-MM-DD (what <input type="date"> uses). */
export function toISODate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isWeekend(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return false;
  const day = new Date(y, m - 1, d).getDay();
  return day === 0 || day === 6;
}

/**
 * Bookable time slots for a date, every 30 minutes.
 * Mon–Fri open 11:00–22:00, Sat–Sun 10:00–23:00; last seating one hour before closing.
 */
export function getTimeSlots(isoDate: string) {
  const [open, lastSeating] = isWeekend(isoDate) ? [10, 22] : [11, 21];
  const slots: string[] = [];
  for (let h = open; h <= lastSeating; h++) {
    slots.push(`${String(h).padStart(2, "0")}:00`);
    if (h < lastSeating) slots.push(`${String(h).padStart(2, "0")}:30`);
  }
  return slots;
}

export function formatSlot(slot: string) {
  const [hStr, m] = slot.split(":");
  const h = Number(hStr);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${suffix}`;
}

/** The restaurant is in Colombo, so "today" and "now" always mean Colombo time, on any server or phone. */
export const RESTAURANT_TIME_ZONE = "Asia/Colombo";

/** A table cannot be requested for a time that is closer than this. */
export const MIN_NOTICE_MINUTES = 60;

/** Today's date (YYYY-MM-DD) and the time (minutes since midnight) in the restaurant's time zone. */
export function getRestaurantNow(now: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: RESTAURANT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "0";

  return {
    date: `${part("year")}-${part("month")}-${part("day")}`,
    minutes: Number(part("hour")) * 60 + Number(part("minute")),
  };
}

function slotToMinutes(slot: string) {
  const [h, m] = slot.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/** Like getTimeSlots, but hides times that are already past (or too soon) when the date is today. */
export function getAvailableSlots(isoDate: string, now = getRestaurantNow()) {
  const slots = getTimeSlots(isoDate);
  if (isoDate !== now.date) return slots;
  return slots.filter((slot) => slotToMinutes(slot) >= now.minutes + MIN_NOTICE_MINUTES);
}

export const MAX_GUESTS = 12;

export function createReservationSchema(today: string, nowMinutes?: number) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(2, "Please enter your full name")
        .max(100, "Please keep your name under 100 characters"),
      email: z
        .string()
        .trim()
        .min(1, "Please enter your email address")
        .max(254, "Please enter a valid email address")
        .email("Please enter a valid email address"),
      phone: z
        .string()
        .trim()
        .min(1, "Please enter your phone number")
        .regex(/^\+?[\d\s()-]{7,20}$/, "Please enter a valid phone number"),
      date: z
        .string()
        .min(1, "Please choose a date")
        .refine((d) => d >= today, "Please choose today or a future date"),
      time: z.string().min(1, "Please choose a time"),
      guests: z.coerce
        .number({ invalid_type_error: "Please select the number of guests" })
        .int()
        .min(1, "Please select the number of guests")
        .max(MAX_GUESTS, `For groups larger than ${MAX_GUESTS}, please call us`),
      requests: z.string().trim().max(500, "Please keep requests under 500 characters").optional(),
    })
    .refine((v) => !v.date || !v.time || getTimeSlots(v.date).includes(v.time), {
      path: ["time"],
      message: "Please choose a time within our opening hours",
    })
    .refine(
      (v) =>
        nowMinutes === undefined ||
        v.date !== today ||
        !v.time ||
        slotToMinutes(v.time) >= nowMinutes + MIN_NOTICE_MINUTES,
      {
        path: ["time"],
        message: "Please choose a time at least 1 hour from now",
      },
    );
}

export type ReservationValues = {
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: string;
  requests: string;
};

export type ValidatedReservation = z.infer<ReturnType<typeof createReservationSchema>>;

export type ReservationErrors = Partial<Record<keyof ReservationValues, string | undefined>>;

export function validateReservation(values: ReservationValues, today: string, nowMinutes?: number) {
  const result = createReservationSchema(today, nowMinutes).safeParse(values);
  if (result.success)
    return { success: true as const, data: result.data, errors: {} as ReservationErrors };
  const errors: ReservationErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof ReservationValues | undefined;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return { success: false as const, errors };
}

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address")
    .email("Please enter a valid email address"),
  message: z.string().trim().min(10, "Please write a message of at least 10 characters"),
});