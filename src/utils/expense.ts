import type {
  CategoryBreakdownItem,
  CurrencyCode,
  ExpenseSummary,
  MonthlyTrendItem,
  Transaction,
  TransactionCategory,
  TransactionFilterOptions,
} from '@/types';
import { CATEGORY_META, getCurrencyMeta } from './categories';

/**
 * Safely evaluates simple arithmetic expressions (+, -, *, /, parentheses)
 * without using eval() or Function(). Returns null for invalid expressions.
 */
export function evaluateMathExpression(input: string): number | null {
  const sanitized = input.replace(/[,$\u20AC\u00A3\u20B9\u00A5\s]/g, '');
  if (!sanitized) return null;
  if (!/^[0-9+\-*/().]+$/.test(sanitized)) return null;

  const tokens = sanitized.match(/(\d+(?:\.\d+)?|\.\d+|[+\-*/()])/g);
  if (!tokens || tokens.join('') !== sanitized) return null;

  let index = 0;

  const peek = () => tokens[index];
  const consume = () => tokens[index++];

  function parseExpression(): number | null {
    let left = parseTerm();
    if (left === null) return null;

    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number | null {
    let left = parseFactor();
    if (left === null) return null;

    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const right = parseFactor();
      if (right === null) return null;
      if (op === '/') {
        if (right === 0) return null;
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parseFactor(): number | null {
    const token = peek();
    if (!token) return null;

    if (token === '+') {
      consume();
      return parseFactor();
    }
    if (token === '-') {
      consume();
      const value = parseFactor();
      return value === null ? null : -value;
    }
    if (token === '(') {
      consume();
      const value = parseExpression();
      if (value === null || consume() !== ')') return null;
      return value;
    }

    consume();
    const num = Number(token);
    return Number.isFinite(num) ? num : null;
  }

  const result = parseExpression();
  if (result === null || index !== tokens.length || !Number.isFinite(result)) {
    return null;
  }

  return Math.round(result * 100) / 100;
}

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const maxDecimals = currency === 'JPY' ? 0 : 2;
  const meta = getCurrencyMeta(currency);
  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: maxDecimals,
    maximumFractionDigits: maxDecimals,
  }).format(amount);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthKey(): string {
  return getTodayISO().slice(0, 7);
}

export function getMonthLabel(monthKey: string): string {
  const parts = monthKey.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!year || !month) return monthKey;
  return new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' }).format(
    new Date(year, month - 1, 1)
  );
}

export function getDaysRemainingInMonth(referenceDate = new Date()): number {
  const lastDay = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth() + 1,
    0
  ).getDate();
  return Math.max(1, lastDay - referenceDate.getDate() + 1);
}

export function calculateSummary(
  transactions: Transaction[],
  monthlyBudget: number
): ExpenseSummary {
  let totalIncome = 0;
  let totalExpenses = 0;

  for (const tx of transactions) {
    if (tx.type === 'income') totalIncome += tx.amount;
    else totalExpenses += tx.amount;
  }

  const balance = Math.round((totalIncome - totalExpenses) * 100) / 100;
  const savingsRate =
    totalIncome > 0
      ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 1000) / 10
      : 0;
  const budgetRemaining = Math.round((monthlyBudget - totalExpenses) * 100) / 100;
  const budgetUsedPercent =
    monthlyBudget > 0 ? Math.round((totalExpenses / monthlyBudget) * 1000) / 10 : 0;

  return {
    totalIncome: Math.round(totalIncome * 100) / 100,
    totalExpenses: Math.round(totalExpenses * 100) / 100,
    balance,
    savingsRate,
    budgetRemaining,
    budgetUsedPercent,
    isOverBudget: monthlyBudget > 0 && totalExpenses > monthlyBudget,
  };
}

export function groupExpensesByCategory(
  transactions: Transaction[]
): CategoryBreakdownItem[] {
  const totals = new Map<TransactionCategory, { total: number; count: number }>();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    const prev = totals.get(tx.category) ?? { total: 0, count: 0 };
    totals.set(tx.category, {
      total: prev.total + tx.amount,
      count: prev.count + 1,
    });
    grandTotal += tx.amount;
  }

  const items: CategoryBreakdownItem[] = [];
  for (const [category, stats] of totals.entries()) {
    const meta = CATEGORY_META[category];
    items.push({
      category,
      label: meta.label,
      color: meta.color,
      total: Math.round(stats.total * 100) / 100,
      count: stats.count,
      percent: grandTotal > 0 ? Math.round((stats.total / grandTotal) * 1000) / 10 : 0,
    });
  }

  return items.sort((a, b) => b.total - a.total);
}

export function filterTransactions(
  transactions: Transaction[],
  options: TransactionFilterOptions
): Transaction[] {
  const query = options.search?.trim().toLowerCase() ?? '';
  const type = options.type ?? 'all';
  const category = options.category ?? 'all';
  const month = options.month ?? 'all';
  const sort = options.sort ?? 'date-desc';

  const filtered = transactions.filter((tx) => {
    if (type !== 'all' && tx.type !== type) return false;
    if (category !== 'all' && tx.category !== category) return false;
    if (month !== 'all' && !tx.date.startsWith(month)) return false;
    if (query) {
      const meta = CATEGORY_META[tx.category];
      const matchesTitle = tx.title.toLowerCase().includes(query);
      const matchesNotes = tx.notes?.toLowerCase().includes(query) ?? false;
      const matchesCategory = meta.label.toLowerCase().includes(query);
      if (!matchesTitle && !matchesNotes && !matchesCategory) return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    switch (sort) {
      case 'date-asc':
        return a.date.localeCompare(b.date);
      case 'amount-desc':
        return b.amount - a.amount;
      case 'amount-asc':
        return a.amount - b.amount;
      case 'date-desc':
      default:
        return b.date.localeCompare(a.date);
    }
  });
}

export function getMonthlyTrend(
  transactions: Transaction[],
  monthsCount = 6,
  referenceDate = new Date()
): MonthlyTrendItem[] {
  const keys: string[] = [];
  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - i, 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    keys.push(`${y}-${m}`);
  }

  const buckets = new Map<string, { income: number; expenses: number }>();
  for (const key of keys) {
    buckets.set(key, { income: 0, expenses: 0 });
  }

  for (const tx of transactions) {
    const key = tx.date.slice(0, 7);
    const bucket = buckets.get(key);
    if (!bucket) continue;
    if (tx.type === 'income') bucket.income += tx.amount;
    else bucket.expenses += tx.amount;
  }

  return keys.map((monthKey) => {
    const bucket = buckets.get(monthKey) ?? { income: 0, expenses: 0 };
    return {
      monthKey,
      label: getMonthLabel(monthKey).split(' ')[0] ?? monthKey,
      income: Math.round(bucket.income * 100) / 100,
      expenses: Math.round(bucket.expenses * 100) / 100,
    };
  });
}

export function calculateBillSplit(
  amount: number,
  people: number,
  tipPercent: number
): { tipAmount: number; totalWithTip: number; perPerson: number } {
  const safeAmount = Math.max(0, amount);
  const safePeople = Math.max(1, Math.floor(people));
  const safeTip = Math.max(0, tipPercent);

  const tipAmount = Math.round(safeAmount * (safeTip / 100) * 100) / 100;
  const totalWithTip = Math.round((safeAmount + tipAmount) * 100) / 100;
  const perPerson = Math.round((totalWithTip / safePeople) * 100) / 100;

  return { tipAmount, totalWithTip, perPerson };
}

export function exportTransactionsToCsv(transactions: Transaction[]): string {
  const escapeCsv = (value: string) => {
    if (/[",\n\r]/.test(value)) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  };

  const header = ['Date', 'Title', 'Type', 'Category', 'Amount', 'Notes'].join(',');
  const rows = transactions.map((tx) =>
    [
      escapeCsv(tx.date),
      escapeCsv(tx.title),
      escapeCsv(tx.type),
      escapeCsv(CATEGORY_META[tx.category].label),
      tx.amount.toFixed(2),
      escapeCsv(tx.notes ?? ''),
    ].join(',')
  );

  return [header, ...rows].join('\n');
}

export function createSampleTransactions(referenceDate = new Date()): Transaction[] {
  const makeDate = (monthsAgo: number, day: number) => {
    const d = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth() - monthsAgo,
      1
    );
    const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const clampedDay = Math.min(day, maxDay);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(clampedDay).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  };

  return [
    {
      id: 'seed-1',
      title: 'Monthly Salary',
      amount: 85000,
      type: 'income',
      category: 'salary',
      date: makeDate(0, 1),
      notes: 'Primary paycheck',
    },
    {
      id: 'seed-2',
      title: 'Apartment Rent',
      amount: 22000,
      type: 'expense',
      category: 'housing',
      date: makeDate(0, 2),
      notes: 'Monthly lease',
    },
    {
      id: 'seed-3',
      title: 'Weekly Groceries',
      amount: 4250.5,
      type: 'expense',
      category: 'food',
      date: makeDate(0, 5),
      notes: 'Fresh market & pantry restock',
    },
    {
      id: 'seed-4',
      title: 'UI Consulting Sprint',
      amount: 18500,
      type: 'income',
      category: 'freelance',
      date: makeDate(0, 8),
      notes: 'Design system review',
    },
    {
      id: 'seed-5',
      title: 'Electricity & Fiber Broadband',
      amount: 2890,
      type: 'expense',
      category: 'utilities',
      date: makeDate(0, 10),
    },
    {
      id: 'seed-6',
      title: 'Metro Pass & Fuel',
      amount: 2450,
      type: 'expense',
      category: 'transport',
      date: makeDate(0, 11),
    },
    {
      id: 'seed-7',
      title: 'Gym Membership',
      amount: 1499,
      type: 'expense',
      category: 'health',
      date: makeDate(0, 12),
    },
    {
      id: 'seed-8',
      title: 'Streaming & Movie Tickets',
      amount: 1680,
      type: 'expense',
      category: 'entertainment',
      date: makeDate(0, 14),
    },
    {
      id: 'seed-9',
      title: 'Desk Lamp & Headphones',
      amount: 3999,
      type: 'expense',
      category: 'shopping',
      date: makeDate(0, 15),
    },
    {
      id: 'seed-10',
      title: 'Last Month Salary',
      amount: 85000,
      type: 'income',
      category: 'salary',
      date: makeDate(1, 1),
    },
    {
      id: 'seed-11',
      title: 'Last Month Rent',
      amount: 22000,
      type: 'expense',
      category: 'housing',
      date: makeDate(1, 2),
    },
    {
      id: 'seed-12',
      title: 'Last Month Groceries & Dining',
      amount: 9420.75,
      type: 'expense',
      category: 'food',
      date: makeDate(1, 12),
    },
    {
      id: 'seed-13',
      title: 'Last Month Utilities',
      amount: 2740,
      type: 'expense',
      category: 'utilities',
      date: makeDate(1, 15),
    },
    {
      id: 'seed-14',
      title: '2 Months Ago Salary',
      amount: 82000,
      type: 'income',
      category: 'salary',
      date: makeDate(2, 1),
    },
    {
      id: 'seed-15',
      title: '2 Months Ago Expenses',
      amount: 36800,
      type: 'expense',
      category: 'housing',
      date: makeDate(2, 10),
    },
  ];
}
