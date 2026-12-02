import { createServerFn } from "@tanstack/react-start";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { z } from "zod";

import { requireAdmin } from "./admin-session.server";
import { getDb } from "./db";
import { reservations } from "./db/schema";

const reservationStatusSchema = z.enum(["pending", "confirmed", "cancelled", "rejected"]);

const filtersSchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: reservationStatusSchema.optional(),
  date: z.string().optional(),
});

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
      const searchPattern = `%${data.search}%`;

      conditions.push(
        or(ilike(reservations.name, searchPattern), ilike(reservations.email, searchPattern))!,
      );
    }

    const results = await db
      .select()
      .from(reservations)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(reservations.createdAt));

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

    const [updatedReservation] = await db
      .update(reservations)
      .set({ status: data.status })
      .where(eq(reservations.id, data.id))
      .returning({
        id: reservations.id,
        status: reservations.status,
      });

    if (!updatedReservation) {
      throw new Error("Reservation not found.");
    }

    return {
      success: true as const,
      reservation: updatedReservation,
    };
  });