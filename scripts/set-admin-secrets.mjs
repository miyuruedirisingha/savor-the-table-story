// Creates a new admin password hash + session secret and writes them
// straight into your .env file. Nothing secret is printed on screen.
import { webcrypto, randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const ENV_FILE = ".env";
const BACKUP_FILE = ".env.backup.local"; // ".local" files are ignored by git

const rl = createInterface({ input: stdin, output: stdout });

try {
  if (!existsSync(ENV_FILE)) {
    console.log("Could not find .env in this folder. Run this from the project folder.");
    process.exit(1);
  }

  const password = await rl.question("Choose a NEW admin password (12+ characters): ");

  if (password.length < 12) {
    console.log("Password must contain at least 12 characters. Nothing was changed.");
    process.exit(1);
  }

  const salt = randomBytes(16);
  const key = await webcrypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await webcrypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 310000, hash: "SHA-256" },
    key,
    256,
  );

  const passwordHash = [
    "pbkdf2",
    "310000",
    salt.toString("base64"),
    Buffer.from(bits).toString("base64"),
  ].join("$");
  const sessionSecret = randomBytes(32).toString("base64url");

  const original = readFileSync(ENV_FILE, "utf8");
  const newline = original.includes("\r\n") ? "\r\n" : "\n";

  // Keep every line except old admin secrets and loose leftover value lines.
  const kept = original.split(/\r?\n/).filter((line) => {
    const trimmed = line.trim();
    if (/^ADMIN_PASSWORD_HASH\s*=/.test(trimmed)) return false;
    if (/^ADMIN_SESSION_SECRET\s*=/.test(trimmed)) return false;
    if (/^pbkdf2\$/.test(trimmed)) return false; // loose hash line
    if (/^[A-Za-z0-9_-]{40,50}$/.test(trimmed)) return false; // loose secret line
    return true;
  });

  while (kept.length > 0 && kept[kept.length - 1].trim() === "") kept.pop();

  // In .env every "$" must be written as "\$", or Vite damages the hash.
  kept.push(`ADMIN_PASSWORD_HASH=${passwordHash.replace(/\$/g, "\\$")}`);
  kept.push(`ADMIN_SESSION_SECRET=${sessionSecret}`);

  copyFileSync(ENV_FILE, BACKUP_FILE);
  writeFileSync(ENV_FILE, kept.join(newline) + newline);

  console.log("\nDone. New admin secrets were saved in .env.");
  console.log("Your old .env was copied to .env.backup.local (ignored by git).");
  console.log("Now run: node scripts/check-admin-env.mjs");
} finally {
  rl.close();
}
