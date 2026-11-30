import { CalendarDays } from 'lucide-react';
import { formatDMY } from '../i18n/format';
import type { ISODate } from '../types';

interface Props {
  value: ISODate;
  onChange: (value: ISODate) => void;
  ariaLabel: string;
}

/**
 * Date shown as ΗΗ/ΜΜ/ΕΕΕΕ (e.g. 30/11/2026) on every phone, whatever its language,
 * while a tap still opens the phone's own date picker (no typing, no invalid dates):
 * the native date input sits invisibly on top of the formatted text.
 */
export function DateField({ value, onChange, ariaLabel }: Props) {
  return (
    <div className="date-field">
      <span className="input date-display" aria-hidden="true">
        <span>{formatDMY(value)}</span>
        <CalendarDays size={18} className="muted" />
      </span>
      <input type="date" value={value} required aria-label={`${ariaLabel}: ${formatDMY(value)}`}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        onClick={(e) => {
          try {
            e.currentTarget.showPicker?.();
          } catch {
            /* picker already open or not allowed — the native control still works */
          }
        }} />
    </div>
  );
}
