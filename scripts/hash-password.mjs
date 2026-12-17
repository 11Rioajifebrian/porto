// Generate ADMIN_PASSWORD_HASH untuk .env / Vercel.
// Pemakaian:  node scripts/hash-password.mjs "password-kamu"
import { scryptSync, randomBytes } from "node:crypto";

const password = process.argv[2];
if (!password || password.length < 12) {
  console.error("Usage: node scripts/hash-password.mjs \"<password minimal 12 karakter>\"");
  process.exit(1);
}
const N = 16384, r = 8, p = 1;
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64, { N, r, p, maxmem: 128 * N * r * 2 });
const value = ["scrypt", N, r, p, salt.toString("base64url"), hash.toString("base64url")].join(":");
console.log(`ADMIN_PASSWORD_HASH=${value}`);
console.log(`SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
