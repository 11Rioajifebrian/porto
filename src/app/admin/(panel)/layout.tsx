import type { Metadata } from "next";
import Link from "next/link";
import { verifySession } from "@/lib/dal";
import { AdminNav } from "@/components/admin/AdminNav";
import { logout } from "../_actions/auth";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { ContactMessage } from "@/models/ContactMessage";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await verifySession();
  let newMessages = 0;
  if (isDatabaseConfigured()) {
    try {
      await connectDB();
      newMessages = await ContactMessage.countDocuments({ status: "new" });
    } catch {
      /* ditampilkan di halaman masing-masing */
    }
  }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-ink-900 p-4 lg:sticky lg:top-0 lg:h-dvh lg:border-b-0 lg:border-r">
        <div className="mb-4 flex items-center justify-between lg:mb-8 lg:block">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="mono grid size-8 place-items-center border border-line-2 text-[0.65rem]">RAF</span>
            <span className="text-sm font-semibold">Admin</span>
          </Link>
          <p className="mono mt-3 hidden truncate text-[0.6875rem] text-fg-3 lg:block">{session.email}</p>
        </div>
        <AdminNav newMessages={newMessages} />
        <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-4 lg:absolute lg:inset-x-4 lg:bottom-4">
          <Link href="/" target="_blank" className="label hover:text-fg">
            View site ↗
          </Link>
          <form action={logout}>
            <button type="submit" className="label hover:text-danger">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-8 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
