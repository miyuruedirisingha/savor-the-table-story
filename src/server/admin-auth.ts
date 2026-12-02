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

// Lets the browser ask the server: "is this visitor logged in as admin?"
export const getAdminSession = createServerFn({ method: "GET" }).handler(async () => {
  return { loggedIn: await isAdminLoggedIn() };
});

export const adminLogin = createServerFn({ method: "POST" })
  .validator(
    z.object({
      email: z.string().email(),
      password: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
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

  return { success: true as const };
});