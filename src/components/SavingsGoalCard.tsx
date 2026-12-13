import React, { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Pencil,
  Target,
  X,
} from 'lucide-react';
import { GoalValidationErrors, SavingsGoal } from '../types/finance';
import { DashboardSummary } from '../utils/analytics';
import {
  formatFullDate,
  formatINR,
  validateGoalInput,
} from '../utils/format';

interface SavingsGoalCardProps {
  goal: SavingsGoal;
  summary: DashboardSummary;
  onUpdateGoal: (goal: SavingsGoal) => void;
}

export function SavingsGoalCard({
  goal,
  summary,
  onUpdateGoal,
}: SavingsGoalCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(goal.name);
  const [targetAmount, setTargetAmount] = useState(String(goal.targetAmount));
  const [targetDate, setTargetDate] = useState(goal.targetDate);
  const [errors, setErrors] = useState<GoalValidationErrors>({});

  const openEditor = () => {
    setName(goal.name);
    setTargetAmount(String(goal.targetAmount));
    setTargetDate(goal.targetDate);
    setErrors({});
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateGoalInput({ name, targetAmount, targetDate });
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    onUpdateGoal({
      name: name.trim(),
      targetAmount: Math.round(Number(targetAmount) * 100) / 100,
      targetDate: targetDate.trim(),
    });
    setErrors({});
    setIsEditing(false);
  };

  const pctRounded = Math.round(summary.goalProgressPercent);
  const isReached = summary.remainingToGoal === 0;

  return (
    <section
      aria-label="Savings Goal"
      className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 mt-0.5">
            <Target className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Savings Goal</p>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
              {goal.name}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>Target by {formatFullDate(goal.targetDate)}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {summary.daysLeft > 0
                  ? `${summary.daysLeft} ${summary.daysLeft === 1 ? 'day' : 'days'} left`
                  : summary.daysLeft === 0
                  ? 'Due today'
                  : `${Math.abs(summary.daysLeft)} ${Math.abs(summary.daysLeft) === 1 ? 'day' : 'days'} past due`}
              </span>
            </p>
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={openEditor}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit Goal</span>
          </button>
        )}
      </div>

      {isEditing ? (
        <form onSubmit={handleSave} noValidate className="mt-5 pt-5 border-t border-slate-100 space-y-4">
          <div>
            <label
              htmlFor="goal-name"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Goal Name
            </label>
            <input
              id="goal-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="e.g., Wireless Headphones"
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 transition-colors ${
                errors.name
                  ? 'border-rose-400 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-teal-600 focus:ring-teal-100'
              }`}
            />
            {errors.name && (
              <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {errors.name}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="goal-amount"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Target Amount (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                  ₹
                </span>
                <input
                  id="goal-amount"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="1"
                  value={targetAmount}
                  onChange={(e) => {
                    setTargetAmount(e.target.value);
                    if (errors.targetAmount)
                      setErrors((prev) => ({ ...prev, targetAmount: undefined }));
                  }}
                  placeholder="2000"
                  className={`w-full min-h-[44px] pl-8 pr-3.5 py-2.5 rounded-xl border text-sm font-mono tabular-nums text-slate-900 bg-white focus:outline-none focus:ring-2 transition-colors ${
                    errors.targetAmount
                      ? 'border-rose-400 focus:ring-rose-200'
                      : 'border-slate-200 focus:border-teal-600 focus:ring-teal-100'
                  }`}
                />
              </div>
              {errors.targetAmount && (
                <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {errors.targetAmount}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="goal-date"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Target Date
              </label>
              <input
                id="goal-date"
                type="date"
                value={targetDate}
                onChange={(e) => {
                  setTargetDate(e.target.value);
                  if (errors.targetDate)
                    setErrors((prev) => ({ ...prev, targetDate: undefined }));
                }}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-sm font-mono tabular-nums text-slate-900 bg-white focus:outline-none focus:ring-2 transition-colors ${
                  errors.targetDate
                    ? 'border-rose-400 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-teal-600 focus:ring-teal-100'
                }`}
              />
              {errors.targetDate && (
                <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {errors.targetDate}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setIsEditing(false);
              }}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200/80 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Save Goal
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-5 space-y-3">
          {/* Numeric Progress Row */}
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                {formatINR(Math.max(0, summary.currentBalance))}
              </span>
              <span className="text-sm text-slate-500 font-mono tabular-nums">
                of {formatINR(goal.targetAmount)}
              </span>
            </div>
            <span
              className={`text-sm font-bold font-mono tabular-nums ${
                isReached ? 'text-emerald-700' : 'text-teal-700'
              }`}
            >
              {pctRounded}% complete
            </span>
          </div>

          {/* Progress Bar */}
          <div
            role="progressbar"
            aria-valuenow={pctRounded}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Savings progress toward ${goal.name}`}
            className="w-full h-3.5 rounded-full bg-slate-100 overflow-hidden"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isReached ? 'bg-emerald-600' : 'bg-teal-600'
              }`}
              style={{ width: `${summary.goalProgressPercent}%` }}
            />
          </div>

          {/* Remaining Breakdown */}
          <div className="flex items-center justify-between gap-2 pt-1 text-xs sm:text-sm">
            <span className="text-slate-600">
              {isReached ? (
                <strong className="text-emerald-700 font-semibold">
                  Goal reached! You saved {formatINR(summary.currentBalance)}.
                </strong>
              ) : (
                <>
                  <strong className="text-slate-900 font-mono tabular-nums font-semibold">
                    {formatINR(summary.remainingToGoal)}
                  </strong>{' '}
                  more needed
                </>
              )}
            </span>
            {!isReached && summary.daysLeft > 0 && (
              <span className="text-slate-500 font-mono tabular-nums shrink-0">
                {formatINR(summary.dailySavingsNeeded)}/day pace
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
