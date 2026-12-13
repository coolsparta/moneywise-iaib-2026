import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import {
  CATEGORIES,
  Category,
  TransactionFormInput,
  TransactionType,
  TransactionValidationErrors,
} from '../types/finance';
import { getTodayISO, validateTransactionInput } from '../utils/format';

interface EntryFormCardProps {
  onAddTransaction: (tx: {
    date: string;
    type: TransactionType;
    category: Category;
    amount: number;
    note: string;
  }) => void;
}

export function EntryFormCard({ onAddTransaction }: EntryFormCardProps) {
  const [date, setDate] = useState<string>(getTodayISO);
  const [type, setType] = useState<TransactionType>('out');
  const [category, setCategory] = useState<string>('Food & Snacks');
  const [amount, setAmount] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [errors, setErrors] = useState<TransactionValidationErrors>({});
  const [justAdded, setJustAdded] = useState(false);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    // Suggest a natural category when toggling if the user hasn't picked a custom mismatch
    if (nextType === 'in' && category === 'Food & Snacks') {
      setCategory('Pocket Money');
    } else if (nextType === 'out' && category === 'Pocket Money') {
      setCategory('Food & Snacks');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const input: TransactionFormInput = {
      date,
      type,
      category,
      amount,
      note,
    };

    const validation = validateTransactionInput(input);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    onAddTransaction({
      date: date.trim(),
      type,
      category: category as Category,
      amount: Math.round(Number(amount) * 100) / 100,
      note: note.trim(),
    });

    // Reset amount & note while keeping today's date ready for rapid entry
    setAmount('');
    setNote('');
    setDate(getTodayISO());
    setErrors({});
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2200);
  };

  return (
    <section
      aria-label="Add Entry"
      className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Add an Entry
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Log pocket money received or daily expenses in ₹
          </p>
        </div>
        {justAdded && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
            <CheckCircle2 className="w-4 h-4" />
            Saved
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Money In / Money Out Toggle */}
        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-1.5">
            Entry Type
          </span>
          <div
            role="group"
            aria-label="Entry Type"
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100"
          >
            <button
              type="button"
              onClick={() => handleTypeChange('out')}
              aria-pressed={type === 'out'}
              className={`min-h-[42px] px-3 py-2 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                type === 'out'
                  ? 'bg-white text-rose-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="w-4 h-4 shrink-0" />
              Money Out
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('in')}
              aria-pressed={type === 'in'}
              className={`min-h-[42px] px-3 py-2 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                type === 'in'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4 shrink-0" />
              Money In
            </button>
          </div>
        </div>

        {/* Amount + Date Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="entry-amount"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Amount (₹) <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                ₹
              </span>
              <input
                id="entry-amount"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errors.amount)
                    setErrors((prev) => ({ ...prev, amount: undefined }));
                }}
                placeholder="e.g., 150"
                aria-invalid={Boolean(errors.amount)}
                className={`w-full min-h-[44px] pl-8 pr-3.5 py-2.5 rounded-xl border text-sm font-mono tabular-nums text-slate-900 bg-white focus:outline-none focus:ring-2 transition-colors ${
                  errors.amount
                    ? 'border-rose-400 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-teal-600 focus:ring-teal-100'
                }`}
              />
            </div>
            {errors.amount && (
              <p
                role="alert"
                className="mt-1.5 text-xs text-rose-600 flex items-center gap-1 font-medium"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {errors.amount}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="entry-date"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Date <span className="text-rose-600">*</span>
            </label>
            <input
              id="entry-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (errors.date)
                  setErrors((prev) => ({ ...prev, date: undefined }));
              }}
              aria-invalid={Boolean(errors.date)}
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-sm font-mono tabular-nums text-slate-900 bg-white focus:outline-none focus:ring-2 transition-colors ${
                errors.date
                  ? 'border-rose-400 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-teal-600 focus:ring-teal-100'
              }`}
            />
            {errors.date && (
              <p
                role="alert"
                className="mt-1.5 text-xs text-rose-600 flex items-center gap-1 font-medium"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {errors.date}
              </p>
            )}
          </div>
        </div>

        {/* Category */}
        <div>
          <label
            htmlFor="entry-category"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Category <span className="text-rose-600">*</span>
          </label>
          <select
            id="entry-category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              if (errors.category)
                setErrors((prev) => ({ ...prev, category: undefined }));
            }}
            aria-invalid={Boolean(errors.category)}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 transition-colors ${
              errors.category
                ? 'border-rose-400 focus:ring-rose-200'
                : 'border-slate-200 focus:border-teal-600 focus:ring-teal-100'
            }`}
          >
            <option value="">Select a category...</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p
              role="alert"
              className="mt-1.5 text-xs text-rose-600 flex items-center gap-1 font-medium"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {errors.category}
            </p>
          )}
        </div>

        {/* Optional Note */}
        <div>
          <label
            htmlFor="entry-note"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Note <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="entry-note"
            type="text"
            maxLength={120}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              if (errors.note)
                setErrors((prev) => ({ ...prev, note: undefined }));
            }}
            placeholder={
              type === 'in'
                ? 'e.g., Monthly allowance or tuition earning'
                : 'e.g., Canteen chai, metro fare, xerox'
            }
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 transition-colors ${
              errors.note
                ? 'border-rose-400 focus:ring-rose-200'
                : 'border-slate-200 focus:border-teal-600 focus:ring-teal-100'
            }`}
          />
          {errors.note && (
            <p
              role="alert"
              className="mt-1.5 text-xs text-rose-600 flex items-center gap-1 font-medium"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {errors.note}
            </p>
          )}
        </div>

        {/* Submit CTA */}
        <button
          type="submit"
          className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
            type === 'in'
              ? 'bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-600'
              : 'bg-slate-900 hover:bg-slate-800 focus-visible:ring-slate-900'
          }`}
        >
          <Plus className="w-4 h-4" />
          {type === 'in' ? 'Add Money In' : 'Add Expense'}
        </button>
      </form>
    </section>
  );
}
