import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Calculator,
  CheckCircle2,
  Download,
  Info,
  PiggyBank,
  PieChart,
  ReceiptText,
  SlidersHorizontal,
  Table2,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { CashflowChart } from '@/components/expense/CashflowChart';
import { CategoryChart } from '@/components/expense/CategoryChart';
import { TransactionForm } from '@/components/expense/TransactionForm';
import { TransactionRow } from '@/components/expense/TransactionRow';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useExpenses } from '@/hooks/useExpenses';
import type { Transaction } from '@/types';
import {
  calculateSummary,
  exportTransactionsToCsv,
  filterTransactions,
  formatCurrency,
  getCurrentMonthKey,
  getDaysRemainingInMonth,
  getMonthLabel,
  getMonthlyTrend,
  groupExpensesByCategory,
} from '@/utils/expense';
import { cn } from '@/utils/cn';

export function DashboardPage() {
  const { transactions, settings, addTransaction, updateTransaction, deleteTransaction } =
    useExpenses();
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [showCategoryTable, setShowCategoryTable] = useState(false);

  const currentMonthKey = getCurrentMonthKey();

  const currentMonthTransactions = useMemo(
    () => filterTransactions(transactions, { month: currentMonthKey, sort: 'date-desc' }),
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

  const recentTransactions = useMemo(
    () => currentMonthTransactions.slice(0, 6),
    [currentMonthTransactions]
  );

  const incomeCount = useMemo(
    () => currentMonthTransactions.filter((t) => t.type === 'income').length,
    [currentMonthTransactions]
  );

  const expenseCount = useMemo(
    () => currentMonthTransactions.filter((t) => t.type === 'expense').length,
    [currentMonthTransactions]
  );

  const daysRemaining = getDaysRemainingInMonth();
  const safeDaily =
    summary.budgetRemaining > 0 ? summary.budgetRemaining / daysRemaining : 0;

  const progressWidth = Math.min(100, Math.max(0, summary.budgetUsedPercent));
  const budgetBarClass = summary.isOverBudget
    ? 'bg-rose-500'
    : summary.budgetUsedPercent >= 80
      ? 'bg-amber-500'
      : 'bg-brand-600';

  const topCategory = breakdown[0];

  const handleExportCsv = () => {
    const csv = exportTransactionsToCsv(currentMonthTransactions);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `xivig-expenses-${currentMonthKey}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* XIVIG Alert Notice */}
      <div
        role="note"
        className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-brand-600/20 bg-brand-600/8 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200"
      >
        <div className="flex items-center gap-2">
          <Info
            className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400"
            aria-hidden="true"
          />
          <span>
            <strong>
              Local-First Executive Overview ({getMonthLabel(currentMonthKey)}):
            </strong>{' '}
            All entries persist privately in browser storage. Type math directly in the
            amount field.
          </span>
        </div>
        <Link
          to="/budget"
          className="inline-flex items-center gap-1 font-bold text-brand-600 hover:underline dark:text-brand-400"
        >
          Configure budget &amp; currency
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* 1. Executive KPI Stat Cards Row */}
      <section
        aria-label="Monthly KPI summary"
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {/* Net Balance */}
        <div className="xv-stat-card p-6">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--xv-muted)]">
              Net Balance
            </span>
            <span className="xv-stat-icon flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/12 text-amber-500">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p
            className={cn(
              'font-mono text-3xl font-extrabold tracking-tight tabular-nums',
              summary.balance < 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-[var(--xv-text)]'
            )}
          >
            {formatCurrency(summary.balance, settings.currency)}
          </p>
          <p className="mt-0.5 text-xs text-[var(--xv-muted)]">Current month position</p>
          <div className="mt-4 flex items-center gap-2 border-t border-[var(--xv-border)] pt-3 text-xs">
            <span
              className={cn(
                'inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[11px] font-bold',
                summary.savingsRate >= 0
                  ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
              )}
            >
              {summary.savingsRate}%
            </span>
            <span className="text-[var(--xv-muted)]">savings rate</span>
          </div>
        </div>

        {/* Total Income */}
        <div className="xv-stat-card p-6">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--xv-muted)]">
              Total Income
            </span>
            <span className="xv-stat-icon flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-500">
              <ArrowDownLeft className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="font-mono text-3xl font-extrabold tracking-tight tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatCurrency(summary.totalIncome, settings.currency)}
          </p>
          <p className="mt-0.5 text-xs text-[var(--xv-muted)]">Inflows recorded</p>
          <div className="mt-4 flex items-center gap-2 border-t border-[var(--xv-border)] pt-3 text-xs">
            <span className="inline-flex items-center rounded-full bg-emerald-500/12 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              {incomeCount}
            </span>
            <span className="text-[var(--xv-muted)]">income entries</span>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="xv-stat-card p-6">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--xv-muted)]">
              Total Expenses
            </span>
            <span className="xv-stat-icon flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-500/12 text-cyan-500">
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="font-mono text-3xl font-extrabold tracking-tight tabular-nums text-[var(--xv-text)]">
            {formatCurrency(summary.totalExpenses, settings.currency)}
          </p>
          <p className="mt-0.5 text-xs text-[var(--xv-muted)]">Outflows this month</p>
          <div className="mt-4 flex items-center gap-2 border-t border-[var(--xv-border)] pt-3 text-xs">
            <span className="inline-flex items-center rounded-full bg-rose-500/12 px-2 py-0.5 font-mono text-[11px] font-bold text-rose-600 dark:text-rose-400">
              {expenseCount}
            </span>
            <span className="text-[var(--xv-muted)]">expense entries</span>
          </div>
        </div>

        {/* Budget Remaining */}
        <div
          className={cn('xv-stat-card p-6', summary.isOverBudget && 'border-rose-500/50')}
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--xv-muted)]">
              {summary.isOverBudget ? 'Over Budget' : 'Budget Remaining'}
            </span>
            <span
              className={cn(
                'xv-stat-icon flex h-11 w-11 items-center justify-center rounded-2xl',
                summary.isOverBudget
                  ? 'bg-rose-500/12 text-rose-500'
                  : 'bg-brand-600/12 text-brand-600 dark:text-brand-400'
              )}
            >
              {summary.isOverBudget ? (
                <TrendingUp className="h-5 w-5" aria-hidden="true" />
              ) : (
                <PiggyBank className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
          </div>
          <p
            className={cn(
              'font-mono text-3xl font-extrabold tracking-tight tabular-nums',
              summary.isOverBudget
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-[var(--xv-text)]'
            )}
          >
            {formatCurrency(Math.abs(summary.budgetRemaining), settings.currency)}
          </p>
          <div
            role="progressbar"
            aria-valuenow={Math.round(summary.budgetUsedPercent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Monthly budget usage"
            className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800"
          >
            <div
              className={cn(
                'h-full rounded-full transition-all duration-300',
                budgetBarClass
              )}
              style={{ width: `${progressWidth}%` }}
            />
          </div>
          <div className="mt-3 flex items-center gap-2 border-t border-[var(--xv-border)] pt-3 text-xs">
            <span className="font-mono font-bold text-[var(--xv-text)]">
              {summary.budgetUsedPercent}%
            </span>
            <span className="text-[var(--xv-muted)]">
              of {formatCurrency(settings.monthlyBudget, settings.currency)}
            </span>
          </div>
        </div>
      </section>

      {/* 2. Primary Workspace Grid (Calculator + Category Breakdown) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Inline Math Calculator Form */}
        <section
          className="xv-card p-6 lg:col-span-5"
          aria-label="Expense calculator form"
        >
          <div className="mb-4 flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600/12 text-brand-600 dark:text-brand-400">
              <Calculator className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[var(--xv-text)]">
                Quick Expense Calculator
              </h2>
              <p className="text-xs text-[var(--xv-muted)]">
                Inline math supported (e.g. <code className="font-mono">25 + 15.5</code>)
              </p>
            </div>
          </div>
          <TransactionForm currency={settings.currency} onSubmit={addTransaction} />
        </section>

        {/* Category Breakdown with XIVIG Table Toggle */}
        <section
          className="xv-card flex flex-col justify-between p-6 lg:col-span-7"
          aria-label="Category breakdown"
        >
          <div>
            <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--xv-text)]">
                  Spending by Category
                </h2>
                <p className="text-xs text-[var(--xv-muted)]">
                  Breakdown for {getMonthLabel(currentMonthKey)} across {breakdown.length}{' '}
                  active categories
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCategoryTable((prev) => !prev)}
                aria-expanded={showCategoryTable}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--xv-border)] px-3 py-1 text-xs font-semibold text-[var(--xv-muted)] transition-colors hover:border-brand-600 hover:text-brand-600 cursor-pointer"
              >
                {showCategoryTable ? (
                  <>
                    <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
                    Chart
                  </>
                ) : (
                  <>
                    <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Table
                  </>
                )}
              </button>
            </div>

            {showCategoryTable ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--xv-border)] text-xs uppercase text-[var(--xv-muted)]">
                    <tr>
                      <th className="py-2 pr-4">Category</th>
                      <th className="py-2 px-3 text-right">Entries</th>
                      <th className="py-2 px-3 text-right">Share</th>
                      <th className="py-2 pl-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--xv-border)]">
                    {breakdown.map((item) => (
                      <tr key={item.category}>
                        <td className="flex items-center gap-2 py-2.5 pr-4 font-medium">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: item.color }}
                            aria-hidden="true"
                          />
                          {item.label}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-[var(--xv-muted)]">
                          {item.count}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-[var(--xv-muted)]">
                          {item.percent}%
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono font-semibold tabular-nums">
                          {formatCurrency(item.total, settings.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <CategoryChart
                items={breakdown}
                totalExpenses={summary.totalExpenses}
                currency={settings.currency}
              />
            )}
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[var(--xv-border)] pt-4 text-center">
            <div>
              <p className="text-[11px] text-[var(--xv-muted)]">Safe Daily Spend</p>
              <p className="font-mono text-sm font-bold tabular-nums text-brand-600 dark:text-brand-400">
                {formatCurrency(safeDaily, settings.currency)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[var(--xv-muted)]">Days Remaining</p>
              <p className="font-mono text-sm font-bold tabular-nums">{daysRemaining}</p>
            </div>
            <div>
              <p className="text-[11px] text-[var(--xv-muted)]">Top Category</p>
              <p className="truncate text-sm font-bold">
                {topCategory ? topCategory.label.split(' ')[0] : '—'}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* 3. Cashflow Trajectory + Alerts & Quick Actions */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="xv-card p-6 lg:col-span-7" aria-label="6-month cashflow">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[var(--xv-text)]">
                Income &amp; Expenses Trajectory
              </h2>
              <p className="text-xs text-[var(--xv-muted)]">6-month rolling comparison</p>
            </div>
            <Link to="/budget">
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 rounded-full text-xs"
              >
                <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                Analytics
              </Button>
            </Link>
          </div>
          <CashflowChart data={monthlyTrend} currency={settings.currency} />
        </section>

        <section
          className="xv-card space-y-5 p-6 lg:col-span-5"
          aria-label="Quick actions and alerts"
        >
          <div>
            <h2 className="text-base font-bold text-[var(--xv-text)]">
              Quick Actions &amp; Alerts
            </h2>
            <p className="text-xs text-[var(--xv-muted)]">
              Shortcuts &amp; live budget health checks
            </p>
          </div>

          <div className="space-y-2.5">
            {summary.isOverBudget ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Over budget by{' '}
                  <strong className="font-mono">
                    {formatCurrency(Math.abs(summary.budgetRemaining), settings.currency)}
                  </strong>
                  . Adjust your limit or review recent spend.
                </span>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  On track with{' '}
                  <strong className="font-mono">
                    {formatCurrency(summary.budgetRemaining, settings.currency)}
                  </strong>{' '}
                  remaining ({formatCurrency(safeDaily, settings.currency)}/day).
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to="/transactions"
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[var(--xv-border)] p-3 text-xs font-semibold transition-colors hover:border-brand-600 hover:text-brand-600"
            >
              <ReceiptText className="h-4 w-4" aria-hidden="true" />
              <span>Full Ledger</span>
            </Link>
            <Link
              to="/budget"
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[var(--xv-border)] p-3 text-xs font-semibold transition-colors hover:border-brand-600 hover:text-brand-600"
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              <span>Bill Splitter</span>
            </Link>
            <Link
              to="/budget"
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[var(--xv-border)] p-3 text-xs font-semibold transition-colors hover:border-brand-600 hover:text-brand-600"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Budget Setup</span>
            </Link>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={currentMonthTransactions.length === 0}
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[var(--xv-border)] p-3 text-xs font-semibold transition-colors hover:border-brand-600 hover:text-brand-600 disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </section>
      </div>

      {/* 4. Recent Transactions Widget */}
      <section className="xv-card p-6" aria-label="Recent transactions">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[var(--xv-text)]">
              Recent Transactions
            </h2>
            <p className="text-xs text-[var(--xv-muted)]">
              Latest entries recorded in {getMonthLabel(currentMonthKey)}
            </p>
          </div>
          <Link to="/transactions">
            <Button variant="outline" size="sm" className="gap-1.5 rounded-full text-xs">
              <span>View all ({currentMonthTransactions.length})</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </Link>
        </div>

        <div className="space-y-2.5">
          {recentTransactions.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--xv-muted)]">
              No transactions yet for this month. Add your first entry above.
            </p>
          ) : (
            recentTransactions.map((tx) => (
              <TransactionRow
                key={tx.id}
                transaction={tx}
                currency={settings.currency}
                onEdit={setEditing}
                onDelete={deleteTransaction}
              />
            ))
          )}
        </div>
      </section>

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Transaction"
        description="Update details and recalculate totals immediately."
      >
        {editing && (
          <TransactionForm
            currency={settings.currency}
            initialTransaction={editing}
            onSubmit={(data) => {
              updateTransaction(editing.id, data);
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  );
}
