import type { ValidatedReservation } from "@/lib/reservation";

export type ReservationRecord = ValidatedReservation & {
  id: string;
  status: "pending";
  createdAt: string;
};

const storeKey = Symbol.for("savor.reservations");
const globalStore = globalThis as typeof globalThis & {
  [storeKey]?: ReservationRecord[];
};

const reservations = globalStore[storeKey] ?? (globalStore[storeKey] = []);

export function saveReservation(data: ValidatedReservation): ReservationRecord {
  const reservation: ReservationRecord = {
    ...data,
    id: crypto.randomUUID(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  reservations.push(reservation);
  return reservation;
}