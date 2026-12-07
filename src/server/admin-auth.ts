import { createServerFn } from "@tanstack/react-start";
import { deleteCookie, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";

import {
  COOKIE_NAME,
  COOKIE_OPTIONS,
  SESSION_DURATION,
  createSessionToken,
  getEnvironmentValue,
  isAdminLoggedIn,
  verifyPassword,
} from "./admin-session.server";
import { clearRateLimit, hitRateLimit, makeRateLimitKey } from "./rate-limit.server";

// At most 5 login attempts per visitor every 15 minutes, and 30 in total for the whole site.
const LOGIN_ATTEMPTS_PER_VISITOR = 5;
const LOGIN_ATTEMPTS_IN_TOTAL = 30;
const LOGIN_WINDOW_SECONDS = 15 * 60;

function tooManyAttempts(retryAfterSeconds: number) {
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));

  return {
    success: false as const,
    message: `Too many login attempts. Please try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`,
  };
}

// Lets the browser ask the server: "is this visitor logged in as admin?"
export const getAdminSession = createServerFn({ method: "GET" }).handler(async () => {
  return { loggedIn: await isAdminLoggedIn() };
});

export const adminLogin = createServerFn({ method: "POST" })
  .validator(
    z.object({
      email: z.string().email().max(254),
      // The maximum stops someone sending a gigantic password to slow the server down.
      password: z.string().min(1).max(200),
    }),
  )
  .handler(async ({ data }) => {
    // 1. Too many attempts from this visitor? Stop before doing any password work.
    const visitorKey = await makeRateLimitKey("login");
    const visitorLimit = await hitRateLimit(
      visitorKey,
      LOGIN_ATTEMPTS_PER_VISITOR,
      LOGIN_WINDOW_SECONDS,
    );

    if (!visitorLimit.allowed) return tooManyAttempts(visitorLimit.retryAfterSeconds);

    // 2. Safety net against attackers who use many different addresses.
    const totalLimit = await hitRateLimit(
      "login:all",
      LOGIN_ATTEMPTS_IN_TOTAL,
      LOGIN_WINDOW_SECONDS,
    );

    if (!totalLimit.allowed) return tooManyAttempts(totalLimit.retryAfterSeconds);

    const adminEmail = getEnvironmentValue("ADMIN_EMAIL");
    const passwordHash = getEnvironmentValue("ADMIN_PASSWORD_HASH");

    const emailMatches = data.email.trim().toLowerCase() === adminEmail.trim().toLowerCase();

    const passwordMatches = await verifyPassword(data.password, passwordHash);

    if (!emailMatches || !passwordMatches) {
      return {
        success: false as const,
        message: "Invalid email or password.",
      };
    }

    // Correct password: forget this visitor's failed attempts.
    await clearRateLimit(visitorKey);

    const token = await createSessionToken();

    setCookie(COOKIE_NAME, token, {
      ...COOKIE_OPTIONS,
      maxAge: SESSION_DURATION,
    });

    return {
      success: true as const,
      message: "Login successful.",
    };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  deleteCookie(COOKIE_NAME, COOKIE_OPTIONS);
  await clearRateLimit("login:all");
  await clearRateLimit("login:visitor");
  return { success: true as const };
});
