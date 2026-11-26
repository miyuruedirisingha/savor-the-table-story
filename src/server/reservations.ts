import { createServerFn } from "@tanstack/react-start";

import {
  toISODate,
  validateReservation,
  type ReservationValues,
} from "@/lib/reservation";
import { saveReservation } from "./reservation-store";

export const submitReservation = createServerFn({ method: "POST" })
  .validator((data: ReservationValues) => data)
  .handler(async ({ data }) => {
    const result = validateReservation(data, toISODate(new Date()));
    if (!result.success) return result;

    return {
      success: true as const,
      data: await saveReservation(result.data),
      errors: {},
    };
  });