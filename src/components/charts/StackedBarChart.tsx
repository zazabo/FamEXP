import type { Bucket } from '../../db/analytics';
import { axisMoney, niceMax } from './scale';

export interface StackSeries {
  id: string;
  name: string;
  color: string;
}

interface Props {
  buckets: Bucket[];
  /** Series in a fixed order (bottom → top). */
  series: StackSeries[];
  selected: number | null;
  onSelect: (i: number | null) => void;
  ariaLabel: string;
}

const W = 340;
const H = 190;
const PAD = { top: 12, right: 6, bottom: 24, left: 46 };
const GAP = 1.5; // surface gap between stacked segments

/** How the category mix changes over the period: one stacked column per bucket. */
export function StackedBarChart({ buckets, series, selected, onSelect, ariaLabel }: Props) {
  const top = niceMax(Math.max(1, ...buckets.map((b) => b.cents)));
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const slot = plotW / buckets.length;
  const barW = Math.max(4, Math.min(28, slot * 0.62));
  const y = (v: number) => PAD.top + plotH - (v / top) * plotH;
  const thin = buckets.length > 8;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={ariaLabel}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onSelect(null)}>
      {[0, top / 2, top].map((v) => (
        <g key={v}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} className={v === 0 ? 'chart-axis' : 'chart-grid'} />
          <text x={PAD.left - 6} y={y(v) + 3.5} textAnchor="end" className="chart-tick">{axisMoney(v)}</text>
        </g>
      ))}
      {buckets.map((b, i) => {
        const cx = PAD.left + slot * i + slot / 2;
        const segs = series.map((s) => ({ s, v: b.byCategory[s.id] ?? 0 })).filter((x) => x.v > 0);
        let acc = 0;
        return (
          <g key={b.key}>
            {segs.map(({ s, v }, k) => {
              const y0 = y(acc);
              acc += v;
              const y1 = y(acc);
              const isTop = k === segs.length - 1;
              const h = Math.max(1, y0 - y1 - (isTop ? 0 : GAP));
              const r = isTop ? Math.min(4, barW / 2, h) : 0;
              const yTop = y0 - h;
              const x0 = cx - barW / 2;
              return (
                <path key={s.id} fill={s.color}
                  d={`M${x0},${y0} V${yTop + r} Q${x0},${yTop} ${x0 + r},${yTop} H${x0 + barW - r} Q${x0 + barW},${yTop} ${x0 + barW},${yTop + r} V${y0} Z`} />
              );
            })}
            {(!thin || i % 2 === 0 || selected === i) && (
              <text x={cx} y={H - 8} textAnchor="middle" className={`chart-tick${selected === i ? ' chart-tick-on' : ''}`}>{b.label}</text>
            )}
            <rect x={PAD.left + slot * i} y={PAD.top} width={slot} height={plotH + PAD.bottom} fill="transparent"
              onPointerEnter={(e) => e.pointerType === 'mouse' && onSelect(i)}
              onClick={(e) => onSelect(selected === i && (e.nativeEvent as PointerEvent).pointerType !== 'mouse' ? null : i)}>
              <title>{b.fullLabel}</title>
            </rect>
          </g>
        );
      })}
    </svg>
  );
}
