import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { BudgetSettings, Transaction } from '@/types';
import { createSampleTransactions } from '@/utils/expense';

export interface ExpenseContextType {
  transactions: Transaction[];
  settings: BudgetSettings;
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, tx: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  updateSettings: (patch: Partial<BudgetSettings>) => void;
  clearAllTransactions: () => void;
  resetDemoData: () => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

const TRANSACTIONS_KEY = 'xivig-expense-transactions';
const SETTINGS_KEY = 'xivig-expense-settings';

const DEFAULT_SETTINGS: BudgetSettings = {
  monthlyBudget: 50000,
  currency: 'INR',
};

function isValidTransaction(value: unknown): value is Transaction {
  if (!value || typeof value !== 'object') return false;
  const tx = value as Record<string, unknown>;
  return (
    typeof tx.id === 'string' &&
    typeof tx.title === 'string' &&
    typeof tx.amount === 'number' &&
    Number.isFinite(tx.amount) &&
    (tx.type === 'expense' || tx.type === 'income') &&
    typeof tx.category === 'string' &&
    typeof tx.date === 'string'
  );
}

function loadInitialTransactions(): Transaction[] {
  if (typeof window === 'undefined') return createSampleTransactions();
  try {
    const raw = window.localStorage.getItem(TRANSACTIONS_KEY);
    if (!raw) return createSampleTransactions();
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every(isValidTransaction)) {
      return parsed;
    }
  } catch {
    // Fallback to starter seed data on corrupt storage
  }
  return createSampleTransactions();
}

function loadInitialSettings(): BudgetSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<BudgetSettings>;
    const validCurrency =
      parsed.currency === 'USD' ||
      parsed.currency === 'EUR' ||
      parsed.currency === 'GBP' ||
      parsed.currency === 'INR' ||
      parsed.currency === 'JPY';
    return {
      monthlyBudget:
        typeof parsed.monthlyBudget === 'number' && parsed.monthlyBudget >= 0
          ? parsed.monthlyBudget
          : DEFAULT_SETTINGS.monthlyBudget,
      currency: validCurrency && parsed.currency ? parsed.currency : 'INR',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(
    loadInitialTransactions
  );
  const [settings, setSettings] = useState<BudgetSettings>(loadInitialSettings);

  useEffect(() => {
    try {
      window.localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [transactions]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [settings]);

  const addTransaction = useCallback((tx: Omit<Transaction, 'id'>) => {
    setTransactions((prev) => [{ ...tx, id: generateId() }, ...prev]);
  }, []);

  const updateTransaction = useCallback((id: string, tx: Omit<Transaction, 'id'>) => {
    setTransactions((prev) =>
      prev.map((item) => (item.id === id ? { ...tx, id } : item))
    );
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateSettings = useCallback((patch: Partial<BudgetSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const clearAllTransactions = useCallback(() => {
    setTransactions([]);
  }, []);

  const resetDemoData = useCallback(() => {
    setTransactions(createSampleTransactions());
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const value = useMemo<ExpenseContextType>(
    () => ({
      transactions,
      settings,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      updateSettings,
      clearAllTransactions,
      resetDemoData,
    }),
    [
      transactions,
      settings,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      updateSettings,
      clearAllTransactions,
      resetDemoData,
    ]
  );

  return <ExpenseContext value={value}>{children}</ExpenseContext>;
}
