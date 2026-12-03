import { useId, useMemo, useState } from 'react';
import { Globe, MapPin, Smartphone, TabletSmartphone } from 'lucide-react';
import type { PromSeries } from '../../services/monitoringApi';

const PALETTE_LIGHT = [
  '#0052CC', // corporate cobalt
  '#E50246', // cineplanet magenta
  '#059669', // crisp emerald
  '#D97706', // warm amber
  '#7C3AED', // violet
  '#0891B2', // cyan
  '#EA580C', // orange
  '#DB2777', // rose
  '#4F46E5', // indigo
];

const PALETTE_DARK = [
  '#38BDF8',
  '#FB7185',
  '#34D399',
  '#FBBF24',
  '#A78BFA',
  '#22D3EE',
  '#FB923C',
  '#F472B6',
  '#818CF8',
];

export type ValueUnit = 'percent' | 'seconds' | 'rps' | 'rpm' | 'bytesPerSec' | 'mib' | 'count';

export function formatMetricValue(v: number | null | undefined, unit: ValueUnit): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  switch (unit) {
    case 'percent':
      return `${v.toFixed(v >= 99.9 || v === 0 ? 1 : 2)}%`;
    case 'seconds':
      return v < 1 ? `${Math.round(v * 1000)} ms` : `${v.toFixed(2)} s`;
    case 'rps':
      return `${v.toFixed(3)} req/s`;
    case 'rpm':
      return v === 0 ? '0 /min' : v >= 10 ? `${Math.round(v)} /min` : `${v.toFixed(1).replace(/\.0$/, '')} /min`;
    case 'mib':
      return `${v.toFixed(1)} MiB`;
    case 'bytesPerSec': {
      if (v >= 1024 * 1024) return `${(v / (1024 * 1024)).toFixed(2)} MB/s`;
      if (v >= 1024) return `${(v / 1024).toFixed(1)} KB/s`;
      return `${Math.round(v)} B/s`;
    }
    case 'count':
      return v >= 10 ? String(Math.round(v)) : v.toFixed(1).replace(/\.0$/, '');
  }
}

function formatAxisTime(tsSec: number): string {
  return new Date(tsSec * 1000).toLocaleTimeString('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function buildSmoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  if (pts.length === 2) {
    return `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)} L${pts[1].x.toFixed(1)},${pts[1].y.toFixed(1)}`;
  }

  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    const minY = Math.min(p1.y, p2.y);
    const maxY = Math.max(p1.y, p2.y);
    const safeCp1y = Math.max(minY, Math.min(maxY, cp1y));
    const safeCp2y = Math.max(minY, Math.min(maxY, cp2y));

    d += ` C${cp1x.toFixed(1)},${safeCp1y.toFixed(1)} ${cp2x.toFixed(1)},${safeCp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

/* -------------------------------------------------------------------------- */
/* 1. RadialKpiRing — Apple-style circular ring with soft halo                */
/* -------------------------------------------------------------------------- */
export function RadialKpiRing({
  percent,
  color,
  trackColor,
  size = 56,
  strokeWidth = 5.5,
}: {
  percent: number;
  color: string;
  trackColor: string;
  size?: number;
  strokeWidth?: number;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - clamped / 100);

  return (
    <div className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={strokeWidth} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 650ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <span
        className="absolute h-2.5 w-2.5 rounded-full opacity-20"
        style={{ backgroundColor: color }}
      />
      <span
        className="absolute h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. MiniSparkline — Sleek micro-trend curve inside KPI & Server cards       */
/* -------------------------------------------------------------------------- */
export function MiniSparkline({
  values,
  color,
  height = 38,
}: {
  values: number[];
  color: string;
  height?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const clean = values.slice(-28);

  if (clean.length < 2) {
    return (
      <div className="flex items-end" style={{ height }}>
        <div className="h-[2px] w-full rounded-full opacity-25" style={{ backgroundColor: color }} />
      </div>
    );
  }

  const W = 220;
  const H = height;
  const padY = 4;
  const minV = Math.min(...clean);
  const maxV = Math.max(...clean);
  const span = Math.max(0.0001, maxV - minV);

  const coords = clean.map((v, idx) => ({
    x: (idx / (clean.length - 1)) * W,
    y: H - padY - ((v - minV) / span) * (H - padY * 2),
  }));

  // If completely flat, draw cleanly near middle-bottom
  const isFlat = maxV - minV < 0.0001;
  const finalCoords = isFlat
    ? clean.map((_, idx) => ({ x: (idx / (clean.length - 1)) * W, y: H * 0.65 }))
    : coords;

  const lineD = buildSmoothPath(finalCoords);
  const areaD = `${lineD} L${W},${H} L0,${H} Z`;
  const last = finalCoords[finalCoords.length - 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" style={{ height }}>
      <defs>
        <linearGradient id={`sp-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#sp-${uid})`} />
      <path d={lineD} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last.x} cy={last.y} r="3" fill={color} />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. TimeSeriesChart — Stripe / Apple editorial SVG time-series card         */
/* -------------------------------------------------------------------------- */
interface TimeSeriesChartProps {
  title: string;
  subtitle?: string;
  badge?: string;
  series: PromSeries[];
  unit: ValueUnit;
  dark: boolean;
  height?: number;
  compact?: boolean;
  wide?: boolean;
  zeroIsHealthy?: boolean;
  threshold?: { value: number; label: string; color?: string };
  customColors?: string[];
  emptyMessage?: string;
}

export function TimeSeriesChart({
  title,
  subtitle,
  badge,
  series,
  unit,
  dark,
  height = 215,
  compact = false,
  wide = false,
  zeroIsHealthy = false,
  threshold,
  customColors,
  emptyMessage = 'Sin actividad registrada en esta ventana.',
}: TimeSeriesChartProps) {
  const uid = useId().replace(/:/g, '');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});

  const colors = customColors ?? (dark ? PALETTE_DARK : PALETTE_LIGHT);
  const visibleSeries = useMemo(
    () => series.filter((s) => !hidden[s.id] && s.points.length > 0),
    [series, hidden],
  );

  const { minTs, maxTs, maxVal, allTimestamps, stats } = useMemo(() => {
    let mnT = Infinity;
    let mxT = -Infinity;
    let dataMax = 0;
    const tsSet = new Set<number>();

    for (const s of visibleSeries) {
      for (const p of s.points) {
        if (p.ts < mnT) mnT = p.ts;
        if (p.ts > mxT) mxT = p.ts;
        if (p.val > dataMax) dataMax = p.val;
        tsSet.add(p.ts);
      }
    }
    if (!Number.isFinite(mnT)) {
      const now = Math.floor(Date.now() / 1000);
      mnT = now - 900;
      mxT = now;
    }
    if (mxT === mnT) mxT = mnT + 60;

    // Summary stats for primary series
    const primaryPts = visibleSeries[0]?.points ?? [];
    const primaryVals = primaryPts.map((p) => p.val);
    const pMax = primaryVals.length ? Math.max(...primaryVals) : null;
    const pAvg = primaryVals.length
      ? primaryVals.reduce((a, b) => a + b, 0) / primaryVals.length
      : null;

    let mxV = dataMax;
    if (threshold && (unit === 'percent' || dataMax >= threshold.value * 0.45)) {
      mxV = Math.max(mxV, threshold.value * 1.08);
    }

    if (unit === 'count' || unit === 'rpm') {
      mxV = Math.max(4, Math.ceil((mxV * 1.2) / 4) * 4);
    } else if (unit === 'seconds') {
      mxV = mxV <= 0 ? 0.25 : Math.max(0.25, mxV * 1.35);
    } else if (mxV <= 0) {
      mxV = unit === 'percent' ? 100 : 1;
    } else {
      mxV = mxV * 1.15;
    }
    if (unit === 'percent' && mxV > 100 && mxV < 120) mxV = 100;

    return {
      minTs: mnT,
      maxTs: mxT,
      maxVal: mxV,
      allTimestamps: Array.from(tsSet).sort((a, b) => a - b),
      stats: { max: pMax, avg: pAvg },
    };
  }, [visibleSeries, threshold, unit]);

  const W = wide ? 1040 : compact ? 440 : 620;
  const H = height;
  const padL = wide ? 64 : compact ? 54 : 58;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const axisFontSize = compact ? '11' : wide ? '11' : '10';

  const xOf = (ts: number) => padL + ((ts - minTs) / (maxTs - minTs)) * plotW;
  const yOf = (v: number) => padT + plotH - (Math.max(0, Math.min(v, maxVal)) / maxVal) * plotH;

  const hoverTs = hoverIdx !== null && allTimestamps[hoverIdx] ? allTimestamps[hoverIdx] : null;
  const hoverOnRight = hoverTs !== null ? (hoverTs - minTs) / (maxTs - minTs) > 0.55 : false;

  const cardCls = dark ? 'sre-card-dark text-slate-100' : 'sre-card-light text-slate-900';
  const mutedCls = dark ? 'text-slate-400' : 'text-slate-500';
  const gridStroke = dark ? '#1E293B' : '#EEF2F7';

  const headlineVal = useMemo(() => {
    if (visibleSeries.length === 0) return null;
    if (visibleSeries.length === 1) return visibleSeries[0].latest;
    return visibleSeries.reduce((m, s) => Math.max(m, s.latest ?? 0), 0);
  }, [visibleSeries]);

  return (
    <div className={`flex flex-col justify-between rounded-[22px] p-5 sm:p-6 ${cardCls}`}>
      {/* Card Header */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-[14.5px] font-bold tracking-tight truncate">{title}</h3>
            {badge && (
              <span
                className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                  dark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className={`mt-0.5 text-[11.5px] truncate ${mutedCls}`}>{subtitle}</p>}
        </div>

        {headlineVal !== null && (
          <div className="shrink-0 text-right">
            {zeroIsHealthy && headlineVal === 0 ? (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-bold ${
                  dark
                    ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {unit === 'percent' ? '0% · Ideal' : '0 · Sin fallos'}
              </span>
            ) : (
              <span
                className={`inline-flex items-center rounded-xl border px-3 py-1 font-mono text-[12.5px] font-bold tabular-nums ${
                  dark
                    ? 'border-slate-700 bg-slate-800/80 text-sky-300'
                    : 'border-slate-200/90 bg-slate-50/90 text-slate-900'
                }`}
              >
                {formatMetricValue(headlineVal, unit)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* SVG Plot Area */}
      {visibleSeries.length === 0 ? (
        <div
          className={`flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 text-center text-xs ${
            dark
              ? 'border-slate-800 bg-slate-900/40 text-slate-400'
              : 'border-slate-200 bg-slate-50/70 text-slate-500'
          }`}
          style={{ height }}
        >
          <span className="mb-1.5 h-2 w-2 rounded-full bg-emerald-500/70" />
          <p className="max-w-xs leading-relaxed">{emptyMessage}</p>
        </div>
      ) : (
        <div className="relative">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full select-none overflow-visible"
            onMouseLeave={() => setHoverIdx(null)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const relX = ((e.clientX - rect.left) / rect.width) * W;
              const ratio = Math.max(0, Math.min(1, (relX - padL) / plotW));
              const targetTs = minTs + ratio * (maxTs - minTs);
              let best = 0;
              let bestDist = Infinity;
              for (let i = 0; i < allTimestamps.length; i++) {
                const d = Math.abs(allTimestamps[i] - targetTs);
                if (d < bestDist) {
                  bestDist = d;
                  best = i;
                }
              }
              setHoverIdx(best);
            }}
          >
            <defs>
              {visibleSeries.map((s) => {
                const origIdx = series.findIndex((x) => x.id === s.id);
                const col = colors[(origIdx >= 0 ? origIdx : 0) % colors.length];
                return (
                  <linearGradient key={`g-${s.id}`} id={`grad-${uid}-${origIdx}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={col} stopOpacity={dark ? 0.3 : 0.22} />
                    <stop offset="65%" stopColor={col} stopOpacity={dark ? 0.08 : 0.05} />
                    <stop offset="100%" stopColor={col} stopOpacity={0.0} />
                  </linearGradient>
                );
              })}
            </defs>

            {/* Gridlines + Y-axis labels */}
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const val = maxVal * (1 - frac);
              const y = padT + plotH * frac;
              return (
                <g key={frac}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={W - padR}
                    y2={y}
                    stroke={gridStroke}
                    strokeWidth={frac === 1 ? '1.2' : '1'}
                    strokeDasharray={frac === 1 ? undefined : '3 5'}
                  />
                  <text
                    x={padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize={axisFontSize}
                    fontFamily="JetBrains Mono, ui-monospace, monospace"
                    fill={dark ? '#94A3B8' : '#64748B'}
                  >
                    {formatMetricValue(val, unit)}
                  </text>
                </g>
              );
            })}

            {/* Threshold reference line when inside visible scale */}
            {threshold && threshold.value <= maxVal && (
              <g>
                <line
                  x1={padL}
                  y1={yOf(threshold.value)}
                  x2={W - padR}
                  y2={yOf(threshold.value)}
                  stroke={threshold.color ?? '#E11D48'}
                  strokeWidth="1.25"
                  strokeDasharray="5 4"
                  strokeOpacity="0.75"
                />
                <rect
                  x={W - padR - Math.max(58, threshold.label.length * 6.2 + 14)}
                  y={yOf(threshold.value) - 16}
                  width={Math.max(58, threshold.label.length * 6.2 + 14)}
                  height={15}
                  rx={5}
                  fill={dark ? '#1E293B' : '#FFF1F2'}
                  stroke={threshold.color ?? '#E11D48'}
                  strokeOpacity="0.35"
                  strokeWidth="0.8"
                />
                <text
                  x={W - padR - 7}
                  y={yOf(threshold.value) - 5.5}
                  textAnchor="end"
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, ui-monospace, monospace"
                  fill={threshold.color ?? '#E11D48'}
                >
                  {threshold.label}
                </text>
              </g>
            )}

            {/* Smooth silk-gradient area + line + live beacon on primary endpoint */}
            {visibleSeries.map((s, visIdx) => {
              const origIdx = series.findIndex((x) => x.id === s.id);
              const col = colors[(origIdx >= 0 ? origIdx : 0) % colors.length];
              const coords = s.points.map((p) => ({ x: xOf(p.ts), y: yOf(p.val) }));
              const lineD = buildSmoothPath(coords);
              const areaD =
                coords.length > 1
                  ? `${lineD} L${coords[coords.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${coords[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`
                  : '';
              const lastPt = coords[coords.length - 1];

              return (
                <g key={s.id}>
                  {visibleSeries.length <= 4 && areaD && (
                    <path d={areaD} fill={`url(#grad-${uid}-${origIdx})`} />
                  )}
                  <path
                    d={lineD}
                    fill="none"
                    stroke={col}
                    strokeWidth="2.3"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  {visIdx === 0 && lastPt && hoverTs === null && (
                    <g>
                      <circle cx={lastPt.x} cy={lastPt.y} r="6.5" fill={col} className="sre-beacon-ring" />
                      <circle
                        cx={lastPt.x}
                        cy={lastPt.y}
                        r="3.2"
                        fill={col}
                        stroke={dark ? '#0F172A' : '#FFFFFF'}
                        strokeWidth="1.8"
                      />
                    </g>
                  )}
                </g>
              );
            })}

            {/* X-axis timestamps */}
            {(compact ? [0, 0.5, 1] : [0, 0.33, 0.66, 1]).map((frac) => {
              const ts = minTs + (maxTs - minTs) * frac;
              const x = padL + plotW * frac;
              return (
                <text
                  key={frac}
                  x={x}
                  y={H - 7}
                  textAnchor={frac === 0 ? 'start' : frac === 1 ? 'end' : 'middle'}
                  fontSize={axisFontSize}
                  fontFamily="JetBrains Mono, ui-monospace, monospace"
                  fill="#94A3B8"
                >
                  {formatAxisTime(ts)}
                </text>
              );
            })}

            {/* Hover crosshair & focus dots */}
            {hoverTs !== null && (
              <g>
                <line
                  x1={xOf(hoverTs)}
                  y1={padT}
                  x2={xOf(hoverTs)}
                  y2={padT + plotH}
                  stroke={dark ? '#94A3B8' : '#64748B'}
                  strokeWidth="1"
                  strokeOpacity="0.45"
                  strokeDasharray="3 3"
                />
                {visibleSeries.map((s) => {
                  const pt = s.points.find((p) => p.ts === hoverTs);
                  if (!pt) return null;
                  const origIdx = series.findIndex((x) => x.id === s.id);
                  const col = colors[(origIdx >= 0 ? origIdx : 0) % colors.length];
                  return (
                    <g key={s.id}>
                      <circle cx={xOf(pt.ts)} cy={yOf(pt.val)} r="6.5" fill={col} fillOpacity="0.18" />
                      <circle
                        cx={xOf(pt.ts)}
                        cy={yOf(pt.val)}
                        r="3.6"
                        fill={col}
                        stroke={dark ? '#0F172A' : '#FFFFFF'}
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}
              </g>
            )}
          </svg>

          {/* Elevated Glass Tooltip */}
          {hoverTs !== null && (
            <div
              className={`pointer-events-none absolute top-2 z-20 min-w-[180px] rounded-2xl border px-3.5 py-2.5 text-[11px] shadow-2xl backdrop-blur-md ${
                hoverOnRight ? 'left-16' : 'right-2'
              } ${
                dark
                  ? 'border-slate-700 bg-slate-900/95 text-slate-100'
                  : 'border-slate-200/90 bg-white/95 text-slate-900'
              }`}
            >
              <p
                className={`mb-1.5 border-b pb-1 font-mono text-[10px] font-semibold ${
                  dark ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'
                }`}
              >
                {formatAxisTime(hoverTs)}
              </p>
              <div className="space-y-1">
                {visibleSeries.slice(0, 6).map((s) => {
                  const pt = s.points.find((p) => p.ts === hoverTs) ?? s.points[s.points.length - 1];
                  const origIdx = series.findIndex((x) => x.id === s.id);
                  const col = colors[(origIdx >= 0 ? origIdx : 0) % colors.length];
                  return (
                    <div key={s.id} className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-1.5 truncate max-w-[140px]">
                        <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: col }} />
                        <span className="truncate font-medium">{s.label}</span>
                      </span>
                      <span className="font-mono font-bold tabular-nums">{formatMetricValue(pt?.val, unit)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Legend Pills + Quick Window Stats */}
      {series.length > 0 && (
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5 ${
            dark ? 'border-slate-800' : 'border-slate-100'
          }`}
        >
          <div className="flex flex-wrap gap-1.5">
            {series.slice(0, 6).map((s, idx) => {
              const col = colors[idx % colors.length];
              const isHidden = !!hidden[s.id];
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setHidden((prev) => ({ ...prev, [s.id]: !prev[s.id] }))}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                    isHidden ? 'opacity-35 line-through' : 'opacity-100'
                  } ${
                    dark
                      ? 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                      : 'border-slate-200/80 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: col }} />
                  <span className="max-w-[145px] truncate">{s.label}</span>
                  {s.latest !== null && (
                    <span className={`font-mono text-[10.5px] font-bold tabular-nums ${dark ? 'text-slate-200' : 'text-slate-900'}`}>
                      {formatMetricValue(s.latest, unit)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {stats.max !== null && stats.avg !== null && (
            <div className={`flex items-center gap-3 font-mono text-[10.5px] tabular-nums ${mutedCls}`}>
              <span>
                Máx <strong className={dark ? 'text-slate-200' : 'text-slate-700'}>{formatMetricValue(stats.max, unit)}</strong>
              </span>
              <span>
                Prom <strong className={dark ? 'text-slate-200' : 'text-slate-700'}>{formatMetricValue(stats.avg, unit)}</strong>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. HorizontalBarPanel — Crisp horizontal progress breakdown                */
/* -------------------------------------------------------------------------- */
export interface BarItem {
  label: string;
  tag: string;
  value: number;
  color: string;
}

export function HorizontalBarPanel({
  title,
  subtitle,
  items,
  dark,
  emptyMessage,
  headerRight,
  footerSlot,
}: {
  title: string;
  subtitle?: string;
  items: BarItem[];
  dark: boolean;
  emptyMessage: string;
  headerRight?: React.ReactNode;
  footerSlot?: React.ReactNode;
}) {
  const maxVal = Math.max(1, ...items.map((i) => i.value));
  const totalVal = items.reduce((acc, i) => acc + i.value, 0);
  const cardCls = dark ? 'sre-card-dark text-slate-100' : 'sre-card-light text-slate-900';
  const mutedCls = dark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className={`flex flex-col rounded-[22px] p-5 sm:p-6 ${cardCls}`}>
      <div className="mb-4 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-display text-[14.5px] font-bold tracking-tight">{title}</h3>
          {subtitle && <p className={`mt-0.5 text-[11.5px] ${mutedCls}`}>{subtitle}</p>}
        </div>
        {headerRight}
      </div>

      {items.length === 0 ? (
        <div
          className={`flex flex-1 min-h-[176px] flex-col items-center justify-center rounded-2xl border border-dashed px-6 text-center text-xs ${
            dark
              ? 'border-slate-800 bg-slate-900/40 text-slate-400'
              : 'border-slate-200 bg-slate-50/70 text-slate-500'
          }`}
        >
          <p className="leading-relaxed">{emptyMessage}</p>
        </div>
      ) : (
        <div className="flex-1 space-y-3.5 max-h-[255px] overflow-y-auto pr-1">
          {items.map((item, idx) => {
            const pct = totalVal > 0 ? Math.round((item.value / totalVal) * 100) : 0;
            return (
              <div key={`${item.label}-${item.tag}-${idx}`} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="inline-flex h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-semibold">{item.label}</span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase ${
                        dark ? 'bg-slate-800 text-slate-300' : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {item.tag}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                    <span className={`text-[10.5px] ${mutedCls}`}>{pct}%</span>
                    <span className="text-xs font-bold">{item.value}</span>
                  </div>
                </div>
                <div className={`h-2.5 w-full overflow-hidden rounded-full ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(5, (item.value / maxVal) * 100)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {footerSlot && (
        <div className={`mt-4 border-t pt-3.5 ${dark ? 'border-slate-800' : 'border-slate-100'}`}>
          {footerSlot}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. BranchChannelSpotlight — Hero Bento: Interactive Donut + Branch Ranking */
/* -------------------------------------------------------------------------- */
export interface MultichannelEntry {
  channel: string;
  cinema: string;
  count: number;
}

function prettyCinemaName(raw: string): string {
  const clean = raw.replace(/^CP-/, '').replace(/-Lima$/, '');
  const map: Record<string, string> = {
    SanMiguel: 'Cineplanet San Miguel',
    Miraflores: 'Cineplanet Miraflores',
    Salaverry: 'Cineplanet Salaverry',
    Primavera: 'Cineplanet Primavera',
    SanBorja: 'Cineplanet San Borja',
    Norte: 'Cineplanet Norte',
    Alcazar: 'Cineplanet Alcázar',
  };
  return map[clean] ?? `Cineplanet ${clean}`;
}

export function BranchChannelSpotlight({
  entries,
  dark,
}: {
  entries: MultichannelEntry[];
  dark: boolean;
}) {
  const [hoveredChannel, setHoveredChannel] = useState<'web' | 'ios' | 'android' | null>(null);
  const cardCls = dark ? 'sre-card-dark text-slate-100' : 'sre-card-light text-slate-900';
  const mutedCls = dark ? 'text-slate-400' : 'text-slate-500';

  const { totals, totalAll, branches } = useMemo(() => {
    const chTotals = { web: 0, ios: 0, android: 0 };
    const chBranches = {
      web: new Set<string>(),
      ios: new Set<string>(),
      android: new Set<string>(),
    };
    const branchMap = new Map<
      string,
      { raw: string; name: string; web: number; ios: number; android: number; total: number }
    >();

    for (const row of entries) {
      const k = row.channel.toLowerCase();
      const bucket: 'web' | 'ios' | 'android' = k.includes('ios')
        ? 'ios'
        : k.includes('android')
          ? 'android'
          : 'web';

      chTotals[bucket] += row.count;
      chBranches[bucket].add(row.cinema);

      const prev = branchMap.get(row.cinema) ?? {
        raw: row.cinema,
        name: prettyCinemaName(row.cinema),
        web: 0,
        ios: 0,
        android: 0,
        total: 0,
      };
      prev[bucket] += row.count;
      prev.total += row.count;
      branchMap.set(row.cinema, prev);
    }

    const sortedBranches = Array.from(branchMap.values()).sort((a, b) => b.total - a.total);
    return {
      totals: {
        web: { count: chTotals.web, branches: chBranches.web.size },
        ios: { count: chTotals.ios, branches: chBranches.ios.size },
        android: { count: chTotals.android, branches: chBranches.android.size },
      },
      totalAll: chTotals.web + chTotals.ios + chTotals.android,
      branches: sortedBranches,
    };
  }, [entries]);

  const maxBranchTotal = Math.max(1, ...branches.map((b) => b.total));

  const channels = [
    {
      key: 'web' as const,
      label: 'Portal Web',
      desc: 'Navegador escritorio y móvil',
      color: '#E50246',
      icon: Globe,
      iconBg: dark ? 'bg-rose-500/15 text-rose-300' : 'bg-rose-50 text-[#E50246]',
      pillBg: dark ? 'bg-rose-500/15 text-rose-300' : 'bg-rose-50 text-[#E50246]',
      count: totals.web.count,
      branches: totals.web.branches,
    },
    {
      key: 'ios' as const,
      label: 'App iPhone (iOS)',
      desc: 'App nativa SwiftUI',
      color: '#0052CC',
      icon: Smartphone,
      iconBg: dark ? 'bg-sky-500/15 text-sky-300' : 'bg-blue-50 text-[#0052CC]',
      pillBg: dark ? 'bg-sky-500/15 text-sky-300' : 'bg-blue-50 text-[#0052CC]',
      count: totals.ios.count,
      branches: totals.ios.branches,
    },
    {
      key: 'android' as const,
      label: 'App Android',
      desc: 'App nativa Kotlin',
      color: '#059669',
      icon: TabletSmartphone,
      iconBg: dark ? 'bg-emerald-500/15 text-emerald-300' : 'bg-emerald-50 text-[#059669]',
      pillBg: dark ? 'bg-emerald-500/15 text-emerald-300' : 'bg-emerald-50 text-[#059669]',
      count: totals.android.count,
      branches: totals.android.branches,
    },
  ];

  // Interactive SVG Donut geometry
  const donutSize = 176;
  const donutStroke = 20;
  const donutR = (donutSize - donutStroke) / 2;
  const donutCirc = 2 * Math.PI * donutR;

  const donutSegments = useMemo(() => {
    if (totalAll <= 0) return [];
    let accRatio = 0;
    const gap = 0.012;
    return channels
      .filter((c) => c.count > 0)
      .map((c) => {
        const ratio = c.count / totalAll;
        const startOffset = donutCirc * (1 - accRatio);
        const segLen = Math.max(4, donutCirc * Math.max(0.01, ratio - gap));
        accRatio += ratio;
        return { ...c, segLen, startOffset, pct: Math.round(ratio * 100) };
      });
  }, [channels, totalAll, donutCirc]);

  const activeFocus = hoveredChannel ? channels.find((c) => c.key === hoveredChannel) : null;

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      {/* LEFT BENTO (5 cols): Interactive Donut + 3 Platform Channels */}
      <div className={`flex flex-col justify-between rounded-[24px] p-6 xl:col-span-5 ${cardCls}`}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-[16px] font-extrabold tracking-tight">
              Distribución por Canal
            </h3>
            <p className={`mt-0.5 text-xs ${mutedCls}`}>
              Desde dónde compran tus clientes en tiempo real
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-bold ${
              dark
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            En vivo
          </span>
        </div>

        {/* Center Donut Ring */}
        <div className="my-5 flex items-center justify-center">
          <div className="relative flex items-center justify-center" style={{ width: donutSize, height: donutSize }}>
            <svg width={donutSize} height={donutSize} viewBox={`0 0 ${donutSize} ${donutSize}`} className="-rotate-90">
              <circle
                cx={donutSize / 2}
                cy={donutSize / 2}
                r={donutR}
                fill="none"
                stroke={dark ? '#1E293B' : '#F1F5F9'}
                strokeWidth={donutStroke}
              />
              {donutSegments.map((seg) => {
                const isDim = hoveredChannel !== null && hoveredChannel !== seg.key;
                const isHover = hoveredChannel === seg.key;
                return (
                  <circle
                    key={seg.key}
                    cx={donutSize / 2}
                    cy={donutSize / 2}
                    r={donutR}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isHover ? donutStroke + 3 : donutStroke}
                    strokeLinecap="round"
                    strokeDasharray={`${seg.segLen} ${donutCirc - seg.segLen}`}
                    strokeDashoffset={seg.startOffset}
                    opacity={isDim ? 0.3 : 1}
                    className="cursor-pointer transition-all duration-300"
                    onMouseEnter={() => setHoveredChannel(seg.key)}
                    onMouseLeave={() => setHoveredChannel(null)}
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="font-mono text-[32px] font-extrabold leading-none tracking-tight tabular-nums">
                {activeFocus ? activeFocus.count : totalAll}
              </p>
              <p className={`mt-1 text-[11px] font-semibold ${mutedCls}`}>
                {activeFocus ? activeFocus.label : 'compras reales'}
              </p>
              {activeFocus && totalAll > 0 && (
                <span
                  className="mt-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold text-white"
                  style={{ backgroundColor: activeFocus.color }}
                >
                  {Math.round((activeFocus.count / totalAll) * 100)}%
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Channel Rows */}
        <div className="space-y-2">
          {channels.map((ch) => {
            const Icon = ch.icon;
            const pct = totalAll > 0 ? Math.round((ch.count / totalAll) * 100) : 0;
            const active = hoveredChannel === ch.key;
            return (
              <div
                key={ch.key}
                onMouseEnter={() => setHoveredChannel(ch.key)}
                onMouseLeave={() => setHoveredChannel(null)}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 transition-all cursor-default ${
                  active
                    ? dark
                      ? 'border-slate-600 bg-slate-800/80'
                      : 'border-slate-300 bg-slate-50 shadow-2xs'
                    : dark
                      ? 'border-slate-800/90 bg-slate-900/40'
                      : 'border-slate-100 bg-slate-50/55 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${ch.iconBg}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[13px] font-bold truncate">{ch.label}</p>
                    <p className={`text-[11px] truncate ${mutedCls}`}>
                      {ch.branches} {ch.branches === 1 ? 'sede activa' : 'sedes activas'} · {ch.desc}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 font-mono tabular-nums">
                  <span className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${ch.pillBg}`}>{pct}%</span>
                  <span className="min-w-[26px] text-right text-[15px] font-extrabold">{ch.count}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT BENTO (7 cols): Lima Cinema Branches Ranking with Stacked Multi-Channel Bars */}
      <div className={`flex flex-col justify-between rounded-[24px] p-6 xl:col-span-7 ${cardCls}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-[16px] font-extrabold tracking-tight">
              Movimientos por Sucursal de Lima
            </h3>
            <p className={`mt-0.5 text-xs ${mutedCls}`}>
              Comparativa en vivo de compras confirmadas por cine y plataforma (Web, iPhone y Android)
            </p>
          </div>
          <div className={`flex flex-wrap items-center gap-3 rounded-xl border px-3 py-1.5 text-[11px] font-semibold ${
            dark ? 'border-slate-800 bg-slate-900/70 text-slate-300' : 'border-slate-200/80 bg-slate-50/80 text-slate-600'
          }`}>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E50246]" />
              Web
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0052CC]" />
              iPhone
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#059669]" />
              Android
            </span>
          </div>
        </div>

        {branches.length === 0 ? (
          <div
            className={`my-6 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-12 text-center text-xs ${
              dark ? 'border-slate-800 text-slate-400' : 'border-slate-200 bg-slate-50/60 text-slate-500'
            }`}
          >
            <MapPin className="mb-2 h-6 w-6 opacity-50" />
            <p>Aún no hay compras registradas. Haz una compra en el Portal Web, iPhone o Android para ver cada sucursal aquí.</p>
          </div>
        ) : (
          <div className="mt-5 flex-1 space-y-3.5">
            {branches.map((br, idx) => {
              const sharePct = totalAll > 0 ? Math.round((br.total / totalAll) * 100) : 0;
              const barWidthPct = Math.max(12, (br.total / maxBranchTotal) * 100);
              const isLeader = idx === 0;
              return (
                <div
                  key={br.raw}
                  className={`rounded-2xl border p-4 transition-all ${
                    isLeader
                      ? dark
                        ? 'border-sky-500/30 bg-sky-500/[0.06]'
                        : 'border-[#004A8C]/15 bg-gradient-to-r from-[#F5F9FF] via-white to-white'
                      : dark
                        ? 'border-slate-800/90 bg-slate-900/40 hover:bg-slate-900/70'
                        : 'border-slate-200/75 bg-white hover:border-slate-300/80'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-extrabold ${
                          isLeader
                            ? 'bg-[#004A8C] text-white shadow-xs'
                            : dark
                              ? 'bg-slate-800 text-slate-300'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <span className="font-display text-[14px] font-extrabold tracking-tight">{br.name}</span>
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px] font-semibold tabular-nums">
                        {br.web > 0 && (
                          <span
                            className={`rounded-full px-2.5 py-0.5 ${
                              dark ? 'bg-rose-500/15 text-rose-300' : 'bg-rose-50 text-[#E50246]'
                            }`}
                          >
                            Web · {br.web}
                          </span>
                        )}
                        {br.ios > 0 && (
                          <span
                            className={`rounded-full px-2.5 py-0.5 ${
                              dark ? 'bg-sky-500/15 text-sky-300' : 'bg-blue-50 text-[#0052CC]'
                            }`}
                          >
                            iOS · {br.ios}
                          </span>
                        )}
                        {br.android > 0 && (
                          <span
                            className={`rounded-full px-2.5 py-0.5 ${
                              dark ? 'bg-emerald-500/15 text-emerald-300' : 'bg-emerald-50 text-[#059669]'
                            }`}
                          >
                            Android · {br.android}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-baseline gap-2.5 font-mono tabular-nums">
                      <span className={`text-[11px] font-medium ${mutedCls}`}>{sharePct}%</span>
                      <span className="text-[15px] font-extrabold">
                        {br.total} <span className={`text-[11px] font-semibold ${mutedCls}`}>{br.total === 1 ? 'compra' : 'compras'}</span>
                      </span>
                    </div>
                  </div>

                  {/* Multi-channel stacked bar */}
                  <div className={`mt-3 h-3 w-full overflow-hidden rounded-full p-[2px] ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                    <div
                      className="flex h-full gap-[2px] overflow-hidden rounded-full transition-all duration-500"
                      style={{ width: `${barWidthPct}%` }}
                    >
                      {br.web > 0 && (
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${(br.web / br.total) * 100}%`, backgroundColor: '#E50246' }}
                          title={`Portal Web: ${br.web}`}
                        />
                      )}
                      {br.ios > 0 && (
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${(br.ios / br.total) * 100}%`, backgroundColor: '#0052CC' }}
                          title={`App iPhone (iOS): ${br.ios}`}
                        />
                      )}
                      {br.android > 0 && (
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${(br.android / br.total) * 100}%`, backgroundColor: '#059669' }}
                          title={`App Android: ${br.android}`}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5 text-[11px] ${
            dark ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'
          }`}
        >
          <span>
            {branches.length} {branches.length === 1 ? 'sucursal con actividad' : 'sucursales activas en Lima'}
          </span>
          <span className="font-mono font-semibold tabular-nums">
            Actualización automática cada 2s
          </span>
        </div>
      </div>
    </div>
  );
}
