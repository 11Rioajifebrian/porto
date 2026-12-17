import { verifySession } from "@/lib/dal";
import { PageTitle } from "@/components/admin/PageTitle";
import { ProjectForm } from "@/components/admin/ProjectForm";

export default async function NewProject() {
  await verifySession();
  return (
    <>
      <PageTitle title="New project" />
      <ProjectForm />
    </>
  );
}
