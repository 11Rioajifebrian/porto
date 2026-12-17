/**
 * Konten awal — dipindahkan apa adanya dari komponen lama (ProjectSection, SkillSection,
 * AboutSection, ContactSection, HeroText) + proyek prioritas dari brief.
 *
 * ATURAN: tidak ada data yang dikarang. Field yang belum diketahui dibiarkan kosong
 * (tidak ditampilkan di publik, ditandai "perlu dilengkapi" di admin).
 */
import type { ProjectDTO, SettingsDTO, SkillDTO, TimelineDTO, LabDTO } from "../types";

type SeedProject = Omit<ProjectDTO, "id" | "updatedAt">;
type SeedSkill = Omit<SkillDTO, "id">;
type SeedTimeline = Omit<TimelineDTO, "id"> & { seedKey: string };
type SeedLab = Omit<LabDTO, "id">;

const microlink = (url: string) =>
  `https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=true&meta=false&embed=screenshot.url&viewport.width=1280&viewport.height=800`;

const base = {
  year: "",
  thumbnail: "",
  gallery: [],
  featured: false,
  links: { repo: "", demo: "" },
  caseStudy: {},
  published: true,
  status: "unspecified" as const,
};

export const SEED_PROJECTS: SeedProject[] = [
  {
    ...base,
    slug: "bm25-document-search",
    title: "BM25 Document Search System",
    category: "Search System",
    summary:
      "Sistem pencarian dokumen administrasi menggunakan Python, Flask, MongoDB, Tesseract OCR, dan algoritma ranking BM25.",
    tech: ["Python", "Flask", "MongoDB", "Tesseract OCR", "BM25"],
    featured: true,
    order: 1,
  },
  {
    ...base,
    slug: "hpp-calculator",
    title: "HPP Calculator & Product Costing",
    category: "Web Application",
    summary:
      "Web app gratis untuk menghitung Harga Pokok Produksi (HPP), harga jual, profit margin, hingga BEP — dirancang untuk UMKM dan produsen rumahan, tanpa login dan seluruh data tersimpan di browser.",
    tech: ["Next.js", "TypeScript", "Tailwind"],
    thumbnail: microlink("https://calculator-hpp.rioajifebrian.my.id/"),
    links: { repo: "", demo: "https://calculator-hpp.rioajifebrian.my.id/" },
    status: "live",
    featured: true,
    order: 2,
  },
  {
    ...base,
    slug: "personal-finance-app",
    title: "Personal Finance Application",
    category: "Mobile Application",
    summary:
      "Aplikasi pencatatan keuangan pribadi dengan visualisasi grafik pemasukan dan pengeluaran bulanan serta laporan keuangan.",
    tech: ["Flutter", "Dart", "SQLite"],
    featured: true,
    order: 3,
  },
  {
    ...base,
    slug: "network-monitoring-system",
    title: "Network Monitoring System",
    category: "Networking",
    summary: "Eksplorasi sistem monitoring jaringan dan konektivitas berbasis MikroTik.",
    tech: ["MikroTik"],
    featured: true,
    order: 4,
  },
  {
    ...base,
    slug: "sistem-pencarian-data-penduduk",
    title: "Sistem Pencarian Data Penduduk",
    category: "Search System",
    summary:
      "Aplikasi web pencarian data penduduk menggunakan algoritma Vector Space Model (VSM) dengan pembobotan TF-IDF dan Fuzzy Matching untuk Kelurahan Pasir Wan Salim. Dikembangkan sebagai skripsi S1 Teknik Informatika.",
    tech: ["PHP", "MySQL", "TF-IDF", "VSM"],
    thumbnail: "/projects/pencarian_penduduk.png",
    status: "completed",
    order: 5,
  },
  {
    ...base,
    slug: "manajemen-peserta-diklat",
    title: "Manajemen Peserta Diklat",
    category: "Information System",
    summary:
      "Sistem informasi manajemen peserta pendidikan dan pelatihan (diklat) dengan fitur registrasi, absensi, penilaian, dan sertifikasi peserta secara digital.",
    tech: ["Laravel", "MySQL", "PHP"],
    thumbnail: "/projects/manajemen_diklat.png",
    order: 6,
  },
  {
    ...base,
    slug: "zkp-e-voting",
    title: "ZKP E-Voting System",
    category: "Web Application",
    summary: "Sistem e-voting berbasis Zero Knowledge Proof untuk menjamin privasi dan integritas suara pemilih.",
    tech: ["Next.js", "TypeScript", "PostgreSQL"],
    order: 7,
  },
  {
    ...base,
    slug: "inventory-management-app",
    title: "Inventory Management App",
    category: "Information System",
    summary: "Aplikasi manajemen stok barang dengan fitur laporan, notifikasi stok menipis, dan dashboard analitik.",
    tech: ["Laravel", "MySQL", "PHP"],
    order: 8,
  },
  {
    ...base,
    slug: "aplikasi-kasir",
    title: "Aplikasi Kasir",
    category: "Mobile Application",
    summary:
      "Aplikasi point of sale (POS) mobile untuk manajemen transaksi, katalog produk, laporan penjualan harian, dan cetak struk via Bluetooth printer.",
    tech: ["Flutter", "Dart", "SQLite"],
    order: 9,
  },
  {
    ...base,
    slug: "heart-attack-prediction",
    title: "Heart Attack Prediction",
    category: "Machine Learning",
    summary:
      "Sistem prediksi risiko serangan jantung menggunakan algoritma machine learning berbasis data klinis pasien seperti tekanan darah, kolesterol, dan detak jantung.",
    tech: ["Python", "React", "TypeScript"],
    order: 10,
  },
  {
    ...base,
    slug: "portfolio-website",
    title: "Personal Developer Platform",
    category: "Web Application",
    year: "2026",
    summary:
      "Website ini: platform portofolio dengan CMS admin, AI assistant multi-model, terminal interaktif, dan pencarian global.",
    tech: ["Next.js", "TypeScript", "Tailwind", "MongoDB"],
    links: { repo: "https://github.com/11Rioajifebrian/new-portofolio", demo: "" },
    status: "live",
    order: 11,
  },
];

export const SEED_SKILLS: SeedSkill[] = [
  { name: "HTML", category: "Frontend", level: 90 },
  { name: "CSS", category: "Frontend", level: 85 },
  { name: "JavaScript", category: "Frontend", level: 80 },
  { name: "TypeScript", category: "Frontend", level: 70 },
  { name: "React JS", category: "Frontend", level: 75 },
  { name: "Next.js", category: "Frontend", level: 72 },
  { name: "Tailwind", category: "Frontend", level: 80 },
  { name: "PHP", category: "Backend", level: 80 },
  { name: "Python", category: "Backend", level: 70 },
  { name: "Java", category: "Backend", level: 65 },
  { name: "Laravel", category: "Backend", level: 75 },
  { name: "Flutter", category: "Mobile", level: 60 },
  { name: "MySQL", category: "Database", level: 80 },
  { name: "PostgreSQL", category: "Database", level: 70 },
  { name: "MongoDB", category: "Database", level: 60 },
  { name: "Docker", category: "Infrastructure", level: 55 },
].map((s, i) => ({ ...s, order: i + 1, featured: s.level >= 75 }));

export const SEED_TIMELINE: SeedTimeline[] = [
  {
    seedKey: "edu-ump",
    type: "education",
    title: "S1 Teknik Informatika",
    org: "Universitas Muhammadiyah Pontianak",
    location: "Pontianak",
    start: "2021",
    end: "2025",
    description:
      "Skripsi: Sistem Pencarian Data Penduduk Berbasis Web menggunakan Vector Space Model (VSM) dengan pembobotan TF-IDF dan Fuzzy Matching.",
    link: "",
    order: 1,
  },
];

export const SEED_LAB: SeedLab[] = [
  {
    code: "EXP-001",
    slug: "ai-curhat",
    title: "Curhat — Empathetic Chat",
    category: "AI Exploration",
    summary:
      "Prototype teman ngobrol berbasis Gemini dengan persona empatik, aturan panjang balasan adaptif, dan protokol keselamatan untuk percakapan krisis.",
    tech: ["Next.js", "AI SDK", "Gemini"],
    status: "active",
    link: "/lab/curhat",
    repo: "",
    date: "2026-06",
    published: true,
  },
  {
    code: "EXP-002",
    slug: "ai-model-fallback",
    title: "Multi-model Fallback Chain",
    category: "AI Exploration",
    summary:
      "Assistant portofolio yang mencoba lima model Gemini secara berurutan dan berpindah otomatis saat terkena rate limit (429) atau layanan sibuk (503).",
    tech: ["AI SDK", "Gemini", "Streaming"],
    status: "active",
    link: "",
    repo: "",
    date: "2026-06",
    published: true,
  },
  {
    code: "EXP-003",
    slug: "hyperspeed-webgl",
    title: "Hyperspeed — WebGL Road",
    category: "Web Development",
    summary:
      "Visual jalan raya prosedural dengan shader distorsi, bloom, dan SMAA. Kini berjalan hanya di hero dan berhenti saat tidak terlihat.",
    tech: ["Three.js", "GLSL", "postprocessing"],
    status: "active",
    link: "/",
    repo: "",
    date: "2026-06",
    published: true,
  },
  {
    code: "EXP-004",
    slug: "developer-terminal",
    title: "Developer Terminal",
    category: "Web Development",
    summary:
      "Terminal berbasis browser yang membaca data langsung dari CMS: help, about, projects, skills, contact, open, dengan history dan autocomplete.",
    tech: ["React", "TypeScript"],
    status: "active",
    link: "/#terminal",
    repo: "",
    date: "2026-12",
    published: true,
  },
];

export const DEFAULT_SETTINGS: SettingsDTO = {
  availability: {
    status: "open",
    label: "Tersedia untuk kolaborasi",
    note: "",
    updatedAt: null,
  },
  profile: {
    name: "Rio Aji Febrian",
    role: "Software Developer / IT Enthusiast",
    headline: "Building Digital Experiences Through Code & Systems.",
    intro:
      "Saya mengeksplorasi teknologi dan membangun solusi digital melalui pengembangan aplikasi, pengelolaan sistem, database, dan infrastruktur jaringan.",
    location: "Pontianak, Indonesia",
    email: "rioajifebrian00@gmail.com",
    socials: {
      github: "https://github.com/11Rioajifebrian",
      linkedin: "",
      instagram: "",
      whatsapp: "6281528412661",
    },
  },
  resume: {
    summary:
      "Lulusan S1 Teknik Informatika Universitas Muhammadiyah Pontianak. Tertarik pada pengembangan web fullstack, sistem informasi, sistem pencarian berbasis information retrieval, database, dan infrastruktur jaringan — dari backend logic hingga antarmuka yang rapi.",
    pdfUrl: "",
  },
};

/** Narasi About — diambil dari bio yang sudah ada. Dapat diedit di sini. */
export const ABOUT_STORY = [
  {
    label: "Profil",
    body: "Saya Rio Aji Febrian, lulusan Teknik Informatika Universitas Muhammadiyah Pontianak. Tertarik pada pengembangan web fullstack, sistem informasi, dan eksplorasi teknologi baru — dari backend logic hingga tampilan antarmuka yang rapi.",
  },
  {
    label: "Riset",
    body: "Skripsi saya berfokus pada sistem pencarian data penduduk berbasis web menggunakan algoritma Vector Space Model (VSM) dengan pembobotan TF-IDF dan Fuzzy Matching, dikembangkan untuk Kelurahan Pasir Wan Salim.",
  },
  {
    label: "Cara kerja",
    body: "Hanya seseorang lulusan Teknik Informatika yang suka coba-coba.",
  },
];

/** Domain kemampuan — editorial, dikaitkan ke teknologi yang benar-benar ada di skills/proyek. */
export const CAPABILITIES = [
  {
    no: "01",
    title: "Application Development",
    body: "Aplikasi web dan mobile dari model data hingga antarmuka: Laravel, Next.js, dan Flutter.",
    keywords: ["Next.js", "React JS", "TypeScript", "Laravel", "PHP", "Flutter"],
  },
  {
    no: "02",
    title: "Search & Data Systems",
    body: "Information retrieval — VSM, TF-IDF, BM25, fuzzy matching, OCR — untuk membuat data administratif bisa ditemukan.",
    keywords: ["Python", "Flask", "BM25", "TF-IDF", "VSM", "Tesseract OCR"],
  },
  {
    no: "03",
    title: "Database Management",
    body: "Desain skema relasional dan dokumen, query, serta pengelolaan data untuk sistem informasi.",
    keywords: ["MySQL", "PostgreSQL", "MongoDB", "SQLite"],
  },
  {
    no: "04",
    title: "Network Infrastructure",
    body: "Eksplorasi konfigurasi dan monitoring jaringan berbasis MikroTik serta containerization.",
    keywords: ["MikroTik", "Docker"],
  },
];
