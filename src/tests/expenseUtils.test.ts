import { describe, expect, it } from 'vitest';
import type { Transaction } from '@/types';
import {
  calculateBillSplit,
  calculateSummary,
  evaluateMathExpression,
  exportTransactionsToCsv,
  filterTransactions,
  formatCurrency,
  groupExpensesByCategory,
} from '@/utils/expense';

const SAMPLE: Transaction[] = [
  {
    id: '1',
    title: 'Salary',
    amount: 4000,
    type: 'income',
    category: 'salary',
    date: '2026-12-01',
  },
  {
    id: '2',
    title: 'Rent',
    amount: 1500,
    type: 'expense',
    category: 'housing',
    date: '2026-12-02',
  },
  {
    id: '3',
    title: 'Groceries',
    amount: 300,
    type: 'expense',
    category: 'food',
    date: '2026-12-05',
    notes: 'Weekly market',
  },
  {
    id: '4',
    title: 'Coffee',
    amount: 200,
    type: 'expense',
    category: 'food',
    date: '2026-12-06',
  },
];

describe('evaluateMathExpression', () => {
  it('parses numbers and basic arithmetic with precedence', () => {
    expect(evaluateMathExpression('12.5 + 7.5')).toBe(20);
    expect(evaluateMathExpression('10 + 5 * 2')).toBe(20);
    expect(evaluateMathExpression('(10 + 5) * 2')).toBe(30);
    expect(evaluateMathExpression('100 / 3')).toBe(33.33);
    expect(evaluateMathExpression('$1,200.50 + 49.50')).toBe(1250);
  });

  it('rejects invalid input and division by zero', () => {
    expect(evaluateMathExpression('')).toBeNull();
    expect(evaluateMathExpression('10 / 0')).toBeNull();
    expect(evaluateMathExpression('alert(1)')).toBeNull();
    expect(evaluateMathExpression('(10 + 5')).toBeNull();
  });
});

describe('calculateSummary', () => {
  it('computes income, expenses, balance, savings rate, and budget status', () => {
    const summary = calculateSummary(SAMPLE, 1800);
    expect(summary.totalIncome).toBe(4000);
    expect(summary.totalExpenses).toBe(2000);
    expect(summary.balance).toBe(2000);
    expect(summary.savingsRate).toBe(50);
    expect(summary.budgetRemaining).toBe(-200);
    expect(summary.isOverBudget).toBe(true);
  });
});

describe('groupExpensesByCategory', () => {
  it('aggregates and sorts expense categories descending', () => {
    const breakdown = groupExpensesByCategory(SAMPLE);
    expect(breakdown).toHaveLength(2);
    expect(breakdown[0]?.category).toBe('housing');
    expect(breakdown[0]?.total).toBe(1500);
    expect(breakdown[0]?.percent).toBe(75);
    expect(breakdown[1]?.category).toBe('food');
    expect(breakdown[1]?.total).toBe(500);
    expect(breakdown[1]?.count).toBe(2);
  });
});

describe('filterTransactions', () => {
  it('filters by type, query, and sorts by amount', () => {
    const result = filterTransactions(SAMPLE, {
      type: 'expense',
      search: 'market',
      sort: 'amount-desc',
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.title).toBe('Groceries');

    const sorted = filterTransactions(SAMPLE, { type: 'expense', sort: 'amount-asc' });
    expect(sorted.map((t) => t.amount)).toEqual([200, 300, 1500]);
  });
});

describe('formatCurrency', () => {
  it('formats INR using Indian numbering system (en-IN)', () => {
    expect(formatCurrency(125000, 'INR')).toBe('₹1,25,000.00');
  });

  it('formats USD and JPY with expected decimal precision', () => {
    expect(formatCurrency(1234.5, 'USD')).toBe('$1,234.50');
    expect(formatCurrency(1500, 'JPY')).toMatch(/^[¥￥]1,500$/);
  });
});

describe('calculateBillSplit', () => {
  it('splits bill with tip evenly', () => {
    expect(calculateBillSplit(100, 4, 20)).toEqual({
      tipAmount: 20,
      totalWithTip: 120,
      perPerson: 30,
    });
  });
});

describe('exportTransactionsToCsv', () => {
  it('formats CSV header and escapes commas', () => {
    const csv = exportTransactionsToCsv([
      {
        id: 'x',
        title: 'Dinner, drinks',
        amount: 85.5,
        type: 'expense',
        category: 'food',
        date: '2026-12-10',
      },
    ]);
    expect(csv).toContain('Date,Title,Type,Category,Amount,Notes');
    expect(csv).toContain('"Dinner, drinks"');
    expect(csv).toContain('85.50');
  });
});
