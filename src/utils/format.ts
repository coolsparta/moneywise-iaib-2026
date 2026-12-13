import {
  CATEGORIES,
  Category,
  GoalFormInput,
  GoalValidationErrors,
  TransactionFormInput,
  TransactionValidationErrors,
} from '../types/finance';

/**
 * Formats a numeric value in Indian Rupees (e.g., ₹2,000 or ₹1,25,450.50).
 */
export function formatINR(amount: number, options?: { showSign?: boolean }): string {
  const isNegative = amount < 0;
  const absVal = Math.abs(amount);
  const hasDecimals = Math.abs(absVal - Math.round(absVal)) > 0.001;

  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(absVal);

  if (isNegative) {
    return `-₹${formatted}`;
  }
  if (options?.showSign && amount > 0) {
    return `+₹${formatted}`;
  }
  return `₹${formatted}`;
}

/**
 * Returns today's date in local timezone as YYYY-MM-DD.
 */
export function getTodayISO(): string {
  const now = new Date();
  return toISODate(now);
}

/**
 * Converts a local Date object to YYYY-MM-DD.
 */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Offsets today's local date by `deltaDays` (positive for future, negative for past).
 */
export function offsetDaysISO(deltaDays: number, baseISO?: string): string {
  const base = baseISO ? parseISODateLocal(baseISO) : new Date();
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + deltaDays);
  return toISODate(d);
}

/**
 * Strictly validates that a string is a real, possible calendar date in YYYY-MM-DD format.
 * Rejects blank dates, malformed dates, impossible dates like 2026-02-30, or absurd years.
 */
export function isValidDateString(value: string): boolean {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1900 || year > 2100) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;

  const dateObj = new Date(year, month - 1, day);
  return (
    dateObj.getFullYear() === year &&
    dateObj.getMonth() === month - 1 &&
    dateObj.getDate() === day
  );
}

/**
 * Parses a validated YYYY-MM-DD string into a local midnight Date.
 */
export function parseISODateLocal(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Returns integer calendar days from `fromISO` to `toISO` (toISO - fromISO).
 */
export function diffCalendarDays(fromISO: string, toISO: string): number {
  const a = parseISODateLocal(fromISO);
  const b = parseISODateLocal(toISO);
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / (1000 * 60 * 60 * 24));
}

/**
 * Formats YYYY-MM-DD as human-friendly Indian date, e.g., "13 Dec 2026" or "Today".
 */
export function formatDisplayDate(isoDate: string): string {
  if (!isValidDateString(isoDate)) return isoDate;
  const today = getTodayISO();
  const yesterday = offsetDaysISO(-1, today);
  if (isoDate === today) return 'Today';
  if (isoDate === yesterday) return 'Yesterday';

  const dateObj = parseISODateLocal(isoDate);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dateObj);
}

export function formatFullDate(isoDate: string): string {
  if (!isValidDateString(isoDate)) return isoDate;
  const dateObj = parseISODateLocal(isoDate);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dateObj);
}

/**
 * Strict validation for Add & Edit Transaction forms (F1 & F3).
 */
export function validateTransactionInput(
  input: TransactionFormInput
): TransactionValidationErrors {
  const errors: TransactionValidationErrors = {};

  if (!input.date || !input.date.trim()) {
    errors.date = 'Please select a date.';
  } else if (!isValidDateString(input.date)) {
    errors.date = 'Enter a valid calendar date (YYYY-MM-DD).';
  }

  if (!input.category || !(CATEGORIES as readonly string[]).includes(input.category as Category)) {
    errors.category = 'Please choose a valid category.';
  }

  const trimmedAmount = input.amount.trim();
  if (!trimmedAmount) {
    errors.amount = 'Enter an amount in ₹.';
  } else {
    const num = Number(trimmedAmount);
    if (!Number.isFinite(num) || Number.isNaN(num)) {
      errors.amount = 'Amount must be a valid number.';
    } else if (num <= 0) {
      errors.amount = 'Amount must be greater than ₹0.';
    } else if (num > 10000000) {
      errors.amount = 'Amount cannot exceed ₹1,00,00,000.';
    }
  }

  if (input.note.trim().length > 120) {
    errors.note = 'Note must be 120 characters or fewer.';
  }

  return errors;
}

/**
 * Strict validation for Savings Goal settings (F5).
 */
export function validateGoalInput(input: GoalFormInput): GoalValidationErrors {
  const errors: GoalValidationErrors = {};

  if (!input.name.trim()) {
    errors.name = 'Enter a name for your savings goal.';
  } else if (input.name.trim().length > 60) {
    errors.name = 'Goal name must be 60 characters or fewer.';
  }

  const trimmedAmount = input.targetAmount.trim();
  if (!trimmedAmount) {
    errors.targetAmount = 'Enter a target amount in ₹.';
  } else {
    const num = Number(trimmedAmount);
    if (!Number.isFinite(num) || Number.isNaN(num)) {
      errors.targetAmount = 'Target amount must be a valid number.';
    } else if (num <= 0) {
      errors.targetAmount = 'Target amount must be greater than ₹0.';
    } else if (num > 10000000) {
      errors.targetAmount = 'Target amount cannot exceed ₹1,00,00,000.';
    }
  }

  if (!input.targetDate || !input.targetDate.trim()) {
    errors.targetDate = 'Please select a target date.';
  } else if (!isValidDateString(input.targetDate)) {
    errors.targetDate = 'Enter a valid calendar date.';
  }

  return errors;
}
