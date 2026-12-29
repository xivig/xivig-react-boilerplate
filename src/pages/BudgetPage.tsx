import { useMemo, useState, type FormEvent } from 'react';
import { CalendarDays, Check, SlidersHorizontal, TrendingDown } from 'lucide-react';
import { CurrencySelector } from '@/components/CurrencySelector';
import { BillSplitter } from '@/components/expense/BillSplitter';
import { CashflowChart } from '@/components/expense/CashflowChart';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useExpenses } from '@/hooks/useExpenses';
import {
  calculateSummary,
  formatCurrency,
  getCurrentMonthKey,
  getDaysRemainingInMonth,
  getMonthlyTrend,
  groupExpensesByCategory,
  filterTransactions,
} from '@/utils/expense';

export function BudgetPage() {
  const { transactions, settings, updateSettings } = useExpenses();
  const [budgetDraft, setBudgetDraft] = useState(String(settings.monthlyBudget));
  const [savedNotice, setSavedNotice] = useState(false);

  const currentMonthKey = getCurrentMonthKey();
  const currentMonthTransactions = useMemo(
    () => filterTransactions(transactions, { month: currentMonthKey }),
    [transactions, currentMonthKey]
  );

  const summary = useMemo(
    () => calculateSummary(currentMonthTransactions, settings.monthlyBudget),
    [currentMonthTransactions, settings.monthlyBudget]
  );

  const breakdown = useMemo(
    () => groupExpensesByCategory(currentMonthTransactions),
    [currentMonthTransactions]
  );

  const monthlyTrend = useMemo(() => getMonthlyTrend(transactions, 6), [transactions]);

  const daysRemaining = getDaysRemainingInMonth();
  const safeDailySpend =
    summary.budgetRemaining > 0 ? summary.budgetRemaining / daysRemaining : 0;

  const dayOfMonth = new Date().getDate();
  const daysInMonth = new Date(
    new Date().getFullYear(),
    new Date().getMonth() + 1,
    0
  ).getDate();
  const projectedMonthSpend =
    dayOfMonth > 0 ? (summary.totalExpenses / dayOfMonth) * daysInMonth : 0;

  const handleSaveBudget = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numeric = Number(budgetDraft);
    if (!Number.isFinite(numeric) || numeric < 0) return;
    updateSettings({ monthlyBudget: Math.round(numeric * 100) / 100 });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-[var(--xv-muted)]">
          Configure your monthly spending target, choose currency, analyze cashflow, and
          split bills.
        </p>
      </div>

      {/* Pacing KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Safe Daily Allowance</span>
            <CalendarDays className="h-4 w-4 text-brand-500" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-brand-600 dark:text-brand-400">
            {formatCurrency(safeDailySpend, settings.currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {daysRemaining} {daysRemaining === 1 ? 'day' : 'days'} left this month
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Projected Month Spend</span>
            <TrendingDown className="h-4 w-4 text-amber-500" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold">
            {formatCurrency(projectedMonthSpend, settings.currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Based on{' '}
            {formatCurrency(
              summary.totalExpenses / Math.max(1, dayOfMonth),
              settings.currency
            )}
            /day average
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Savings Rate</span>
            <SlidersHorizontal className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {summary.savingsRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Net saved: {formatCurrency(summary.balance, settings.currency)}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Budget &amp; Currency Settings</CardTitle>
            <CardDescription>
              Saved automatically in your browser localStorage.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <form onSubmit={handleSaveBudget} className="space-y-4">
              <Input
                label={`Monthly Budget Limit (${settings.currency})`}
                type="number"
                min="0"
                step="0.01"
                value={budgetDraft}
                onChange={(e) => setBudgetDraft(e.target.value)}
              />
              <Button type="submit" className="gap-2">
                {savedNotice ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Saved!</span>
                  </>
                ) : (
                  <span>Update Budget Limit</span>
                )}
              </Button>
            </form>

            <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Display Currency
              </span>
              <CurrencySelector className="w-full" />
            </div>
          </CardContent>
        </Card>

        {/* Bill Splitter */}
        <BillSplitter currency={settings.currency} />
      </div>

      {/* 6-Month Cashflow Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">6-Month Cashflow Trend</CardTitle>
          <CardDescription>
            Compare monthly income against total expenses.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CashflowChart data={monthlyTrend} currency={settings.currency} />
        </CardContent>
      </Card>

      {/* Category Share Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">This Month by Category</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {breakdown.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No expense entries recorded for this month yet.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 px-4 text-right">Entries</th>
                  <th className="py-2 px-4 text-right">Share</th>
                  <th className="py-2 pl-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {breakdown.map((item) => (
                  <tr key={item.category}>
                    <td className="flex items-center gap-2 py-3 pr-4 font-medium">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      {item.label}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-500">
                      {item.count}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-500">
                      {item.percent}%
                    </td>
                    <td className="py-3 pl-4 text-right font-mono font-semibold">
                      {formatCurrency(item.total, settings.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
