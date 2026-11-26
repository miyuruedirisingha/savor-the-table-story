import { webcrypto, randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const rl = createInterface({ input: stdin, output: stdout });

async function generateSecrets() {
  const password = await rl.question("Enter your admin password: ");

  if (password.length < 12) {
    console.log("Password must contain at least 12 characters.");
    rl.close();
    return;
  }

  const salt = randomBytes(16);

  const key = await webcrypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );

  const hash = await webcrypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: 310000,
      hash: "SHA-256",
    },
    key,
    256,
  );

  const passwordHash = [
    "pbkdf2",
    "310000",
    salt.toString("base64"),
    Buffer.from(hash).toString("base64"),
  ].join("$");

  const sessionSecret = randomBytes(32).toString("base64url");

  console.log("\nADMIN_PASSWORD_HASH=");
  console.log(passwordHash);

  console.log("\nADMIN_SESSION_SECRET=");
  console.log(sessionSecret);

  rl.close();
}

generateSecrets().catch((error) => {
  console.error("Could not generate secrets:", error);
  rl.close();
  process.exitCode = 1;
});
