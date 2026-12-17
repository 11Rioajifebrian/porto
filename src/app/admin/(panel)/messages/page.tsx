import Link from "next/link";
import { adminMessages } from "@/lib/data/admin";
import { PageTitle, DbUnavailable } from "@/components/admin/PageTitle";
import { ConfirmSubmit } from "@/components/admin/ui";
import { deleteMessage, setMessageStatus } from "../../_actions/inbox";
import { formatDate, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const TABS = [
  { k: "", label: "Inbox" },
  { k: "new", label: "New" },
  { k: "read", label: "Read" },
  { k: "archived", label: "Archived" },
];

export default async function Messages({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "" } = await searchParams;
  let messages;
  try {
    messages = await adminMessages(status);
  } catch (e) {
    return <DbUnavailable error={e} />;
  }
  return (
    <>
      <PageTitle title="Messages" description="Pesan dari form kontak. Balas lewat email — tombol Reply membuka klien email kamu." />
      <nav className="mb-6 flex gap-1" aria-label="Filter pesan">
        {TABS.map((t) => (
          <Link
            key={t.k}
            href={t.k ? `/admin/messages?status=${t.k}` : "/admin/messages"}
            className={cn("min-h-9 px-3 py-2 text-sm", status === t.k ? "bg-fg text-ink-950" : "text-fg-2 hover:text-fg")}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {messages.length === 0 ? (
        <p className="text-sm text-fg-3">Tidak ada pesan.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {messages.map((m) => (
            <li key={m.id} className={cn("border p-5", m.status === "new" ? "border-acid/60" : "border-line")}>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                {m.status === "new" && <span className="mono bg-acid px-1.5 text-[0.625rem] text-acid-ink">NEW</span>}
                <span className="font-medium">{m.name}</span>
                <a href={`mailto:${m.email}`} className="mono text-xs text-fg-2 hover:text-acid">
                  {m.email}
                </a>
                <span className="mono ml-auto text-xs text-fg-3">{formatDate(m.createdAt, { hour: "2-digit", minute: "2-digit" })}</span>
              </div>
              {m.subject && <p className="mt-3 font-medium">{m.subject}</p>}
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-fg-2">{m.message}</p>
              <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-line pt-3 text-xs">
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "Pesan dari rioajifebrian.my.id"}`)}`}
                  className="text-acid hover:underline"
                >
                  Reply
                </a>
                {m.status !== "read" && (
                  <form action={setMessageStatus.bind(null, m.id, "read")}>
                    <button className="text-fg-2 hover:text-fg">Mark read</button>
                  </form>
                )}
                {m.status !== "new" && (
                  <form action={setMessageStatus.bind(null, m.id, "new")}>
                    <button className="text-fg-2 hover:text-fg">Mark unread</button>
                  </form>
                )}
                {m.status !== "archived" && (
                  <form action={setMessageStatus.bind(null, m.id, "archived")}>
                    <button className="text-fg-2 hover:text-fg">Archive</button>
                  </form>
                )}
                <form action={deleteMessage.bind(null, m.id)} className="ml-auto">
                  <ConfirmSubmit message="Hapus pesan ini permanen?">Delete</ConfirmSubmit>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
