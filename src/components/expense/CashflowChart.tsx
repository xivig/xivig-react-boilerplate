import type { CurrencyCode, MonthlyTrendItem } from '@/types';
import { formatCurrency } from '@/utils/expense';

interface CashflowChartProps {
  data: MonthlyTrendItem[];
  currency: CurrencyCode;
}

export function CashflowChart({ data, currency }: CashflowChartProps) {
  const maxValue = Math.max(1, ...data.flatMap((d) => [d.income, d.expenses]));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" aria-hidden="true" />
          <span className="text-slate-600 dark:text-slate-400">Income</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" aria-hidden="true" />
          <span className="text-slate-600 dark:text-slate-400">Expenses</span>
        </div>
      </div>

      <div
        role="img"
        aria-label="Monthly income versus expenses bar chart"
        className="grid grid-cols-6 items-end gap-2 pt-4 sm:gap-4"
      >
        {data.map((item) => {
          const incomePct = Math.round((item.income / maxValue) * 100);
          const expensePct = Math.round((item.expenses / maxValue) * 100);
          return (
            <div key={item.monthKey} className="flex flex-col items-center gap-2">
              <div className="flex h-40 w-full items-end justify-center gap-1 sm:gap-1.5">
                <div
                  title={`Income: ${formatCurrency(item.income, currency)}`}
                  style={{ height: `${item.income > 0 ? Math.max(4, incomePct) : 0}%` }}
                  className="w-full max-w-5 rounded-t bg-emerald-500/85 transition-all duration-300"
                />
                <div
                  title={`Expenses: ${formatCurrency(item.expenses, currency)}`}
                  style={{
                    height: `${item.expenses > 0 ? Math.max(4, expensePct) : 0}%`,
                  }}
                  className="w-full max-w-5 rounded-t bg-rose-500/85 transition-all duration-300"
                />
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
