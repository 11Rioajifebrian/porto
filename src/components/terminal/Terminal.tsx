"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

export interface TerminalData {
  profile: { name: string; role: string; location: string; intro: string; email: string; links: { label: string; href: string }[] };
  education: { title: string; org: string; period: string }[];
  projects: { slug: string; title: string; category: string; year: string }[];
  skills: { name: string; category: string }[];
  pages: { label: string; href: string }[];
}

const COMMANDS = ["help", "about", "projects", "skills", "contact", "open", "clear"] as const;
const HELP: [string, string][] = [
  ["help", "daftar perintah"],
  ["about", "profil singkat"],
  ["projects", "daftar proyek"],
  ["skills", "teknologi yang dikuasai"],
  ["contact", "cara menghubungi"],
  ["open <target>", "buka proyek (slug/nomor) atau halaman"],
  ["clear", "bersihkan layar"],
];

type Line = { id: number; node: ReactNode };

const Prompt = () => (
  <span className="select-none">
    <span className="text-acid">rio@raf</span>
    <span className="text-fg-3">:~$ </span>
  </span>
);

export function Terminal({ data }: { data: TerminalData }) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>(() => [
    {
      id: 0,
      node: (
        <span className="text-fg-2">
          RAF shell — data langsung dari CMS. Ketik <Kbd>help</Kbd> untuk mulai.
        </span>
      ),
    },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIndex, setHIndex] = useState(-1);
  const idRef = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const pageKeys = data.pages.map((p) => p.label.toLowerCase());
  const targets = [...data.projects.map((p) => p.slug), ...pageKeys, "projects"];

  const push = (...nodes: ReactNode[]) =>
    setLines((prev) => [...prev, ...nodes.map((node) => ({ id: idRef.current++, node }))]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  function resolveTarget(arg: string) {
    const a = arg.toLowerCase();
    const n = Number(a);
    if (Number.isInteger(n) && n >= 1 && n <= data.projects.length) return `/projects/${data.projects[n - 1].slug}`;
    const project = data.projects.find((p) => p.slug === a);
    if (project) return `/projects/${project.slug}`;
    if (a === "projects" || a === "works") return "/projects";
    const page = data.pages.find((p) => p.label.toLowerCase() === a || p.href === `/${a}`);
    if (page) return page.href;
    return null;
  }

  function run(raw: string) {
    const cmdline = raw.trim();
    push(
      <span>
        <Prompt />
        <span className="text-fg">{cmdline}</span>
      </span>,
    );
    if (!cmdline) return;
    const [cmd, ...args] = cmdline.split(/\s+/);
    const c = cmd.toLowerCase();
    track("terminal", c);

    switch (c) {
      case "help":
        push(
          <Table rows={HELP.map(([k, v]) => [<span key={k} className="text-acid">{k}</span>, v])} />,
          <span className="text-fg-3">Tips: ↑/↓ untuk riwayat, Tab untuk melengkapi.</span>,
        );
        break;
      case "about":
        push(
          <span className="text-fg">{data.profile.name}</span>,
          <span className="text-fg-2">
            {data.profile.role} · {data.profile.location}
          </span>,
          <span className="text-fg-2">{data.profile.intro}</span>,
          ...data.education.map((e) => (
            <span key={e.title} className="text-fg-3">
              edu → {e.title}, {e.org} ({e.period})
            </span>
          )),
        );
        break;
      case "projects":
      case "ls":
        if (!data.projects.length) {
          push(<span className="text-fg-3">Belum ada proyek terpublikasi.</span>);
          break;
        }
        push(
          <Table
            rows={data.projects.map((p, i) => [
              <span key="n" className="text-fg-3">{String(i + 1).padStart(2, "0")}</span>,
              <span key="t" className="text-fg">{p.title}</span>,
              <span key="s" className="text-fg-3">{p.slug}</span>,
            ])}
          />,
          <span className="text-fg-3">
            Jalankan <Kbd>open 1</Kbd> atau <Kbd>open {data.projects[0].slug}</Kbd>
          </span>,
        );
        break;
      case "skills": {
        const groups = new Map<string, string[]>();
        for (const s of data.skills) groups.set(s.category, [...(groups.get(s.category) ?? []), s.name]);
        push(<Table rows={[...groups].map(([cat, names]) => [<span key={cat} className="text-acid">{cat}</span>, names.join(", ")])} />);
        break;
      }
      case "contact":
        push(
          <Table
            rows={[
              ["email", <a key="e" className="text-fg underline decoration-acid underline-offset-2" href={`mailto:${data.profile.email}`}>{data.profile.email}</a>],
              ...data.profile.links.map((l) => [
                l.label.toLowerCase(),
                <a key={l.label} className="text-fg underline decoration-acid underline-offset-2" href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.href.replace(/^https?:\/\//, "")}
                </a>,
              ]),
            ]}
          />,
          <span className="text-fg-3">
            Atau <Kbd>open contact</Kbd> untuk mengirim pesan.
          </span>,
        );
        break;
      case "open": {
        const arg = args.join(" ");
        if (!arg) {
          push(<span className="text-warn">open: target diperlukan. Contoh: open 1, open about</span>);
          break;
        }
        const href = resolveTarget(arg);
        if (!href) {
          push(<span className="text-danger">open: “{arg}” tidak ditemukan. Coba <Kbd>projects</Kbd>.</span>);
          break;
        }
        push(<span className="text-fg-3">→ membuka {href}</span>);
        router.push(href);
        break;
      }
      case "clear":
        setLines([]);
        break;
      default:
        push(
          <span className="text-danger">
            command not found: {cmd}. Ketik <Kbd>help</Kbd>.
          </span>,
        );
    }
  }

  function complete() {
    const parts = input.split(/\s+/);
    if (parts.length <= 1) {
      const m = COMMANDS.filter((c) => c.startsWith(parts[0].toLowerCase()));
      if (m.length === 1) setInput(`${m[0]} `);
      else if (m.length > 1) push(<span className="text-fg-3">{m.join("  ")}</span>);
    } else if (parts[0].toLowerCase() === "open") {
      const prefix = parts.slice(1).join(" ").toLowerCase();
      const m = targets.filter((t) => t.startsWith(prefix));
      if (m.length === 1) setInput(`open ${m[0]}`);
      else if (m.length > 1) push(<span className="text-fg-3">{m.join("  ")}</span>);
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      run(input);
      if (input.trim()) setHistory((h) => [input.trim(), ...h].slice(0, 50));
      setHIndex(-1);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(hIndex + 1, history.length - 1);
      if (history[next] !== undefined) {
        setHIndex(next);
        setInput(history[next]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = hIndex - 1;
      setHIndex(Math.max(next, -1));
      setInput(next < 0 ? "" : history[next]);
    } else if (e.key === "Tab") {
      if (input.trim()) {
        e.preventDefault();
        complete();
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  }

  return (
    <div className="border border-line-2 bg-black" onClick={() => inputRef.current?.focus()}>
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="label">rio@raf — zsh — 80×24</span>
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-2 bg-ink-700" />
          <span className="size-2 bg-ink-700" />
          <span className="size-2 bg-acid" />
        </div>
      </div>
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label="Output terminal"
        className="mono h-[340px] overflow-y-auto px-4 py-4 text-[0.8125rem] leading-[1.7] md:h-[400px]"
      >
        {lines.map((l) => (
          <div key={l.id} className="whitespace-pre-wrap break-words">
            {l.node}
          </div>
        ))}
        <div className="flex items-center">
          <Prompt />
          <label htmlFor="terminal-input" className="sr-only">
            Perintah terminal
          </label>
          <input
            id="terminal-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            className="min-w-0 flex-1 bg-transparent text-fg caret-acid focus:outline-none"
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-line px-4 py-3 md:hidden">
        {["help", "about", "projects", "skills", "contact", "clear"].map((c) => (
          <button
            key={c}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              run(c);
            }}
            className="mono min-h-9 border border-line-2 px-3 text-xs text-fg-2 active:border-acid"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return <span className="text-acid">{children}</span>;
}

function Table({ rows }: { rows: ReactNode[][] }) {
  return (
    <div className="my-1 max-w-full overflow-x-auto">
      <div className="grid gap-x-6 whitespace-nowrap" style={{ gridTemplateColumns: `repeat(${rows[0]?.length ?? 1}, auto)`, justifyContent: "start" }}>
        {rows.map((r, i) =>
          r.map((cell, j) => (
            <span key={`${i}-${j}`} className={cn(j === r.length - 1 && "text-fg-2")}>
              {cell}
            </span>
          )),
        )}
      </div>
    </div>
  );
}
