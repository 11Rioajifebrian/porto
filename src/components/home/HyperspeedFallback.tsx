/**
 * Placeholder statis untuk Hyperspeed: garis perspektif menuju titik hilang.
 * Tampil saat WebGL sedang dimuat, saat prefers-reduced-motion aktif, atau bila WebGL tidak tersedia.
 */
export function HyperspeedFallback() {
  const lines = Array.from({ length: 13 }, (_, i) => i - 6);
  return (
    <div className="absolute inset-0 bg-black" aria-hidden="true">
      <svg className="absolute inset-0 size-full" viewBox="0 0 1200 400" preserveAspectRatio="none">
        {lines.map((i) => (
          <line
            key={i}
            x1="600"
            y1="150"
            x2={600 + i * 220}
            y2="400"
            stroke={i === -1 || i === 1 ? "#c6f432" : "rgba(255,255,255,0.14)"}
            strokeOpacity={i === -1 || i === 1 ? 0.55 : 1}
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {[170, 200, 245, 310, 400].map((y) => (
          <line key={y} x1="0" x2="1200" y1={y} y2={y} stroke="rgba(255,255,255,0.06)" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    </div>
  );
}
