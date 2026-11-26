import { createServerFn } from "@tanstack/react-start";
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";

const COOKIE_NAME = "__Host-savor-admin";
const SESSION_DURATION = 60 * 60 * 8;

function getEnvironmentValue(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is missing`);
  }

  return value;
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlDecode(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");

  const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));

  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [algorithm, iterationsText, saltText, hashText] = storedHash.split("$");

  if (algorithm !== "pbkdf2" || !iterationsText || !saltText || !hashText) {
    return false;
  }

  const iterations = Number(iterationsText);

  if (!Number.isSafeInteger(iterations) || iterations < 1) {
    return false;
  }

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );

  const result = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: Uint8Array.from(atob(saltText), (char) => char.charCodeAt(0)),
      iterations,
      hash: "SHA-256",
    },
    key,
    256,
  );

  const expected = Uint8Array.from(atob(hashText), (char) => char.charCodeAt(0));

  const actual = new Uint8Array(result);

  if (actual.length !== expected.length) {
    return false;
  }

  let difference = 0;

  for (let index = 0; index < actual.length; index += 1) {
    difference |= actual[index]! ^ expected[index]!;
  }

  return difference === 0;
}

async function signSession(payload: string): Promise<string> {
  const secret = getEnvironmentValue("ADMIN_SESSION_SECRET");

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));

  return base64UrlEncode(new Uint8Array(signature));
}

async function createSessionToken(): Promise<string> {
  const payload = base64UrlEncode(
    new TextEncoder().encode(
      JSON.stringify({
        email: getEnvironmentValue("ADMIN_EMAIL"),
        expiresAt: Date.now() + SESSION_DURATION * 1000,
      }),
    ),
  );

  const signature = await signSession(payload);

  return `${payload}.${signature}`;
}

async function verifySessionToken(token: string): Promise<boolean> {
  try {
    const [payload, signature] = token.split(".");

    if (!payload || !signature) return false;

    const expectedSignature = await signSession(payload);

    const actualBytes = base64UrlDecode(signature);
    const expectedBytes = base64UrlDecode(expectedSignature);

    if (actualBytes.length !== expectedBytes.length) {
      return false;
    }

    const valid = actualBytes.every((byte, index) => byte === expectedBytes[index]);

    if (!valid) return false;

    const session = JSON.parse(new TextDecoder().decode(base64UrlDecode(payload)));

    return (
      session.email === getEnvironmentValue("ADMIN_EMAIL") &&
      typeof session.expiresAt === "number" &&
      session.expiresAt > Date.now()
    );
  } catch {
    return false;
  }
}

export async function requireAdmin(): Promise<void> {
  const token = getCookie(COOKIE_NAME);

  if (!token || !(await verifySessionToken(token))) {
    throw new Error("Unauthorized: Admin login required");
  }
}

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
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DURATION,
    });

    return {
      success: true as const,
      message: "Login successful.",
    };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  deleteCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
  });

  return { success: true as const };
});
