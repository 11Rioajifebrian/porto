import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { readSession } from "./session";

/**
 * Data Access Layer: SATU-SATUNYA sumber kebenaran untuk otorisasi admin.
 * Wajib dipanggil di setiap page/layout admin DAN di setiap Server Action admin,
 * karena Server Action dapat dipanggil langsung lewat POST tanpa melewati halaman.
 */
export const verifySession = cache(async () => {
  const session = await readSession();
  if (!session) redirect("/admin/login");
  return session;
});
