/** Grafik batang SVG sederhana — tanpa library, data nyata dari AnalyticsDaily. */
export function BarChart({ data }: { data: { day: string; views: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.views));
  const w = 600;
  const h = 140;
  const bw = w / data.length;
  return (
    <figure>
      <svg viewBox={`0 0 ${w} ${h + 18}`} className="w-full" role="img" aria-label="Pageview 30 hari terakhir">
        {[0.5, 1].map((t) => (
          <line key={t} x1="0" x2={w} y1={h - h * t} y2={h - h * t} stroke="rgba(255,255,255,0.06)" />
        ))}
        {data.map((d, i) => {
          const bh = (d.views / max) * (h - 4);
          return (
            <g key={d.day}>
              <rect x={i * bw + 1.5} y={h - bh} width={bw - 3} height={Math.max(bh, d.views ? 1 : 0)} fill={i === data.length - 1 ? "#c6f432" : "#3a3a3e"}>
                <title>{`${d.day}: ${d.views} views`}</title>
              </rect>
            </g>
          );
        })}
        <text x="0" y={h + 14} fill="#6b6b66" fontSize="10" fontFamily="monospace">
          {data[0]?.day}
        </text>
        <text x={w} y={h + 14} fill="#6b6b66" fontSize="10" fontFamily="monospace" textAnchor="end">
          {data[data.length - 1]?.day}
        </text>
      </svg>
      <figcaption className="mono mt-1 text-[0.6875rem] text-fg-3">max {max} / hari</figcaption>
    </figure>
  );
}
