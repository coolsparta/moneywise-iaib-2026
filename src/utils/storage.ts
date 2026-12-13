import { SavingsGoal, Transaction } from '../types/finance';
import { getTodayISO, isValidDateString, offsetDaysISO } from './format';

const TRANSACTIONS_KEY = 'moneywise_transactions_v1';
const GOAL_KEY = 'moneywise_goal_v1';
const INITIALIZED_KEY = 'moneywise_initialized_v1';

export function createDefaultGoal(): SavingsGoal {
  return {
    name: 'Wireless Headphones',
    targetAmount: 2000,
    targetDate: offsetDaysISO(20),
  };
}

export function createEmptyGoal(): SavingsGoal {
  return {
    name: 'My Savings Goal',
    targetAmount: 2000,
    targetDate: offsetDaysISO(30),
  };
}

/**
 * Pre-populated realistic Indian student sample transactions (7 entries)
 * spanning Pocket Money, Food & Snacks, Travel, Books, and Entertainment.
 */
export function createSampleTransactions(): Transaction[] {
  const today = getTodayISO();
  const now = Date.now();

  return [
    {
      id: 'sample-tx-1',
      date: offsetDaysISO(-6, today),
      type: 'in',
      category: 'Pocket Money',
      amount: 1600,
      note: 'Monthly pocket money from parents',
      createdAt: now - 600000,
    },
    {
      id: 'sample-tx-2',
      date: offsetDaysISO(-5, today),
      type: 'out',
      category: 'Food & Snacks',
      amount: 210,
      note: 'College canteen lunch & cutting chai',
      createdAt: now - 500000,
    },
    {
      id: 'sample-tx-3',
      date: offsetDaysISO(-4, today),
      type: 'out',
      category: 'Books',
      amount: 320,
      note: 'Semester reference guide & xerox notes',
      createdAt: now - 400000,
    },
    {
      id: 'sample-tx-4',
      date: offsetDaysISO(-3, today),
      type: 'out',
      category: 'Travel',
      amount: 140,
      note: 'Metro card recharge & shared auto',
      createdAt: now - 300000,
    },
    {
      id: 'sample-tx-5',
      date: offsetDaysISO(-2, today),
      type: 'out',
      category: 'Entertainment',
      amount: 220,
      note: 'Weekend movie ticket with friends',
      createdAt: now - 200000,
    },
    {
      id: 'sample-tx-6',
      date: offsetDaysISO(-2, today),
      type: 'out',
      category: 'Food & Snacks',
      amount: 140,
      note: 'Evening samosa & cold coffee near campus',
      createdAt: now - 150000,
    },
    {
      id: 'sample-tx-7',
      date: offsetDaysISO(-1, today),
      type: 'in',
      category: 'Pocket Money',
      amount: 450,
      note: 'Maths tutoring pocket money bonus',
      createdAt: now - 100000,
    },
  ];
}

export interface LoadedState {
  transactions: Transaction[];
  goal: SavingsGoal;
}

/**
 * Loads persisted state from localStorage.
 * On first-ever visit (when localStorage has never been initialized), seeds demo data.
 */
export function loadInitialState(): LoadedState {
  try {
    const initialized = localStorage.getItem(INITIALIZED_KEY);
    const rawTx = localStorage.getItem(TRANSACTIONS_KEY);
    const rawGoal = localStorage.getItem(GOAL_KEY);

    if (!initialized && !rawTx && !rawGoal) {
      const sampleTx = createSampleTransactions();
      const sampleGoal = createDefaultGoal();
      saveTransactions(sampleTx);
      saveGoal(sampleGoal);
      localStorage.setItem(INITIALIZED_KEY, 'true');
      return { transactions: sampleTx, goal: sampleGoal };
    }

    let transactions: Transaction[] = [];
    if (rawTx) {
      const parsed = JSON.parse(rawTx);
      if (Array.isArray(parsed)) {
        transactions = parsed.filter(
          (item): item is Transaction =>
            item &&
            typeof item.id === 'string' &&
            isValidDateString(item.date) &&
            (item.type === 'in' || item.type === 'out') &&
            typeof item.category === 'string' &&
            typeof item.amount === 'number' &&
            Number.isFinite(item.amount) &&
            item.amount > 0
        );
      }
    }

    let goal: SavingsGoal = createDefaultGoal();
    if (rawGoal) {
      const parsedGoal = JSON.parse(rawGoal);
      if (
        parsedGoal &&
        typeof parsedGoal.name === 'string' &&
        typeof parsedGoal.targetAmount === 'number' &&
        parsedGoal.targetAmount > 0 &&
        isValidDateString(parsedGoal.targetDate)
      ) {
        goal = parsedGoal;
      }
    }

    localStorage.setItem(INITIALIZED_KEY, 'true');
    return { transactions, goal };
  } catch {
    return {
      transactions: createSampleTransactions(),
      goal: createDefaultGoal(),
    };
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  try {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
    localStorage.setItem(INITIALIZED_KEY, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function saveGoal(goal: SavingsGoal): void {
  try {
    localStorage.setItem(GOAL_KEY, JSON.stringify(goal));
    localStorage.setItem(INITIALIZED_KEY, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
}
