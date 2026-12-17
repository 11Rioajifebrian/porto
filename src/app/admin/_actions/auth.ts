"use server";

import { redirect } from "next/navigation";
import { checkCredentials, isAdminConfigured } from "@/lib/auth";
import { createSession, deleteSession } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";
import { loginSchema, str } from "@/lib/validation";
import type { ActionState } from "@/lib/types";

export async function login(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (!isAdminConfigured()) {
    return { ok: false, message: "Admin belum dikonfigurasi: set ADMIN_EMAIL, ADMIN_PASSWORD_HASH, dan SESSION_SECRET." };
  }
  const parsed = loginSchema.safeParse({ email: str(form.get("email")), password: str(form.get("password")) });
  if (!parsed.success) return { ok: false, message: "Email atau password tidak valid." };

  const limit = await rateLimit("login", 5, 15 * 60);
  if (!limit.ok) return { ok: false, message: "Terlalu banyak percobaan. Coba lagi dalam 15 menit." };

  const ok = await checkCredentials(parsed.data.email, parsed.data.password);
  if (!ok) return { ok: false, message: `Email atau password salah. Sisa percobaan: ${limit.remaining}.` };

  await createSession(parsed.data.email.toLowerCase());
  redirect("/admin");
}

export async function logout() {
  await deleteSession();
  redirect("/admin/login");
}
