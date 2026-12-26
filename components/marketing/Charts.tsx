'use client';

import React from 'react';

export interface ChartDatum {
  label: string;
  value: number;
  color?: string;
}

export function BarChartSvg({
  data,
  height = 200,
  unit = '',
}: {
  data: ChartDatum[];
  height?: number;
  unit?: string;
}) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center text-xs text-slate-400" style={{ height }}>
        No data yet
      </div>
    );
  }
  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const width = 460;
  const padBottom = 34;
  const padTop = 22;
  const innerH = height - padBottom - padTop;
  const barSlot = width / data.length;
  const barW = Math.min(48, Math.max(14, barSlot * 0.56));

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label="Bar chart">
      {[0, 0.5, 1].map((tick) => {
        const y = padTop + innerH * (1 - tick);
        return (
          <line
            key={tick}
            x1={0}
            x2={width}
            y1={y}
            y2={y}
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeWidth={1}
            strokeDasharray={tick === 0 ? undefined : '3 3'}
          />
        );
      })}
      {data.map((d, i) => {
        const h = (d.value / maxVal) * innerH;
        const x = i * barSlot + (barSlot - barW) / 2;
        const y = padTop + innerH - h;
        return (
          <g key={`${d.label}-${i}`}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={Math.max(2, h)}
              rx={5}
              fill={d.color || '#A7451F'}
            >
              <title>{`${d.label}: ${d.value}${unit}`}</title>
            </rect>
            <text
              x={x + barW / 2}
              y={Math.max(13, y - 6)}
              textAnchor="middle"
              className="fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold"
            >
              {d.value}
              {unit}
            </text>
            <text
              x={x + barW / 2}
              y={height - 10}
              textAnchor="middle"
              className="fill-slate-500 dark:fill-slate-400 text-[10px]"
            >
              {d.label.length > 10 ? `${d.label.slice(0, 9)}…` : d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function AreaTrendSvg({
  data,
  height = 200,
  color = '#A7451F',
  maxFixed,
}: {
  data: ChartDatum[];
  height?: number;
  color?: string;
  maxFixed?: number;
}) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center text-xs text-slate-400" style={{ height }}>
        No historical runs yet
      </div>
    );
  }
  const width = 460;
  const padX = 28;
  const padTop = 20;
  const padBottom = 30;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;
  const maxVal = maxFixed ?? Math.max(1, ...data.map((d) => d.value));

  const pts = data.map((d, i) => {
    const x = data.length === 1 ? width / 2 : padX + (i / (data.length - 1)) * innerW;
    const y = padTop + innerH - (d.value / maxVal) * innerH;
    return { x, y, ...d };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath =
    pts.length > 1
      ? `${linePath} L ${pts[pts.length - 1].x} ${padTop + innerH} L ${pts[0].x} ${padTop + innerH} Z`
      : '';

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label="Trend chart">
      {[0, 0.5, 1].map((tick) => {
        const y = padTop + innerH * (1 - tick);
        return (
          <line
            key={tick}
            x1={padX}
            x2={width - padX}
            y1={y}
            y2={y}
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeDasharray={tick === 0 ? undefined : '3 3'}
          />
        );
      })}
      {areaPath ? <path d={areaPath} fill={color} opacity={0.12} /> : null}
      {pts.length > 1 ? (
        <path d={linePath} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
      ) : null}
      {pts.map((p, i) => (
        <g key={`${p.label}-${i}`}>
          <circle cx={p.x} cy={p.y} r={4.5} fill={color}>
            <title>{`${p.label}: ${p.value}`}</title>
          </circle>
          <text
            x={p.x}
            y={Math.max(12, p.y - 9)}
            textAnchor="middle"
            className="fill-slate-700 dark:fill-slate-200 text-[10px] font-semibold"
          >
            {p.value}
          </text>
          <text
            x={p.x}
            y={height - 8}
            textAnchor="middle"
            className="fill-slate-500 dark:fill-slate-400 text-[10px]"
          >
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function ScoreGauge({
  score,
  label,
  size = 104,
}: {
  score: number;
  label: string;
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const r = 40;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - clamped / 100);
  const color = clamped >= 85 ? '#059669' : clamped >= 55 ? '#d97706' : '#dc2626';

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`${label} score ${clamped}`}>
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          className="text-slate-200 dark:text-slate-800"
        />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
        />
        <text
          x="50"
          y="55"
          textAnchor="middle"
          className="fill-slate-900 dark:fill-slate-100 text-[22px] font-bold"
        >
          {clamped}
        </text>
      </svg>
      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{label}</span>
    </div>
  );
}
