// SERVER-ONLY helpers. The ".server.ts" name tells TanStack Start never to send this file to the browser.

import { getCookie } from "@tanstack/react-start/server";

const IS_PRODUCTION = process.env["NODE_ENV"] === "production";

export const COOKIE_NAME = IS_PRODUCTION ? "__Host-savor-admin" : "savor-admin";

export const SESSION_DURATION = 60 * 60 * 8;

// One place for cookie settings, so login and logout always match.
export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: IS_PRODUCTION,
  sameSite: "lax" as const,
  path: "/",
};

export function getEnvironmentValue(name: string): string {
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

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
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

export async function createSessionToken(): Promise<string> {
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

// Returns true or false. Never throws. Used to decide who may see a page.
export async function isAdminLoggedIn(): Promise<boolean> {
  const token = getCookie(COOKIE_NAME);

  if (!token) return false;

  return verifySessionToken(token);
}

// Throws an error if the visitor is not an admin. Used inside server functions.
export async function requireAdmin(): Promise<void> {
  if (!(await isAdminLoggedIn())) {
    throw new Error("Unauthorized: Admin login required");
  }
}