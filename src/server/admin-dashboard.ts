import { createServerFn } from "@tanstack/react-start";
import { desc, sql } from "drizzle-orm";

import { requireAdmin } from "./admin-session.server";
import { getDb } from "./db";
import { reservations } from "./db/schema";
import { safeServerError } from "./safe-error.server";

// Loads everything the dashboard needs in one trip:
// 1. How many reservations exist for each status.
// 2. The 5 newest reservations.
export const getDashboardData = createServerFn({
  method: "GET",
}).handler(async () => {
  // Security: only a logged-in admin may read this data.
  await requireAdmin();

  const db = getDb();

  let statusRows;
  let recentRows;

  try {
    [statusRows, recentRows] = await Promise.all([
      // SQL: SELECT status, count(*) FROM reservations GROUP BY status
      db
        .select({
          status: reservations.status,
          count: sql<number>`count(*)::int`,
        })
        .from(reservations)
        .groupBy(reservations.status),

      db.select().from(reservations).orderBy(desc(reservations.createdAt)).limit(5),
    ]);
  } catch (error) {
    throw safeServerError("Admin dashboard failed", error, "Could not load the dashboard.");
  }

  const counts = { pending: 0, confirmed: 0, cancelled: 0, rejected: 0 };

  for (const row of statusRows) {
    counts[row.status] = row.count;
  }

  return {
    stats: {
      total: counts.pending + counts.confirmed + counts.cancelled + counts.rejected,
      pending: counts.pending,
      confirmed: counts.confirmed,
      cancelled: counts.cancelled,
      rejected: counts.rejected,
    },
    // Only send the fields the dashboard needs (no extra data to the browser).
    recent: recentRows.map((reservation) => ({
      id: reservation.id,
      name: reservation.name,
      email: reservation.email,
      date: reservation.date,
      time: reservation.time,
      guests: reservation.guests,
      status: reservation.status,
    })),
  };
});
