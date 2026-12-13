/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { ConfirmModal } from './components/ConfirmModal';
import { EditTransactionModal } from './components/EditTransactionModal';
import { EntryFormCard } from './components/EntryFormCard';
import { Header } from './components/Header';
import { MoneyCoachCard } from './components/MoneyCoachCard';
import { SavingsGoalCard } from './components/SavingsGoalCard';
import { SmartAlertsBanner } from './components/SmartAlertsBanner';
import { SpendingChartCard } from './components/SpendingChartCard';
import { SummaryCards } from './components/SummaryCards';
import { TransactionHistory } from './components/TransactionHistory';
import {
  Category,
  SavingsGoal,
  Transaction,
  TransactionFilters,
  TransactionType,
} from './types/finance';
import {
  computeCategorySpending,
  computeNoSpendStreak,
  computeSmartAlerts,
  computeSummary,
  filterAndSortTransactions,
  generateMoneyCoachTips,
} from './utils/analytics';
import { formatINR } from './utils/format';
import {
  createDefaultGoal,
  createEmptyGoal,
  createSampleTransactions,
  loadInitialState,
  saveGoal,
  saveTransactions,
} from './utils/storage';

const INITIAL_FILTERS: TransactionFilters = {
  search: '',
  category: 'all',
  type: 'all',
  datePreset: 'all',
  startDate: '',
  endDate: '',
};

export default function App() {
  const initialState = useMemo(() => loadInitialState(), []);

  const [transactions, setTransactions] = useState<Transaction[]>(
    initialState.transactions
  );
  const [goal, setGoal] = useState<SavingsGoal>(initialState.goal);
  const [filters, setFilters] = useState<TransactionFilters>(INITIAL_FILTERS);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [deletedUndo, setDeletedUndo] = useState<Transaction | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  // Persist transactions and goal to localStorage automatically
  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveGoal(goal);
  }, [goal]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  // Derived analytics — all dashboard KPIs, charts, alerts, streak & coach update instantaneously
  const summary = useMemo(
    () => computeSummary(transactions, goal),
    [transactions, goal]
  );

  const categorySpending = useMemo(
    () => computeCategorySpending(transactions),
    [transactions]
  );

  const smartAlerts = useMemo(
    () => computeSmartAlerts(transactions, goal, summary, categorySpending),
    [transactions, goal, summary, categorySpending]
  );

  const noSpendStreak = useMemo(
    () => computeNoSpendStreak(transactions),
    [transactions]
  );

  const coachTips = useMemo(
    () =>
      generateMoneyCoachTips(
        summary,
        categorySpending,
        goal,
        noSpendStreak.days
      ),
    [summary, categorySpending, goal, noSpendStreak.days]
  );

  const filteredTransactions = useMemo(
    () => filterAndSortTransactions(transactions, filters),
    [transactions, filters]
  );

  // Handlers
  const handleAddTransaction = (data: {
    date: string;
    type: TransactionType;
    category: Category;
    amount: number;
    note: string;
  }) => {
    const newTx: Transaction = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      ...data,
      createdAt: Date.now(),
    };
    setTransactions((prev) => [newTx, ...prev]);
  };

  const handleUpdateTransaction = (updated: Transaction) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === updated.id ? updated : tx))
    );
  };

  const handleDeleteTransaction = (target: Transaction) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== target.id));
    setDeletedUndo(target);
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    undoTimerRef.current = window.setTimeout(() => {
      setDeletedUndo(null);
    }, 5500);
  };

  const handleUndoDelete = () => {
    if (!deletedUndo) return;
    setTransactions((prev) => [deletedUndo, ...prev]);
    setDeletedUndo(null);
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  };

  const handleLoadSampleData = () => {
    setTransactions(createSampleTransactions());
    setGoal(createDefaultGoal());
    setFilters(INITIAL_FILTERS);
    setDeletedUndo(null);
  };

  const handleConfirmClearAll = () => {
    setTransactions([]);
    setGoal(createEmptyGoal());
    setFilters(INITIAL_FILTERS);
    setDeletedUndo(null);
    setConfirmClearOpen(false);
  };

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden flex flex-col">
      <Header
        onLoadSampleData={handleLoadSampleData}
        onRequestClearAll={() => setConfirmClearOpen(true)}
        hasTransactions={transactions.length > 0}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Top Summary Cards + No-Spend Streak */}
        <SummaryCards
          summary={summary}
          noSpendStreak={noSpendStreak}
          transactionCount={transactions.length}
        />

        {/* F6 Dynamic Smart Alerts Banner */}
        <SmartAlertsBanner alerts={smartAlerts} />

        {/* Primary Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Add Entry Form (F1) + Smart Money Coach (Bonus) */}
          <div className="lg:col-span-5 space-y-6 min-w-0">
            <EntryFormCard onAddTransaction={handleAddTransaction} />
            <MoneyCoachCard tips={coachTips} />
          </div>

          {/* Right Column: Editable Goal Progress (F5) + Spending Chart (F5) */}
          <div className="lg:col-span-7 space-y-6 min-w-0">
            <SavingsGoalCard
              goal={goal}
              summary={summary}
              onUpdateGoal={setGoal}
            />
            <SpendingChartCard
              categorySpending={categorySpending}
              totalSpent={summary.totalSpent}
            />
          </div>
        </div>

        {/* Full-Width Filterable Saved History Ledger (F2, F3, F4) */}
        <TransactionHistory
          allTransactionsCount={transactions.length}
          filteredTransactions={filteredTransactions}
          filters={filters}
          onChangeFilters={setFilters}
          onResetFilters={() => setFilters(INITIAL_FILTERS)}
          onEdit={setEditingTx}
          onDelete={handleDeleteTransaction}
        />
      </main>

      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 border-t border-slate-200/70 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>MoneyWise — Pocket Money &amp; Savings Tracker</span>
        <span>All data is saved locally in your browser</span>
      </footer>

      {/* F3 Edit Entry Modal */}
      <EditTransactionModal
        transaction={editingTx}
        onClose={() => setEditingTx(null)}
        onSave={handleUpdateTransaction}
      />

      {/* Clear All Data Confirmation Modal */}
      <ConfirmModal
        open={confirmClearOpen}
        title="Clear all saved data?"
        description="This will remove all saved transactions and reset your savings goal on this browser. You can always reload sample data anytime."
        confirmLabel="Clear All Data"
        tone="danger"
        onConfirm={handleConfirmClearAll}
        onCancel={() => setConfirmClearOpen(false)}
      />

      {/* Non-intrusive Undo Delete Toast */}
      {deletedUndo && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md bg-slate-900 text-white rounded-2xl px-4 py-3 shadow-lg flex items-center justify-between gap-3"
        >
          <p className="text-xs sm:text-sm truncate">
            Deleted {deletedUndo.category} ({formatINR(deletedUndo.amount)})
          </p>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleUndoDelete}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Undo
            </button>
            <button
              type="button"
              onClick={() => setDeletedUndo(null)}
              aria-label="Dismiss notification"
              className="w-7 h-7 rounded-lg text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
