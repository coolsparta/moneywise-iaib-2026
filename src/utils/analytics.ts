import { Category, SavingsGoal, Transaction, TransactionFilters } from '../types/finance';
import { diffCalendarDays, formatINR, getTodayISO, offsetDaysISO } from './format';

export const CATEGORY_COLORS: Record<Category, string> = {
  'Food & Snacks': '#f97316', // Warm tangerine
  Books: '#2563eb', // Cobalt blue
  Travel: '#0d9488', // Teal
  Entertainment: '#e11d48', // Rose crimson
  'Pocket Money': '#16a34a', // Emerald
  Other: '#64748b', // Slate
};

export interface DashboardSummary {
  totalReceived: number;
  totalSpent: number;
  currentBalance: number;
  goalProgressPercent: number;
  remainingToGoal: number;
  daysLeft: number;
  dailySavingsNeeded: number;
}

export interface CategorySpendItem {
  category: Category;
  amount: number;
  percentage: number;
  color: string;
}

export interface SmartAlertsData {
  dailyPace: {
    status: 'reached' | 'overdue' | 'active';
    message: string;
    detail: string;
  };
  topCategory: {
    hasExpenses: boolean;
    category?: Category;
    percentage?: number;
    amount?: number;
    message: string;
  };
  weeklyActivity: {
    weeklySpent: number;
    weeklyMessage: string;
    isInactive: boolean;
    daysSinceLastActivity: number | null;
    inactivityMessage: string | null;
  };
}

export interface MoneyCoachTip {
  id: string;
  title: string;
  body: string;
  tag: string;
}

export function computeSummary(
  transactions: Transaction[],
  goal: SavingsGoal
): DashboardSummary {
  let totalReceived = 0;
  let totalSpent = 0;

  for (const tx of transactions) {
    if (tx.type === 'in') {
      totalReceived += tx.amount;
    } else {
      totalSpent += tx.amount;
    }
  }

  const currentBalance = totalReceived - totalSpent;
  const remainingToGoal = Math.max(0, goal.targetAmount - currentBalance);
  const rawProgress =
    goal.targetAmount > 0 ? (currentBalance / goal.targetAmount) * 100 : 0;
  const goalProgressPercent = Math.max(0, Math.min(100, rawProgress));

  const today = getTodayISO();
  const daysLeft = diffCalendarDays(today, goal.targetDate);
  const dailySavingsNeeded =
    remainingToGoal > 0 && daysLeft > 0 ? Math.ceil(remainingToGoal / daysLeft) : 0;

  return {
    totalReceived,
    totalSpent,
    currentBalance,
    goalProgressPercent,
    remainingToGoal,
    daysLeft,
    dailySavingsNeeded,
  };
}

export function computeCategorySpending(
  transactions: Transaction[]
): CategorySpendItem[] {
  const totals = new Map<Category, number>();
  let totalOut = 0;

  for (const tx of transactions) {
    if (tx.type === 'out') {
      totalOut += tx.amount;
      totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
    }
  }

  if (totalOut <= 0) return [];

  const items: CategorySpendItem[] = [];
  totals.forEach((amount, category) => {
    items.push({
      category,
      amount,
      percentage: (amount / totalOut) * 100,
      color: CATEGORY_COLORS[category],
    });
  });

  return items.sort((a, b) => b.amount - a.amount);
}

/**
 * Computes live F6 Smart Alerts (Daily Pace, Top Category Share, Weekly Spend & Inactivity).
 */
export function computeSmartAlerts(
  transactions: Transaction[],
  goal: SavingsGoal,
  summary: DashboardSummary,
  categoryBreakdown: CategorySpendItem[]
): SmartAlertsData {
  const today = getTodayISO();
  const weekStart = offsetDaysISO(-6, today); // Last 7 days including today

  // 1. Daily Savings Pace Alert
  let dailyPace: SmartAlertsData['dailyPace'];
  if (summary.remainingToGoal === 0) {
    dailyPace = {
      status: 'reached',
      message: 'Goal reached! Great job!',
      detail: `Your balance of ${formatINR(summary.currentBalance)} covers "${goal.name}".`,
    };
  } else if (summary.daysLeft <= 0) {
    dailyPace = {
      status: 'overdue',
      message: 'Target date has passed — update your goal date to recalculate daily savings.',
      detail: `${formatINR(summary.remainingToGoal)} still needed for "${goal.name}".`,
    };
  } else {
    const dayWord = summary.daysLeft === 1 ? 'day' : 'days';
    dailyPace = {
      status: 'active',
      message: `Save ${formatINR(summary.dailySavingsNeeded)} a day to reach your goal in ${summary.daysLeft} ${dayWord}.`,
      detail: `${formatINR(summary.remainingToGoal)} left toward ${formatINR(goal.targetAmount)}.`,
    };
  }

  // 2. Top Category Share Alert
  let topCategory: SmartAlertsData['topCategory'];
  if (categoryBreakdown.length === 0) {
    topCategory = {
      hasExpenses: false,
      message: 'No expenses recorded yet.',
    };
  } else {
    const top = categoryBreakdown[0];
    const pctRounded = Math.round(top.percentage);
    topCategory = {
      hasExpenses: true,
      category: top.category,
      percentage: pctRounded,
      amount: top.amount,
      message: `${top.category} is ${pctRounded}% of your spending.`,
    };
  }

  // 3. Weekly Spend & Inactivity Alert
  let weeklySpent = 0;
  let latestDate: string | null = null;

  for (const tx of transactions) {
    if (tx.type === 'out' && tx.date >= weekStart && tx.date <= today) {
      weeklySpent += tx.amount;
    }
    if (tx.date <= today && (!latestDate || tx.date > latestDate)) {
      latestDate = tx.date;
    }
  }

  // Also check if all transactions are in the future (edge case)
  if (!latestDate && transactions.length > 0) {
    latestDate = transactions.reduce(
      (max, tx) => (tx.date > max ? tx.date : max),
      transactions[0].date
    );
  }

  const weeklyMessage =
    weeklySpent > 0
      ? `Spent ${formatINR(weeklySpent)} this week (last 7 days).`
      : 'Zero spent this week — great control!';

  let isInactive = false;
  let daysSinceLastActivity: number | null = null;
  let inactivityMessage: string | null = null;

  if (transactions.length === 0) {
    isInactive = true;
    inactivityMessage = 'No activity logged yet — add your pocket money or latest expense.';
  } else if (latestDate) {
    const gap = diffCalendarDays(latestDate, today);
    daysSinceLastActivity = Math.max(0, gap);
    if (gap >= 3) {
      isInactive = true;
      inactivityMessage = `No entry logged in ${gap} days — log recent activity to keep your budget accurate.`;
    }
  }

  return {
    dailyPace,
    topCategory,
    weeklyActivity: {
      weeklySpent,
      weeklyMessage,
      isInactive,
      daysSinceLastActivity,
      inactivityMessage,
    },
  };
}

/**
 * Bonus Feature: No-Spend Streak Badge
 * Counts consecutive calendar days ending today with ₹0 Money Out.
 */
export function computeNoSpendStreak(transactions: Transaction[]): {
  days: number;
  hasHistory: boolean;
} {
  if (transactions.length === 0) {
    return { days: 0, hasHistory: false };
  }

  const today = getTodayISO();
  const spendDates = new Set<string>();
  let earliestDate = today;

  for (const tx of transactions) {
    if (tx.date < earliestDate) {
      earliestDate = tx.date;
    }
    if (tx.type === 'out') {
      spendDates.add(tx.date);
    }
  }

  // Walk backwards from today while there is ₹0 Money Out on that day
  // Stop if we hit a spend day or go past the earliest logged date (cap 365 days)
  const maxCheck = Math.min(365, Math.max(1, diffCalendarDays(earliestDate, today) + 1));
  let streak = 0;

  for (let offset = 0; offset < maxCheck; offset++) {
    const checkDate = offsetDaysISO(-offset, today);
    if (spendDates.has(checkDate)) {
      break;
    }
    streak += 1;
  }

  return { days: streak, hasHistory: true };
}

/**
 * Bonus Feature: Local rule-based Smart Money Coach tips tailored for Indian students.
 */
export function generateMoneyCoachTips(
  summary: DashboardSummary,
  categoryBreakdown: CategorySpendItem[],
  goal: SavingsGoal,
  streakDays: number
): MoneyCoachTip[] {
  const tips: MoneyCoachTip[] = [];

  // Tip 1: Based on top spending category
  if (categoryBreakdown.length > 0) {
    const top = categoryBreakdown[0];
    const potentialWeeklySaving = Math.max(50, Math.round((top.amount * 0.2) / 10) * 10);

    switch (top.category) {
      case 'Food & Snacks':
        tips.push({
          id: 'tip-food',
          tag: 'Food & Snacks',
          title: 'Trim impulse canteen & café spends',
          body: `Food & Snacks makes up ${Math.round(top.percentage)}% of your expenses (${formatINR(top.amount)}). Carrying a water bottle and swapping two café runs a week for mess/home snacks could save ~${formatINR(potentialWeeklySaving)}.`,
        });
        break;
      case 'Entertainment':
        tips.push({
          id: 'tip-entertainment',
          tag: 'Entertainment',
          title: 'Set a weekend fun budget',
          body: `Entertainment is your top spend at ${Math.round(top.percentage)}% (${formatINR(top.amount)}). Try student-discount weekday shows or a fixed weekly cap to pocket an extra ${formatINR(potentialWeeklySaving)}.`,
        });
        break;
      case 'Travel':
        tips.push({
          id: 'tip-travel',
          tag: 'Travel',
          title: 'Optimize campus commute costs',
          body: `Travel accounts for ${Math.round(top.percentage)}% of your outflow (${formatINR(top.amount)}). Using a student metro/bus pass or splitting autos with classmates can shave ~${formatINR(potentialWeeklySaving)} off your commute.`,
        });
        break;
      case 'Books':
        tips.push({
          id: 'tip-books',
          tag: 'Books & Study',
          title: 'Use college library & senior swaps',
          body: `Books & notes represent ${Math.round(top.percentage)}% of spending (${formatINR(top.amount)}). Borrowing reference editions from the college library or buying second-hand copies from seniors keeps study costs lean.`,
        });
        break;
      default:
        tips.push({
          id: 'tip-other',
          tag: top.category,
          title: `Review your ${top.category} expenses`,
          body: `${top.category} leads your outflow at ${Math.round(top.percentage)}% (${formatINR(top.amount)}). Applying a 24-hour wait rule on non-essential buys can easily free up ${formatINR(potentialWeeklySaving)}.`,
        });
        break;
    }
  } else {
    tips.push({
      id: 'tip-start',
      tag: 'Getting Started',
      title: 'Log every small chai or auto fare',
      body: 'Small ₹20–₹50 daily expenses add up to over ₹1,000 a month. Recording them right away helps you spot hidden leaks early.',
    });
  }

  // Tip 2: Based on savings pace and goal progress
  if (summary.remainingToGoal === 0) {
    tips.push({
      id: 'tip-goal-reached',
      tag: 'Goal Achieved',
      title: `Ready for "${goal.name}"!`,
      body: `You hit your ${formatINR(goal.targetAmount)} target with ${formatINR(summary.currentBalance)} saved. Keep a small ₹200–₹300 emergency buffer even after you buy it.`,
    });
  } else if (summary.daysLeft <= 0) {
    tips.push({
      id: 'tip-goal-date',
      tag: 'Goal Reset',
      title: 'Pick a fresh realistic target date',
      body: `You still need ${formatINR(summary.remainingToGoal)} for "${goal.name}". Extending your target date by 14–21 days turns a steep gap into an easy daily habit.`,
    });
  } else {
    const daily = summary.dailySavingsNeeded;
    tips.push({
      id: 'tip-pace',
      tag: 'Daily Pace',
      title: `Park ${formatINR(daily)} before spending`,
      body: `To reach "${goal.name}" in ${summary.daysLeft} ${summary.daysLeft === 1 ? 'day' : 'days'}, mentally set aside ${formatINR(daily)} each day (about ${formatINR(daily * 7)}/week) right when pocket money arrives.`,
    });
  }

  // Tip 3: Balance / Streak reinforcement
  if (summary.currentBalance < 0) {
    tips.push({
      id: 'tip-negative',
      tag: 'Balance Alert',
      title: 'Pause non-essential buys this week',
      body: `Your spending exceeds recorded pocket money by ${formatINR(Math.abs(summary.currentBalance))}. Double-check if any pocket money inflow wasn't logged yet, and aim for 2 no-spend days.`,
    });
  } else if (streakDays >= 2) {
    tips.push({
      id: 'tip-streak',
      tag: 'Habit Momentum',
      title: `${streakDays}-day no-spend streak going strong`,
      body: 'Zero-spend days are the fastest cheat code for student savings. Try challenging yourself to 2 planned no-spend days every college week.',
    });
  }

  return tips.slice(0, 2);
}

/**
 * Filters and sorts transactions newest-date-first for F2 & F4.
 */
export function filterAndSortTransactions(
  transactions: Transaction[],
  filters: TransactionFilters
): Transaction[] {
  const query = filters.search.trim().toLowerCase();
  const today = getTodayISO();
  const weekStart = offsetDaysISO(-6, today);

  const filtered = transactions.filter((tx) => {
    if (filters.type !== 'all' && tx.type !== filters.type) {
      return false;
    }
    if (filters.category !== 'all' && tx.category !== filters.category) {
      return false;
    }
    if (query) {
      const inNote = tx.note.toLowerCase().includes(query);
      const inCategory = tx.category.toLowerCase().includes(query);
      if (!inNote && !inCategory) {
        return false;
      }
    }

    if (filters.datePreset === 'week') {
      if (tx.date < weekStart || tx.date > today) {
        return false;
      }
    } else if (filters.datePreset === 'custom') {
      if (filters.startDate && tx.date < filters.startDate) {
        return false;
      }
      if (filters.endDate && tx.date > filters.endDate) {
        return false;
      }
    }

    return true;
  });

  // Sort newest date first, then newest createdAt
  return filtered.sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.createdAt - a.createdAt;
  });
}
