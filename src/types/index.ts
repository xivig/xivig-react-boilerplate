export type Theme = 'light' | 'dark' | 'system';

export type TransactionType = 'expense' | 'income';

export type ExpenseCategory =
  | 'housing'
  | 'food'
  | 'transport'
  | 'utilities'
  | 'entertainment'
  | 'health'
  | 'shopping'
  | 'other';

export type IncomeCategory = 'salary' | 'freelance' | 'investment' | 'gift' | 'other';

export type TransactionCategory = ExpenseCategory | IncomeCategory;

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR' | 'JPY';

export interface BudgetSettings {
  monthlyBudget: number;
  currency: CurrencyCode;
}

export interface ExpenseSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  savingsRate: number;
  budgetRemaining: number;
  budgetUsedPercent: number;
  isOverBudget: boolean;
}

export interface CategoryBreakdownItem {
  category: TransactionCategory;
  label: string;
  color: string;
  total: number;
  count: number;
  percent: number;
}

export interface MonthlyTrendItem {
  monthKey: string; // YYYY-MM
  label: string;
  income: number;
  expenses: number;
}

export type TransactionSort = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

export interface TransactionFilterOptions {
  search?: string;
  type?: 'all' | TransactionType;
  category?: 'all' | TransactionCategory;
  month?: string; // YYYY-MM or 'all'
  sort?: TransactionSort;
}
