import { getRequestHeader } from "@tanstack/react-start/server";
import { eq, sql } from "drizzle-orm";

import { getEnvironmentValue } from "./admin-session.server";
import { getDb } from "./db";
import { rateLimits } from "./db/schema";

export type RateLimitResult = {
  allowed: boolean;
  /** How many seconds until the visitor may try again (0 when allowed). */
  retryAfterSeconds: number;
};

type Database = ReturnType<typeof getDb>;

// Cloudflare adds the real visitor address in this header and replaces any value a visitor
// sends, so it cannot be faked. Other headers (like x-forwarded-for) CAN be faked, so we
// never trust them. Without Cloudflare (local development) every visitor shares one counter.
function getClientIp(): string {
  return getRequestHeader("cf-connecting-ip")?.trim() || "unknown";
}

// Builds the counter name, e.g. "login:3fa9...". The visitor's address is scrambled with a
// secret first, so the database never stores a raw IP address.
export async function makeRateLimitKey(scope: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getEnvironmentValue("ADMIN_SESSION_SECRET")),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`${scope}:${getClientIp()}`),
  );
  const hex = [...new Uint8Array(signature)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 32);

  return `${scope}:${hex}`;
}

/**
 * Counts one more attempt for this key and says whether it is still allowed.
 * "limit" attempts are allowed per "windowSeconds". One SQL statement does everything,
 * so two requests at the same moment cannot both slip through.
 */
export async function hitRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
  db: Database = getDb(),
): Promise<RateLimitResult> {
  const windowIsOver = sql`${rateLimits.windowStart} < now() - (${windowSeconds} * interval '1 second')`;

  const [row] = await db
    .insert(rateLimits)
    .values({ key, count: 1 })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        // Window finished -> start again at 1. Otherwise count one more.
        count: sql`CASE WHEN ${windowIsOver} THEN 1 ELSE ${rateLimits.count} + 1 END`,
        windowStart: sql`CASE WHEN ${windowIsOver} THEN now() ELSE ${rateLimits.windowStart} END`,
      },
    })
    .returning({
      count: rateLimits.count,
      retryAfter: sql<number>`ceil(extract(epoch from (${rateLimits.windowStart} + (${windowSeconds} * interval '1 second') - now())))::int`,
    });

  // Now and then, delete counters that are more than a day old, so the table stays small.
  if (Math.random() < 0.02) {
    try {
      await db.delete(rateLimits).where(sql`${rateLimits.windowStart} < now() - interval '1 day'`);
    } catch {
      // Cleaning up is optional. Ignore problems.
    }
  }

  const count = row?.count ?? 1;

  return count <= limit
    ? { allowed: true, retryAfterSeconds: 0 }
    : { allowed: false, retryAfterSeconds: Math.max(1, row?.retryAfter ?? windowSeconds) };
}

/** Forget a counter (used after a successful login). */
export async function clearRateLimit(key: string, db: Database = getDb()): Promise<void> {
  await db.delete(rateLimits).where(eq(rateLimits.key, key));
}
