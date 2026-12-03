import { createServerFn } from "@tanstack/react-start";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { z } from "zod";

import { requireAdmin } from "./admin-session.server";
import { getDb } from "./db";
import { reservations } from "./db/schema";
import { safeServerError } from "./safe-error.server";

const reservationStatusSchema = z.enum(["pending", "confirmed", "cancelled", "rejected"]);

const filtersSchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: reservationStatusSchema.optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

// In a LIKE search, "%" and "_" are wildcards. Put a backslash in front so they are searched
// as normal characters.
function escapeLikePattern(text: string) {
  return text.replace(/[\\%_]/g, "\\$&");
}

export const getAdminReservations = createServerFn({
  method: "GET",
})
  .validator(filtersSchema)
  .handler(async ({ data }) => {
    await requireAdmin();

    const db = getDb();
    const conditions = [];

    if (data.status) {
      conditions.push(eq(reservations.status, data.status));
    }

    if (data.date) {
      conditions.push(eq(reservations.date, data.date));
    }

    if (data.search) {
      const searchPattern = `%${escapeLikePattern(data.search)}%`;

      conditions.push(
        or(ilike(reservations.name, searchPattern), ilike(reservations.email, searchPattern))!,
      );
    }

    let results;

    try {
      results = await db
        .select()
        .from(reservations)
        .where(conditions.length ? and(...conditions) : undefined)
        .orderBy(desc(reservations.createdAt));
    } catch (error) {
      throw safeServerError(
        "Admin reservations list failed",
        error,
        "Could not load reservations.",
      );
    }

    return results.map((reservation) => ({
      ...reservation,
      createdAt: reservation.createdAt.toISOString(),
    }));
  });

export const updateReservationStatus = createServerFn({
  method: "POST",
})
  .validator(
    z.object({
      id: z.string().uuid(),
      status: reservationStatusSchema,
    }),
  )
  .handler(async ({ data }) => {
    await requireAdmin();

    const db = getDb();

    let updatedReservation;

    try {
      [updatedReservation] = await db
        .update(reservations)
        .set({ status: data.status })
        .where(eq(reservations.id, data.id))
        .returning({
          id: reservations.id,
          status: reservations.status,
        });
    } catch (error) {
      throw safeServerError(
        "Admin status update failed",
        error,
        "Could not update the reservation.",
      );
    }

    if (!updatedReservation) {
      throw new Error("Reservation not found.");
    }

    return {
      success: true as const,
      reservation: updatedReservation,
    };
  });
