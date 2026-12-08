"use client";

// Lightweight custom SVG charts — no chart library.
export interface ChartPoint {
  label: string;
  value: number;
}

export function BarChart({
  data,
  height = 220,
  barColor = "#2563eb",
}: {
  data: ChartPoint[];
  height?: number;
  barColor?: string;
}) {
  if (data.length === 0) {
    return <p className="py-8 text-center text-sm text-slate-500">No data to chart yet.</p>;
  }
  const max = Math.max(...data.map((d) => d.value), 1);
  const W = 640;
  const H = height;
  const padL = 8;
  const padB = 46;
  const padT = 12;
  const gap = 10;
  const bw = Math.max(18, (W - padL * 2 - gap * (data.length - 1)) / data.length);
  const chartH = H - padB - padT;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Bar chart">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line
          key={f}
          x1={padL}
          x2={W - padL}
          y1={padT + chartH * (1 - f)}
          y2={padT + chartH * (1 - f)}
          stroke="rgba(148,163,184,0.15)"
          strokeDasharray="3 4"
        />
      ))}
      {data.map((d, i) => {
        const h = Math.max(2, (d.value / max) * chartH);
        const x = padL + i * (bw + gap);
        const y = padT + chartH - h;
        return (
          <g key={d.label}>
            <rect x={x} y={y} width={bw} height={h} rx={6} fill={barColor} opacity={0.9} />
            <text x={x + bw / 2} y={y - 6} textAnchor="middle" fontSize={13} fontWeight={700} fill="#f1f5f9">
              {d.value}
            </text>
            <text
              x={x + bw / 2}
              y={H - 28}
              textAnchor="middle"
              fontSize={11}
              fill="#94a3b8"
              transform={`rotate(-18 ${x + bw / 2} ${H - 28})`}
            >
              {d.label.length > 14 ? `${d.label.slice(0, 13)}…` : d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function LineChart({
  data,
  height = 200,
}: {
  data: ChartPoint[];
  height?: number;
}) {
  if (data.length === 0) {
    return <p className="py-8 text-center text-sm text-slate-500">No data to chart yet.</p>;
  }
  const W = 640;
  const H = height;
  const padL = 34;
  const padR = 14;
  const padT = 16;
  const padB = 30;
  const max = Math.max(...data.map((d) => d.value), 1);
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;
  const x = (i: number) => padL + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (v: number) => padT + innerH - (v / max) * innerH;
  const line = data.map((d, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(" ");
  const area = `${line} L${x(data.length - 1).toFixed(1)},${(padT + innerH).toFixed(1)} L${x(0).toFixed(1)},${(padT + innerH).toFixed(1)} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Line chart">
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line
            x1={padL}
            x2={W - padR}
            y1={padT + innerH * (1 - f)}
            y2={padT + innerH * (1 - f)}
            stroke="rgba(148,163,184,0.15)"
            strokeDasharray="3 4"
          />
          <text x={padL - 6} y={padT + innerH * (1 - f) + 4} textAnchor="end" fontSize={11} fill="#94a3b8">
            {Math.round(max * f)}
          </text>
        </g>
      ))}
      <path d={area} fill="rgba(56,189,248,0.15)" stroke="none" />
      <path d={line} fill="none" stroke="#38bdf8" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {data.map((d, i) => (
        <g key={d.label}>
          <circle cx={x(i)} cy={y(d.value)} r={4} fill="#0a1628" stroke="#38bdf8" strokeWidth={2.5} />
          <text x={x(i)} y={y(d.value) - 10} textAnchor="middle" fontSize={12} fontWeight={700} fill="#f1f5f9">
            {d.value}
          </text>
          <text x={x(i)} y={H - 10} textAnchor="middle" fontSize={11} fill="#94a3b8">
            {d.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
