import { useState, type FormEvent } from 'react';
import { ArrowDownLeft, ArrowUpRight, Calculator, Plus, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type {
  CurrencyCode,
  Transaction,
  TransactionCategory,
  TransactionType,
} from '@/types';
import { CATEGORY_META, getCategoriesForType, getCurrencyMeta } from '@/utils/categories';
import { evaluateMathExpression, formatCurrency, getTodayISO } from '@/utils/expense';
import { cn } from '@/utils/cn';

interface TransactionFormProps {
  currency: CurrencyCode;
  initialTransaction?: Transaction;
  onSubmit: (data: Omit<Transaction, 'id'>) => void;
  onCancel?: () => void;
}

export function TransactionForm({
  currency,
  initialTransaction,
  onSubmit,
  onCancel,
}: TransactionFormProps) {
  const currencyMeta = getCurrencyMeta(currency);
  const quickAmounts = currencyMeta.quickPresets;
  const [type, setType] = useState<TransactionType>(
    initialTransaction?.type ?? 'expense'
  );
  const [title, setTitle] = useState(initialTransaction?.title ?? '');
  const [amountInput, setAmountInput] = useState(
    initialTransaction ? String(initialTransaction.amount) : ''
  );
  const [category, setCategory] = useState<TransactionCategory>(
    initialTransaction?.category ?? 'food'
  );
  const [date, setDate] = useState(initialTransaction?.date ?? getTodayISO());
  const [notes, setNotes] = useState(initialTransaction?.notes ?? '');
  const [error, setError] = useState<string | null>(null);

  const availableCategories = getCategoriesForType(type);
  const evaluatedAmount = evaluateMathExpression(amountInput);
  const hasMathOperator = /[+\-*/()]/.test(amountInput);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const nextCategories = getCategoriesForType(nextType);
    if (!nextCategories.includes(category)) {
      setCategory(nextCategories[0] ?? 'other');
    }
  };

  const handleQuickAdd = (value: number) => {
    const base = evaluatedAmount ?? 0;
    const next = Math.round((base + value) * 100) / 100;
    setAmountInput(String(next));
    setError(null);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a description for this transaction.');
      return;
    }
    if (evaluatedAmount === null || evaluatedAmount <= 0) {
      setError('Enter a positive amount or valid math expression (e.g. 12.50 + 8).');
      return;
    }
    if (!date) {
      setError('Please choose a date.');
      return;
    }

    onSubmit({
      title: trimmedTitle,
      amount: evaluatedAmount,
      type,
      category,
      date,
      notes: notes.trim() || undefined,
    });

    if (!initialTransaction) {
      setTitle('');
      setAmountInput('');
      setNotes('');
    }
    setError(null);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Segmented Expense / Income Toggle */}
      <div
        role="group"
        aria-label="Transaction type"
        className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
      >
        <button
          type="button"
          onClick={() => handleTypeChange('expense')}
          aria-pressed={type === 'expense'}
          className={cn(
            'flex items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium transition-all cursor-pointer',
            type === 'expense'
              ? 'bg-white text-rose-600 shadow-sm dark:bg-slate-900 dark:text-rose-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
          )}
        >
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          Expense
        </button>
        <button
          type="button"
          onClick={() => handleTypeChange('income')}
          aria-pressed={type === 'income'}
          className={cn(
            'flex items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium transition-all cursor-pointer',
            type === 'income'
              ? 'bg-white text-emerald-600 shadow-sm dark:bg-slate-900 dark:text-emerald-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
          )}
        >
          <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
          Income
        </button>
      </div>

      <Input
        label="Description"
        placeholder={type === 'expense' ? 'e.g. Grocery run' : 'e.g. Client invoice'}
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          if (error) setError(null);
        }}
        required
      />

      <div className="space-y-2">
        <Input
          label={`Amount (${currencyMeta.symbol} ${currency})`}
          inputMode="text"
          placeholder={
            currency === 'INR' ? '0.00 or try 450 + 125.50' : '0.00 or try 18.5 + 12'
          }
          value={amountInput}
          onChange={(e) => {
            setAmountInput(e.target.value);
            if (error) setError(null);
          }}
          helperText={
            hasMathOperator && evaluatedAmount !== null && evaluatedAmount >= 0
              ? `Calculated: ${formatCurrency(evaluatedAmount, currency)}`
              : 'Supports quick math: +, -, *, /, ( )'
          }
          required
        />

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
            <Calculator className="h-3 w-3" aria-hidden="true" />
            Quick add:
          </span>
          {quickAmounts.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handleQuickAdd(preset)}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-medium text-slate-700 transition-colors hover:border-brand-500/50 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand-500/50 dark:hover:bg-brand-950 dark:hover:text-brand-300 cursor-pointer"
            >
              +{preset}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor={initialTransaction ? `cat-${initialTransaction.id}` : 'tx-category'}
            className="text-sm font-medium leading-none text-slate-700 dark:text-slate-300"
          >
            Category
          </label>
          <select
            id={initialTransaction ? `cat-${initialTransaction.id}` : 'tx-category'}
            value={category}
            onChange={(e) => setCategory(e.target.value as TransactionCategory)}
            className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_META[cat].label}
              </option>
            ))}
          </select>
        </div>

        <Input
          label="Date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <Input
        label="Notes (optional)"
        placeholder="Receipt ref, split details, etc."
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />

      {error && (
        <p role="alert" className="text-xs font-medium text-rose-500">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-2 pt-1">
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          className={cn(
            'gap-2',
            !onCancel && 'w-full',
            type === 'income' &&
              'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800'
          )}
        >
          {initialTransaction ? (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Changes</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add {type === 'expense' ? 'Expense' : 'Income'}</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
