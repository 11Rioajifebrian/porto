// Enkripsi/verifikasi token session. Sengaja TANPA "server-only" agar bisa dipakai di proxy.ts.
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "raf_admin";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 jam

export interface SessionPayload {
  sub: "admin";
  email: string;
}

function getKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  return new TextEncoder().encode(secret);
}

export async function signSession(payload: SessionPayload) {
  const key = getKey();
  if (!key) throw new Error("SESSION_SECRET is missing or shorter than 32 characters");
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(key);
}

export async function verifySessionToken(token: string | undefined): Promise<SessionPayload | null> {
  const key = getKey();
  if (!key || !token) return null;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    if (payload.sub !== "admin" || typeof payload.email !== "string") return null;
    return { sub: "admin", email: payload.email };
  } catch {
    return null;
  }
}
