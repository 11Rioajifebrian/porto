import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/LoginForm";
import { isAdminConfigured } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function LoginPage() {
  const configured = isAdminConfigured();
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-sm">
        <p className="label mb-2">RAF/ADMIN</p>
        <h1 className="h2 mb-8">
          Sign in<span className="text-acid">.</span>
        </h1>
        {!configured && (
          <p className="mb-6 border-l-2 border-warn pl-3 text-sm text-fg-2">
            Admin belum dikonfigurasi. Jalankan <code className="mono text-xs">node scripts/hash-password.mjs &quot;password&quot;</code> lalu set
            ADMIN_EMAIL, ADMIN_PASSWORD_HASH, dan SESSION_SECRET.
          </p>
        )}
        <LoginForm />
        <Link href="/" className="label mt-10 inline-block hover:text-fg">
          ← Kembali ke situs
        </Link>
      </div>
    </main>
  );
}
