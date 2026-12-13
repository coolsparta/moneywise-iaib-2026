export type TransactionType = 'in' | 'out';

export const CATEGORIES = [
  'Pocket Money',
  'Food & Snacks',
  'Travel',
  'Books',
  'Entertainment',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD (local date)
  type: TransactionType;
  category: Category;
  amount: number; // positive INR amount
  note: string;
  createdAt: number; // timestamp for deterministic same-day sorting
}

export interface SavingsGoal {
  name: string;
  targetAmount: number;
  targetDate: string; // YYYY-MM-DD
}

export type DateRangePreset = 'all' | 'week' | 'custom';

export interface TransactionFilters {
  search: string;
  category: 'all' | Category;
  type: 'all' | TransactionType;
  datePreset: DateRangePreset;
  startDate: string;
  endDate: string;
}

export interface TransactionFormInput {
  date: string;
  type: TransactionType;
  category: string;
  amount: string;
  note: string;
}

export interface TransactionValidationErrors {
  date?: string;
  category?: string;
  amount?: string;
  note?: string;
}

export interface GoalFormInput {
  name: string;
  targetAmount: string;
  targetDate: string;
}

export interface GoalValidationErrors {
  name?: string;
  targetAmount?: string;
  targetDate?: string;
}
