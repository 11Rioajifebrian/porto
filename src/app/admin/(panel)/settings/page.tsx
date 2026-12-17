import { adminSettings } from "@/lib/data/admin";
import { PageTitle, DbUnavailable } from "@/components/admin/PageTitle";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  let data;
  try {
    data = await adminSettings();
  } catch (e) {
    return <DbUnavailable error={e} />;
  }
  return (
    <>
      <PageTitle
        title="Settings & Resume"
        description={
          data.exists
            ? "Profil, status ketersediaan, tautan sosial, dan resume."
            : "Belum tersimpan di database — nilai di bawah adalah default. Simpan sekali untuk membuat pengaturan."
        }
      />
      <SettingsForm key={JSON.stringify(data.settings)} settings={data.settings} />
    </>
  );
}
