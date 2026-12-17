import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell flex min-h-dvh flex-col justify-center py-24">
      <p className="label mb-6">RAF/404 — Not found</p>
      <h1 className="display-xl">
        404<span className="text-acid">.</span>
      </h1>
      <div className="equator mt-10" style={{ ["--equator-w" as string]: "12%" }} />
      <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <p className="lede max-w-md">Halaman ini tidak ada, atau sudah dipindahkan.</p>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/" className="link-u">← Index</Link>
          <Link href="/projects" className="link-u">Works</Link>
          <Link href="/journal" className="link-u">Journal</Link>
          <Link href="/contact" className="link-u">Contact</Link>
        </nav>
      </div>
    </main>
  );
}
