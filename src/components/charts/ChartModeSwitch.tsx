import { useState } from 'react';

/** Remember a card's chart form on this phone (device-only, like language and theme). */
export function useChartMode<T extends string>(card: string, modes: readonly T[], fallback: T): [T, (m: T) => void] {
  const key = `fe.chart.${card}`;
  const [mode, setMode] = useState<T>(() => {
    try {
      const v = localStorage.getItem(key) as T | null;
      return v && modes.includes(v) ? v : fallback;
    } catch {
      return fallback;
    }
  });
  const set = (m: T) => {
    setMode(m);
    try {
      localStorage.setItem(key, m);
    } catch {
      /* keep in memory */
    }
  };
  return [mode, set];
}

interface Props<T extends string> {
  modes: readonly { value: T; label: string }[];
  value: T;
  onChange: (m: T) => void;
  ariaLabel: string;
}

/** Small segmented control in a card header to switch the chart form. */
export function ChartModeSwitch<T extends string>({ modes, value, onChange, ariaLabel }: Props<T>) {
  return (
    <div className="segmented segmented-small" role="group" aria-label={ariaLabel} title={ariaLabel}>
      {modes.map((m) => (
        <button key={m.value} type="button" aria-pressed={value === m.value} onClick={() => onChange(m.value)}>{m.label}</button>
      ))}
    </div>
  );
}
