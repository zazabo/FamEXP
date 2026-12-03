import { ArrowDown, ArrowUp } from 'lucide-react';
import type { ComparisonRow } from '../../db/analytics';
import { formatMoney } from '../../i18n/format';
import { chartColor } from '../../theme/tokens';

interface Props {
  rows: ComparisonRow[];
  currentLabel: string;
  previousLabel: string;
  newLabel: string;
}

/**
 * Per category: this period (category colour) above the previous one (neutral), on one
 * shared scale, with the difference in € and %. Arrows + text carry the direction, not colour.
 */
export function ComparisonChart({ rows, currentLabel, previousLabel, newLabel }: Props) {
  const max = Math.max(1, ...rows.flatMap((r) => [r.currentCents, r.previousCents]));
  return (
    <>
      <div className="compare-legend" aria-hidden="true">
        <span><span className="swatch" style={{ background: 'linear-gradient(90deg, var(--c-chart-1) 0 34%, var(--c-chart-2) 34% 67%, var(--c-chart-3) 67%)' }} /> {currentLabel}</span>
        <span><span className="swatch" style={{ background: 'var(--c-border)' }} /> {previousLabel}</span>
      </div>
      <ul className="compare">
        {rows.map((r) => {
          const diff = r.currentCents - r.previousCents;
          const pct = r.previousCents > 0 ? Math.round((diff / r.previousCents) * 100) : null;
          return (
            <li key={r.id}>
              <div className="compare-head">
                <span className="swatch" style={{ background: chartColor(r.colorIndex) }} aria-hidden="true" />
                <span className="ranked-name">{r.name}</span>
                <span className="compare-diff">
                  {diff > 0 ? <ArrowUp size={14} aria-hidden="true" /> : diff < 0 ? <ArrowDown size={14} aria-hidden="true" /> : null}
                  {diff === 0 ? '—' : `${diff > 0 ? '+' : '−'}${formatMoney(Math.abs(diff))}`}
                  {pct !== null && diff !== 0 ? ` (${pct > 0 ? '+' : '−'}${Math.abs(pct)}%)` : r.previousCents === 0 && r.currentCents > 0 ? ` (${newLabel})` : ''}
                </span>
              </div>
              <div className="compare-bar" title={`${currentLabel}: ${formatMoney(r.currentCents)}`}>
                <span style={{ width: `${(r.currentCents / max) * 100}%`, background: chartColor(r.colorIndex) }} />
                <em>{formatMoney(r.currentCents)}</em>
              </div>
              <div className="compare-bar compare-prev" title={`${previousLabel}: ${formatMoney(r.previousCents)}`}>
                <span style={{ width: `${(r.previousCents / max) * 100}%` }} />
                <em>{formatMoney(r.previousCents)}</em>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
