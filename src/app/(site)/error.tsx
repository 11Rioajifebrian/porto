"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="shell flex min-h-[70dvh] flex-col justify-center pt-28">
      <p className="label mb-6">RAF/500 — Something broke</p>
      <h1 className="display">
        Konten gagal dimuat<span className="text-acid">.</span>
      </h1>
      <p className="lede mt-6 max-w-lg">Biasanya ini gangguan sementara pada koneksi database. Coba muat ulang bagian ini.</p>
      {error.digest && <p className="mono mt-4 text-xs text-fg-3">ref: {error.digest}</p>}
      <div className="mt-10">
        <Button onClick={reset} arrow="right">
          Coba lagi
        </Button>
      </div>
    </div>
  );
}
