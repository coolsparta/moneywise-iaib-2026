import { ArrowDownLeft, ArrowUpRight, Flame, IndianRupee } from 'lucide-react';
import { DashboardSummary } from '../utils/analytics';
import { formatINR } from '../utils/format';

interface SummaryCardsProps {
  summary: DashboardSummary;
  noSpendStreak: { days: number; hasHistory: boolean };
  transactionCount: number;
}

export function SummaryCards({
  summary,
  noSpendStreak,
  transactionCount,
}: SummaryCardsProps) {
  const balanceNegative = summary.currentBalance < 0;

  return (
    <section aria-label="Financial Overview" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Pocket Money Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track inflows, everyday expenses, and savings targets in ₹ · Stored privately on this device
          </p>
        </div>

        {/* Bonus Feature: No-Spend Streak Badge */}
        <div
          className="inline-flex items-center gap-2.5 self-start sm:self-auto px-3.5 py-2 rounded-2xl bg-white border border-slate-200/90 shrink-0"
          title="Consecutive days ending today with ₹0 Money Out"
        >
          <span
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
              noSpendStreak.days > 0
                ? 'bg-amber-50 text-amber-600'
                : 'bg-slate-100 text-slate-400'
            }`}
          >
            <Flame className="w-4 h-4" />
          </span>
          <div className="leading-tight">
            <p className="text-xs font-medium text-slate-500">No-Spend Streak</p>
            <p className="text-sm font-bold text-slate-900 tabular-nums">
              {noSpendStreak.hasHistory ? (
                <>
                  {noSpendStreak.days}{' '}
                  {noSpendStreak.days === 1 ? 'day' : 'days'}
                  {noSpendStreak.days > 0 ? ' · ₹0 today' : ' · Spent today'}
                </>
              ) : (
                '0 days · Ready to track'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Three Top Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Total Money Received */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-600">
              Total Money Received
            </span>
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <ArrowDownLeft className="w-4 h-4" strokeWidth={2.25} />
            </span>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-bold text-emerald-700 font-mono tabular-nums tracking-tight break-all">
              {formatINR(summary.totalReceived)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              All pocket money &amp; inflows
            </p>
          </div>
        </div>

        {/* Card 2: Total Money Spent */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-600">
              Total Money Spent
            </span>
            <span className="w-9 h-9 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-4 h-4" strokeWidth={2.25} />
            </span>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-bold text-rose-700 font-mono tabular-nums tracking-tight break-all">
              {formatINR(summary.totalSpent)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Across {transactionCount} saved{' '}
              {transactionCount === 1 ? 'entry' : 'entries'}
            </p>
          </div>
        </div>

        {/* Card 3: Current Balance */}
        <div className="bg-slate-900 rounded-2xl p-5 flex flex-col justify-between gap-3 text-white">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-300">
              Current Balance
            </span>
            <span className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0">
              <IndianRupee className="w-4 h-4" strokeWidth={2.25} />
            </span>
          </div>
          <div>
            <p
              className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums tracking-tight break-all ${
                balanceNegative ? 'text-rose-300' : 'text-white'
              }`}
            >
              {formatINR(summary.currentBalance)}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {balanceNegative
                ? 'Expenses exceed logged pocket money'
                : 'Available toward your savings goal'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
