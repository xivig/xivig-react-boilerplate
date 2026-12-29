import type {
  CurrencyCode,
  ExpenseCategory,
  IncomeCategory,
  TransactionCategory,
  TransactionType,
} from '@/types';

export interface CategoryMeta {
  id: TransactionCategory;
  label: string;
  color: string;
  badgeClass: string;
}

export const CATEGORY_META: Record<TransactionCategory, CategoryMeta> = {
  housing: {
    id: 'housing',
    label: 'Housing & Rent',
    color: '#0284c7',
    badgeClass: 'bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300',
  },
  food: {
    id: 'food',
    label: 'Food & Dining',
    color: '#f59e0b',
    badgeClass: 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300',
  },
  transport: {
    id: 'transport',
    label: 'Transport',
    color: '#6366f1',
    badgeClass:
      'bg-indigo-500/15 text-indigo-700 border-indigo-500/30 dark:text-indigo-300',
  },
  utilities: {
    id: 'utilities',
    label: 'Utilities & Bills',
    color: '#0d9488',
    badgeClass: 'bg-teal-500/15 text-teal-700 border-teal-500/30 dark:text-teal-300',
  },
  entertainment: {
    id: 'entertainment',
    label: 'Entertainment',
    color: '#ec4899',
    badgeClass: 'bg-pink-500/15 text-pink-700 border-pink-500/30 dark:text-pink-300',
  },
  health: {
    id: 'health',
    label: 'Health & Fitness',
    color: '#10b981',
    badgeClass:
      'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300',
  },
  shopping: {
    id: 'shopping',
    label: 'Shopping',
    color: '#8b5cf6',
    badgeClass:
      'bg-violet-500/15 text-violet-700 border-violet-500/30 dark:text-violet-300',
  },
  salary: {
    id: 'salary',
    label: 'Salary',
    color: '#16a34a',
    badgeClass: 'bg-green-500/15 text-green-700 border-green-500/30 dark:text-green-300',
  },
  freelance: {
    id: 'freelance',
    label: 'Freelance',
    color: '#0ea5e9',
    badgeClass: 'bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300',
  },
  investment: {
    id: 'investment',
    label: 'Investments',
    color: '#14b8a6',
    badgeClass: 'bg-teal-500/15 text-teal-700 border-teal-500/30 dark:text-teal-300',
  },
  gift: {
    id: 'gift',
    label: 'Gift / Bonus',
    color: '#f97316',
    badgeClass:
      'bg-orange-500/15 text-orange-700 border-orange-500/30 dark:text-orange-300',
  },
  other: {
    id: 'other',
    label: 'Other',
    color: '#64748b',
    badgeClass: 'bg-slate-500/15 text-slate-700 border-slate-500/30 dark:text-slate-300',
  },
};

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'housing',
  'food',
  'transport',
  'utilities',
  'entertainment',
  'health',
  'shopping',
  'other',
];

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'salary',
  'freelance',
  'investment',
  'gift',
  'other',
];

export function getCategoriesForType(type: TransactionType): TransactionCategory[] {
  return type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
}

export const CURRENCIES: {
  code: CurrencyCode;
  label: string;
  symbol: string;
  locale: string;
  quickPresets: readonly number[];
}[] = [
  {
    code: 'INR',
    label: 'Indian Rupee',
    symbol: '₹',
    locale: 'en-IN',
    quickPresets: [100, 250, 500, 1000],
  },
  {
    code: 'USD',
    label: 'US Dollar',
    symbol: '$',
    locale: 'en-US',
    quickPresets: [10, 25, 50, 100],
  },
  {
    code: 'EUR',
    label: 'Euro',
    symbol: '€',
    locale: 'en-IE',
    quickPresets: [10, 25, 50, 100],
  },
  {
    code: 'GBP',
    label: 'British Pound',
    symbol: '£',
    locale: 'en-GB',
    quickPresets: [10, 25, 50, 100],
  },
  {
    code: 'JPY',
    label: 'Japanese Yen',
    symbol: '¥',
    locale: 'ja-JP',
    quickPresets: [500, 1000, 2500, 5000],
  },
];

export function getCurrencyMeta(code: CurrencyCode) {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0]!;
}
