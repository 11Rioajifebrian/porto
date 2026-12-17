# rioajifebrian.my.id — Personal Developer Platform

Portfolio dan platform pribadi Rio Aji Febrian: case study proyek, Developer Lab, Tech Journal, resume, kontak, terminal interaktif, global search, dan dashboard admin untuk mengelola semua konten.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · MongoDB/Mongoose · AI SDK + Gemini · Vercel.

## Menjalankan secara lokal

```bash
npm install
cp .env.example .env.local   # lalu isi nilainya (lihat di bawah)
npm run dev                  # http://localhost:3000
```

Perintah lain: `npm run build`, `npm start`, `npm run lint`, `npx tsc --noEmit`.

## Environment variables

| Variabel | Wajib | Keterangan |
|---|---|---|
| `MONGODB_URI` | ya* | Koneksi MongoDB Atlas. Tanpa ini situs memakai konten seed bawaan (read-only); admin, form kontak, guestbook, dan analytics tidak aktif. |
| `GOOGLE_GENERATIVE_AI_API_KEY` | ya | AI Assistant dan `/lab/curhat`. |
| `ADMIN_EMAIL` | ya | Email login admin. |
| `ADMIN_PASSWORD_HASH` | ya | Hash scrypt, dibuat dengan skrip di bawah. |
| `SESSION_SECRET` | ya | ≥ 32 karakter acak, untuk menandatangani cookie sesi. |
| `NEXT_PUBLIC_SITE_URL` | disarankan | URL publik, dipakai untuk metadata, sitemap, dan OG image. |
| `MONGODB_DNS_SERVERS` | tidak | Hanya untuk dev lokal bila muncul `querySrv ECONNREFUSED`; contoh `1.1.1.1,8.8.8.8`. Jangan diset di Vercel. |

Membuat kredensial admin:

```bash
node scripts/hash-password.mjs "password-minimal-12-karakter"
# → mencetak ADMIN_PASSWORD_HASH=... dan SESSION_SECRET=...
```

Format hash memakai pemisah `:` (bukan `$`), jadi aman ditempel langsung ke `.env.local` maupun Vercel.

## Admin (`/admin`)

1. Login dengan `ADMIN_EMAIL` dan password yang di-hash di atas. Sesi berlaku 8 jam; login dibatasi 5 percobaan per 15 menit.
2. Saat database masih kosong, halaman Overview menampilkan tombol **Import initial content**: proyek, skill, pendidikan, eksperimen Lab, dan pengaturan dari situs lama. Aman dijalankan berulang; data yang sudah ada tidak ditimpa.
3. Kelola: Projects (termasuk case study Markdown dan meter kelengkapan), Articles (draft/publish), Skills, Experience & Education, Lab, Messages, Guestbook (sembunyikan/hapus), dan Settings & Resume (availability, profil, tautan sosial, ringkasan resume, URL PDF).

Perubahan dari admin langsung tampil di halaman publik (cache invalidation per tag). Bagian konten yang kosong tidak dirender di situs; situs tidak pernah menampilkan angka atau klaim yang tidak berasal dari data.

## Analytics

- **Vercel Web Analytics:** komponen `<Analytics />` sudah terpasang; aktifkan *Web Analytics* di dashboard proyek Vercel.
- **First-party:** `POST /api/track` menyimpan agregat harian (pageview, klik repo/demo, perintah terminal) di MongoDB tanpa cookie dan tanpa menyimpan IP. Bot dan halaman admin tidak dihitung. Hasilnya tampil di Overview admin.

## Struktur singkat

```
src/app/(site)/        halaman publik: /, about, projects, projects/[slug], lab, lab/curhat, journal, journal/[slug], resume, contact
src/app/admin/         login, panel admin, server actions (_actions/)
src/app/api/           chat, curhat, feedback, search, track
src/proxy.ts           proteksi optimistik /admin (Next 16: pengganti middleware)
src/lib/               db, sesi (jose), auth (scrypt), DAL, rate limit, validasi (zod), markdown (marked + shiki)
src/lib/data/          query publik (di-cache dengan tag) dan query admin
src/lib/content/seed.ts  konten awal
src/models/            model Mongoose
src/components/        ui, site, home, projects, journal, lab, terminal, search, assistant, admin, ...
```

## Keamanan

- Setiap halaman dan server action admin memverifikasi sesi di server (`verifySession`), tidak hanya di `proxy.ts`.
- Form publik: validasi zod di client dan server, honeypot, cek waktu pengisian, dan rate limit (MongoDB, TTL).
- Endpoint AI: batas jumlah dan panjang pesan, rate limit, isi percakapan tidak di-log.
- Header keamanan (`X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS, `nosniff`) diatur di `next.config.ts`.
