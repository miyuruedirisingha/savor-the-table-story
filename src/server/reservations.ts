import { createServerFn } from "@tanstack/react-start";

import { getRestaurantNow, validateReservation, type ReservationValues } from "@/lib/reservation";
import { hitRateLimit, makeRateLimitKey } from "./rate-limit.server";
import { saveReservation } from "./reservation-store";

// At most 10 reservation requests per visitor per hour (stops spam, allows families to
// share one phone network address).
const RESERVATIONS_PER_VISITOR = 10;
const RESERVATION_WINDOW_SECONDS = 60 * 60;

class RateLimitedError extends Error {}

export const submitReservation = createServerFn({ method: "POST" })
  .validator((data: ReservationValues) => data)
  .handler(async ({ data }) => {
    // "Today" and "now" are Colombo time, even though the server may run in another time zone.
    const now = getRestaurantNow();
    const result = validateReservation(data, now.date, now.minutes);
    if (!result.success) return result;

    try {
      const limit = await hitRateLimit(
        await makeRateLimitKey("reserve"),
        RESERVATIONS_PER_VISITOR,
        RESERVATION_WINDOW_SECONDS,
      );

      if (!limit.allowed) throw new RateLimitedError();

      return {
        success: true as const,
        data: await saveReservation(result.data),
        errors: {},
      };
    } catch (error) {
      if (error instanceof RateLimitedError) {
        throw new Error("Too many requests. Please try again later or call us.");
      }

      // Keep the real reason in the server log only. Database errors can contain the SQL
      // statement and the customer's details, so they must never be sent to the browser.
      const reason =
        error instanceof Error
          ? error.cause instanceof Error
            ? error.cause.message
            : error.name
          : "unknown error";
      console.error("Reservation save failed:", reason);

      throw new Error("We couldn't save your reservation. Please try again.");
    }
  });
