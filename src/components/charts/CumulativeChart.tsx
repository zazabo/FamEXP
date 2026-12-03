import type { SeriesPoint } from '../../db/analytics';
import { axisMoney, niceMax } from './scale';

interface Props {
  points: SeriesPoint[];
  /** Month: the month's budget as a flat line. Year: built from each month's budget, cumulatively. */
  budgetMode: 'flat' | 'cumulative' | 'none';
  flatBudgetCents: number | null;
  selected: number | null;
  onSelect: (i: number | null) => void;
  ariaLabel: string;
}

const W = 340;
const H = 190;
const PAD = { top: 12, right: 10, bottom: 24, left: 46 };

/**
 * Running total through the period (2px line, theme primary) against the budget (dashed):
 * shows whether spending is ahead of the budget's pace. Future days are not drawn.
 */
export function CumulativeChart({ points, budgetMode, flatBudgetCents, selected, onSelect, ariaLabel }: Props) {
  const { spent: cum, budget: budgetCum } = cumulative(points);
  const lastReal = points.reduce((last, p, i) => (p.future ? last : i), -1);
  const budgetMax = budgetMode === 'flat' ? (flatBudgetCents ?? 0) : budgetMode === 'cumulative' ? (budgetCum[budgetCum.length - 1] ?? 0) : 0;
  const top = niceMax(Math.max(1, cum[cum.length - 1] ?? 0, budgetMax));
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (points.length <= 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
  const y = (v: number) => PAD.top + plotH - (v / top) * plotH;
  const line = cum.slice(0, lastReal + 1).map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const budgetPath = budgetMode === 'cumulative'
    ? budgetCum.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
    : '';
  const step = points.length > 12 ? Math.ceil(points.length / 6) : 1;
  const slot = plotW / Math.max(1, points.length);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={ariaLabel}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onSelect(null)}>
      {[0, top / 2, top].map((v) => (
        <g key={v}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} className={v === 0 ? 'chart-axis' : 'chart-grid'} />
          <text x={PAD.left - 6} y={y(v) + 3.5} textAnchor="end" className="chart-tick">{axisMoney(v)}</text>
        </g>
      ))}
      {budgetMode === 'flat' && flatBudgetCents ? (
        <line className="chart-budget" x1={PAD.left} x2={W - PAD.right} y1={y(flatBudgetCents)} y2={y(flatBudgetCents)} />
      ) : null}
      {budgetPath && <path className="chart-budget" d={budgetPath} fill="none" />}
      {line && <path className="chart-line" d={line} fill="none" />}
      {selected !== null && selected <= lastReal && (
        <circle cx={x(selected)} cy={y(cum[selected]!)} r={4.5} className="chart-dot" />
      )}
      {points.map((p, i) => (
        <g key={p.key}>
          {(i % step === 0 || i === points.length - 1) && (
            <text x={x(i)} y={H - 8} textAnchor="middle" className={`chart-tick${selected === i ? ' chart-tick-on' : ''}`}>{p.label}</text>
          )}
          <rect x={x(i) - slot / 2} y={PAD.top} width={slot} height={plotH + PAD.bottom} fill="transparent"
            onPointerEnter={(e) => e.pointerType === 'mouse' && onSelect(i)}
            onClick={(e) => onSelect(selected === i && (e.nativeEvent as PointerEvent).pointerType !== 'mouse' ? null : i)}>
            <title>{p.fullLabel}</title>
          </rect>
        </g>
      ))}
    </svg>
  );
}

/** Running totals for a series (shared with the tooltip). */
export function cumulative(points: SeriesPoint[]): { spent: number[]; budget: number[] } {
  const spent: number[] = [];
  const budget: number[] = [];
  let a = 0;
  let b = 0;
  points.forEach((p) => {
    a += p.cents;
    b += p.budgetCents ?? 0;
    spent.push(a);
    budget.push(b);
  });
  return { spent, budget };
}
