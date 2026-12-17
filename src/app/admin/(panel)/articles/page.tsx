import Link from "next/link";
import { adminArticles } from "@/lib/data/admin";
import { PageTitle, DbUnavailable } from "@/components/admin/PageTitle";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminArticles() {
  let articles;
  try {
    articles = await adminArticles();
  } catch (e) {
    return <DbUnavailable error={e} />;
  }
  return (
    <>
      <PageTitle
        title="Articles"
        description="Draft tidak tampil di publik. Tanggal terbit diset otomatis saat pertama kali diterbitkan."
        actions={
          <Link href="/admin/articles/new" className="inline-flex min-h-10 items-center bg-acid px-4 text-sm font-medium text-acid-ink hover:bg-fg">
            + New article
          </Link>
        }
      />
      {articles.length === 0 ? (
        <p className="text-sm text-fg-3">Belum ada artikel. Journal publik menampilkan empty state sampai artikel pertama terbit.</p>
      ) : (
        <ul className="border-t border-line">
          {articles.map((a) => (
            <li key={a.id} className="grid grid-cols-[1fr_auto] gap-4 border-b border-line py-3 md:grid-cols-[1fr_160px_120px_100px]">
              <Link href={`/admin/articles/${a.id}`} className="font-medium hover:text-acid">
                {a.title}
              </Link>
              <span className="hidden text-sm text-fg-2 md:block">{a.category}</span>
              <span className="mono hidden text-xs text-fg-3 md:block">{formatDate(a.updatedAt)}</span>
              <span className={`mono text-xs ${a.published ? "text-acid" : "text-fg-3"}`}>{a.published ? "LIVE" : "DRAFT"}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
