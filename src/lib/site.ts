export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://rioajifebrian.my.id").replace(/\/$/, "");

export const SITE = {
  name: "Rio Aji Febrian",
  shortName: "RAF",
  title: "Rio Aji Febrian — Software Developer",
  description:
    "Personal developer platform Rio Aji Febrian: membangun aplikasi, sistem pencarian, database, dan infrastruktur jaringan.",
  locale: "id_ID",
  coordinates: "0°02′S 109°20′E",
};

/** Halaman utama — dipakai navbar, footer, command palette, sitemap, dan terminal. */
export const PAGES = [
  { no: "00", label: "Index", href: "/", description: "Home — digital identity" },
  { no: "01", label: "About", href: "/about", description: "Behind the code: profil, pendidikan, perjalanan" },
  { no: "02", label: "Works", href: "/projects", description: "Selected works & case studies" },
  { no: "03", label: "Lab", href: "/lab", description: "Developer lab: eksperimen & prototype" },
  { no: "04", label: "Journal", href: "/journal", description: "Tech journal: artikel teknis" },
  { no: "05", label: "Resume", href: "/resume", description: "Resume profesional & download PDF" },
  { no: "06", label: "Contact", href: "/contact", description: "Kontak, ketersediaan kerja, guestbook" },
] as const;
