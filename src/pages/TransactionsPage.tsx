import { useMemo, useState } from 'react';
import { Download, RotateCcw, Search, Trash2 } from 'lucide-react';
import { TransactionForm } from '@/components/expense/TransactionForm';
import { TransactionRow } from '@/components/expense/TransactionRow';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useDebounce } from '@/hooks/useDebounce';
import { useExpenses } from '@/hooks/useExpenses';
import type {
  Transaction,
  TransactionCategory,
  TransactionSort,
  TransactionType,
} from '@/types';
import { CATEGORY_META } from '@/utils/categories';
import {
  calculateSummary,
  exportTransactionsToCsv,
  filterTransactions,
  formatCurrency,
  getMonthLabel,
} from '@/utils/expense';

export function TransactionsPage() {
  const {
    transactions,
    settings,
    updateTransaction,
    deleteTransaction,
    clearAllTransactions,
    resetDemoData,
  } = useExpenses();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TransactionCategory>(
    'all'
  );
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [sort, setSort] = useState<TransactionSort>('date-desc');
  const [editing, setEditing] = useState<Transaction | null>(null);

  const debouncedSearch = useDebounce(search, 200);

  const availableMonths = useMemo(() => {
    const unique = new Set(transactions.map((tx) => tx.date.slice(0, 7)));
    return Array.from(unique).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const filtered = useMemo(
    () =>
      filterTransactions(transactions, {
        search: debouncedSearch,
        type: typeFilter,
        category: categoryFilter,
        month: monthFilter,
        sort,
      }),
    [transactions, debouncedSearch, typeFilter, categoryFilter, monthFilter, sort]
  );

  const filteredSummary = useMemo(
    () => calculateSummary(filtered, settings.monthlyBudget),
    [filtered, settings.monthlyBudget]
  );

  const handleExportCsv = () => {
    const csv = exportTransactionsToCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `xivig-expenses-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-[var(--xv-muted)]">
            Search, filter, edit, or export your full income and expense ledger.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="gap-1.5"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={resetDemoData}
            className="gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={clearAllTransactions}
            disabled={transactions.length === 0}
            className="gap-1.5"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear All</span>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Input
              aria-label="Search transactions"
              placeholder="Search title, category, notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
            <Search
              className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
          </div>

          <select
            aria-label="Filter by type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | TransactionType)}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">All Types</option>
            <option value="expense">Expenses Only</option>
            <option value="income">Income Only</option>
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'all' | TransactionCategory)
            }
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">All Categories</option>
            {Object.values(CATEGORY_META).map((meta) => (
              <option key={meta.id} value={meta.id}>
                {meta.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">All Months</option>
            {availableMonths.map((monthKey) => (
              <option key={monthKey} value={monthKey}>
                {getMonthLabel(monthKey)}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort transactions"
            value={sort}
            onChange={(e) => setSort(e.target.value as TransactionSort)}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
          </select>
        </CardContent>
      </Card>

      {/* Filtered Totals Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">Filtered Entries</p>
          <p className="mt-1 font-mono text-xl font-bold">{filtered.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">Income Subtotal</p>
          <p className="mt-1 font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400">
            +{formatCurrency(filteredSummary.totalIncome, settings.currency)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">Expense Subtotal</p>
          <p className="mt-1 font-mono text-xl font-bold text-rose-600 dark:text-rose-400">
            -{formatCurrency(filteredSummary.totalExpenses, settings.currency)}
          </p>
        </Card>
      </div>

      {/* Transaction List */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <Card className="py-12 text-center">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              No matching transactions found.
            </p>
            {(search ||
              typeFilter !== 'all' ||
              categoryFilter !== 'all' ||
              monthFilter !== 'all') && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setSearch('');
                  setTypeFilter('all');
                  setCategoryFilter('all');
                  setMonthFilter('all');
                }}
              >
                Clear filters
              </Button>
            )}
          </Card>
        ) : (
          filtered.map((tx) => (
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
