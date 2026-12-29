import type { CategoryBreakdownItem, CurrencyCode } from '@/types';
import { formatCurrency } from '@/utils/expense';

interface CategoryChartProps {
  items: CategoryBreakdownItem[];
  totalExpenses: number;
  currency: CurrencyCode;
}

const RADIUS = 64;
const STROKE_WIDTH = 22;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function CategoryChart({ items, totalExpenses, currency }: CategoryChartProps) {
  if (items.length === 0 || totalExpenses <= 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <div className="mb-3 h-28 w-28 rounded-full border-[14px] border-slate-200 dark:border-slate-800" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
          No expenses recorded yet
        </p>
        <p className="text-xs text-slate-500">
          Add an expense to see your category breakdown.
        </p>
      </div>
    );
  }

  const segments = items.reduce<{
    items: { item: CategoryBreakdownItem; length: number; dashOffset: number }[];
    offset: number;
  }>(
    (acc, item) => {
      const length = (item.total / totalExpenses) * CIRCUMFERENCE;
      acc.items.push({ item, length, dashOffset: -acc.offset });
      acc.offset += length;
      return acc;
    },
    { items: [], offset: 0 }
  ).items;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <div className="relative shrink-0">
        <svg
          width="176"
          height="176"
          viewBox="0 0 176 176"
          role="img"
          aria-label="Expense breakdown donut chart"
          className="-rotate-90"
        >
          <circle
            cx="88"
            cy="88"
            r={RADIUS}
            fill="none"
            stroke="currentColor"
            strokeWidth={STROKE_WIDTH}
            className="text-slate-100 dark:text-slate-800"
          />
          {segments.map(({ item, length, dashOffset }) => (
            <circle
              key={item.category}
              cx="88"
              cy="88"
              r={RADIUS}
              fill="none"
              stroke={item.color}
              strokeWidth={STROKE_WIDTH}
              strokeDasharray={`${length} ${CIRCUMFERENCE}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="butt"
              className="transition-all duration-300"
            >
              <title>
                {item.label}: {formatCurrency(item.total, currency)} ({item.percent}%)
              </title>
            </circle>
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Total
          </span>
          <span className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
            {formatCurrency(totalExpenses, currency)}
          </span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-3">
        {items.map((item) => (
          <div key={item.category} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 truncate">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                  {item.label}
                </span>
                <span className="text-slate-400">({item.count})</span>
              </div>
              <div className="flex items-center gap-2 font-mono">
                <span className="text-slate-500">{item.percent}%</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {formatCurrency(item.total, currency)}
                </span>
              </div>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, item.percent)}%`,
                  backgroundColor: item.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
