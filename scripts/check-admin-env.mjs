
import { loadEnv } from "vite";

const env = loadEnv("development", process.cwd(), "");

const hash = env.ADMIN_PASSWORD_HASH ?? "";
const parts = hash.split("$");

console.log("DATABASE_URL set:          ", env.DATABASE_URL ? "yes" : "NO");
console.log("ADMIN_EMAIL set:           ", env.ADMIN_EMAIL ? "yes" : "NO");
console.log("ADMIN_SESSION_SECRET set:  ", env.ADMIN_SESSION_SECRET ? "yes" : "NO");
console.log(
  "ADMIN_PASSWORD_HASH valid: ",
  parts.length === 4 && parts[0] === "pbkdf2" ? "yes" : "NO (hash is damaged - see the $ rule)",
);