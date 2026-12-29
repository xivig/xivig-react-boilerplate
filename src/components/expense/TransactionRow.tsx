import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { CurrencyCode, Transaction } from '@/types';
import { CATEGORY_META } from '@/utils/categories';
import { formatCurrency } from '@/utils/expense';
import { cn } from '@/utils/cn';

interface TransactionRowProps {
  transaction: Transaction;
  currency: CurrencyCode;
  onEdit?: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
}

export function TransactionRow({
  transaction,
  currency,
  onEdit,
  onDelete,
}: TransactionRowProps) {
  const meta = CATEGORY_META[transaction.category];
  const isExpense = transaction.type === 'expense';

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-white p-3 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
            isExpense
              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
              : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
          )}
          aria-hidden="true"
        >
          {isExpense ? (
            <ArrowUpRight className="h-4 w-4" />
          ) : (
            <ArrowDownLeft className="h-4 w-4" />
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {transaction.title}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <Badge className={cn('px-2 py-0 text-[10px] font-medium', meta.badgeClass)}>
              {meta.label}
            </Badge>
            <span className="font-mono text-[11px] text-slate-500">
              {transaction.date}
            </span>
          </div>
          {transaction.notes && (
            <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
              {transaction.notes}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span
          className={cn(
            'font-mono text-sm font-bold',
            isExpense
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-emerald-600 dark:text-emerald-400'
          )}
        >
          {isExpense ? '-' : '+'}
          {formatCurrency(transaction.amount, currency)}
        </span>

        {onEdit && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(transaction)}
            className="h-8 w-8 p-0 text-slate-500 hover:text-brand-600"
            aria-label={`Edit ${transaction.title}`}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(transaction.id)}
          className="h-8 w-8 p-0 text-slate-500 hover:text-rose-600"
          aria-label={`Delete ${transaction.title}`}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
