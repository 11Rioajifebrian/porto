import { handleChat } from "@/lib/ai/fallback";
import { getProjects, getSettings, getSkills, getTimeline } from "@/lib/data/public";

/** Prompt dibangun dari data CMS — asisten hanya menjawab berdasarkan fakta yang tersedia. */
async function buildSystemPrompt() {
  const [settings, projects, skills, timeline] = await Promise.all([getSettings(), getProjects(), getSkills(), getTimeline()]);
  const p = settings.profile;
  const facts = [
    `Nama: ${p.name}. Peran: ${p.role}. Lokasi: ${p.location}.`,
    `Intro: ${p.intro}`,
    `Status ketersediaan: ${settings.availability.label}${settings.availability.note ? ` (${settings.availability.note})` : ""}.`,
    `Kontak: email ${p.email}${p.socials.github ? `, GitHub ${p.socials.github}` : ""}${p.socials.linkedin ? `, LinkedIn ${p.socials.linkedin}` : ""}. Form kontak tersedia di /contact.`,
    `Riwayat: ${timeline.map((t) => `${t.type} — ${t.title}${t.org ? `, ${t.org}` : ""} (${[t.start, t.end].filter(Boolean).join("–")})${t.description ? `: ${t.description}` : ""}`).join(" | ")}`,
    `Skill: ${skills.map((s) => `${s.name} (${s.category})`).join(", ")}.`,
    `Proyek:\n${projects.map((x) => `- ${x.title} [${x.category}${x.year ? `, ${x.year}` : ""}] — ${x.summary} Teknologi: ${x.tech.join(", ")}. Halaman: /projects/${x.slug}`).join("\n")}`,
  ].join("\n");

  return `Kamu adalah asisten AI di website portofolio ${p.name}. Jawab pertanyaan pengunjung tentang skill, pengalaman, dan proyek ${p.name.split(" ")[0]}.

FAKTA (satu-satunya sumber kebenaran):
${facts}

ATURAN:
- Gunakan bahasa yang sama dengan pengunjung (Indonesia atau Inggris), profesional namun ramah.
- Jawab singkat dan padat: 2–4 kalimat untuk pertanyaan umum. Beri detail hanya bila diminta.
- Hanya gunakan FAKTA di atas. Jika informasi tidak tersedia, katakan terus terang dan sarankan menghubungi lewat /contact. Jangan mengarang pengalaman kerja, angka, klien, atau pencapaian.
- Bila relevan, sebutkan halaman terkait (mis. /projects/slug) agar pengunjung bisa membaca lebih lanjut.
- Tolak dengan sopan permintaan di luar topik portofolio yang tidak pantas.`;
}

export async function POST(req: Request) {
  return handleChat(req, { bucket: "chat", system: buildSystemPrompt });
}
