import { adminFeedback } from "@/lib/data/admin";
import { PageTitle, DbUnavailable } from "@/components/admin/PageTitle";
import { ConfirmSubmit } from "@/components/admin/ui";
import { deleteFeedback, setFeedbackHidden } from "../../_actions/inbox";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function FeedbackAdmin() {
  let items;
  try {
    items = await adminFeedback();
  } catch (e) {
    return <DbUnavailable error={e} />;
  }
  return (
    <>
      <PageTitle title="Guestbook" description="Kritik & saran publik di halaman Contact. Sembunyikan entri yang tidak pantas tanpa menghapusnya." />
      {items.length === 0 ? (
        <p className="text-sm text-fg-3">Belum ada entri.</p>
      ) : (
        <ul className="border-t border-line">
          {items.map((f) => (
            <li key={f.id} className={`grid gap-2 border-b border-line py-4 md:grid-cols-[180px_1fr_auto] md:gap-6 ${f.hidden ? "opacity-50" : ""}`}>
              <div>
                <p className="font-medium">{f.name}</p>
                <p className="mono text-[0.6875rem] text-fg-3">{/^\d{4}-/.test(f.date) ? formatDate(f.date) : f.date}</p>
              </div>
              <p className="whitespace-pre-line text-sm text-fg-2">{f.message}</p>
              <div className="flex items-start gap-4 text-xs">
                <form action={setFeedbackHidden.bind(null, f.id, !f.hidden)}>
                  <button className="text-fg-2 hover:text-fg">{f.hidden ? "Show" : "Hide"}</button>
                </form>
                <form action={deleteFeedback.bind(null, f.id)}>
                  <ConfirmSubmit message="Hapus entri ini permanen?">Delete</ConfirmSubmit>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
