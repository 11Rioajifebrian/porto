import Link from "next/link";
import { notFound } from "next/navigation";
import { adminArticle, adminArticles } from "@/lib/data/admin";
import { PageTitle } from "@/components/admin/PageTitle";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { ConfirmSubmit } from "@/components/admin/ui";
import { deleteArticle } from "../../../_actions/content";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function EditArticle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  const [article, all] = await Promise.all([adminArticle(id), adminArticles()]);
  if (!article) notFound();
  return (
    <>
      <PageTitle
        title={article.title}
        description={
          <>
            {created && <span className="mr-2 text-acid">Artikel dibuat.</span>}
            {article.published ? `Terbit ${formatDate(article.publishedAt)}` : "Draft — belum terbit"}
          </>
        }
        actions={
          <div className="flex items-center gap-6">
            {article.published && (
              <Link href={`/journal/${article.slug}`} target="_blank" className="label hover:text-fg">
                View ↗
              </Link>
            )}
            <form action={deleteArticle.bind(null, article.id)}>
              <ConfirmSubmit message={`Hapus artikel "${article.title}"?`}>Delete</ConfirmSubmit>
            </form>
          </div>
        }
      />
      <ArticleForm key={article.updatedAt} article={article} categories={[...new Set(all.map((a) => a.category))]} />
    </>
  );
}
