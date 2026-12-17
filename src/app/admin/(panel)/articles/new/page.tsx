import { adminArticles } from "@/lib/data/admin";
import { PageTitle } from "@/components/admin/PageTitle";
import { ArticleForm } from "@/components/admin/ArticleForm";

export const dynamic = "force-dynamic";

export default async function NewArticle() {
  const categories = [...new Set((await adminArticles()).map((a) => a.category))];
  return (
    <>
      <PageTitle title="New article" />
      <ArticleForm categories={categories} />
    </>
  );
}
