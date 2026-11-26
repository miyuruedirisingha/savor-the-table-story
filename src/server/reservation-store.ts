
import type { ValidatedReservation } from "@/lib/reservation";
import { getDb } from "./db";
import { reservations } from "./db/schema";

export type ReservationRecord = ValidatedReservation & {
  id: string;
  status: "pending" | "confirmed" | "cancelled" | "rejected";
  createdAt: string;
};

export async function saveReservation(
  data: ValidatedReservation
): Promise<ReservationRecord> {
  const db = getDb();

  const [savedReservation] = await db
    .insert(reservations)
    .values({
      name: data.name,
      email: data.email,
      phone: data.phone,
      date: data.date,
      time: data.time,
      guests: String(data.guests),
      requests: data.requests,
    })
    .returning();

  if (!savedReservation) {
    throw new Error("Failed to save reservation");
  }

  return {
    ...data,
    id: savedReservation.id,
    status: savedReservation.status,
    createdAt: savedReservation.createdAt.toISOString(),
  };
}
