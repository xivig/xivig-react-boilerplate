import { useId } from 'react';
import { useExpenses } from '@/hooks/useExpenses';
import type { CurrencyCode } from '@/types';
import { CURRENCIES } from '@/utils/categories';
import { cn } from '@/utils/cn';

interface CurrencySelectorProps {
  compact?: boolean;
  className?: string;
}

export function CurrencySelector({ compact = false, className }: CurrencySelectorProps) {
  const id = useId();
  const { settings, updateSettings } = useExpenses();

  return (
    <div className={cn('inline-flex items-center', className)}>
      <label htmlFor={id} className="sr-only">
        Select currency
      </label>
      <select
        id={id}
        aria-label="Select currency"
        value={settings.currency}
        onChange={(e) => updateSettings({ currency: e.target.value as CurrencyCode })}
        className={cn(
          'cursor-pointer border border-[var(--xv-border)] bg-[var(--xv-surface)] text-[var(--xv-text)] transition-colors hover:border-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
          compact
            ? 'h-8 rounded-full px-3 font-mono text-xs font-bold'
            : 'h-10 w-full rounded-lg px-3 text-sm font-medium'
        )}
      >
        {CURRENCIES.map((cur) => (
          <option
            key={cur.code}
            value={cur.code}
            className="bg-[var(--xv-surface)] text-[var(--xv-text)]"
          >
            {compact
              ? `${cur.symbol} ${cur.code}`
              : `${cur.symbol} — ${cur.label} (${cur.code})`}
          </option>
        ))}
      </select>
    </div>
  );
}
