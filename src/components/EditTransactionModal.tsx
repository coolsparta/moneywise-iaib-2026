import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  Category,
  Transaction,
  TransactionType,
  TransactionValidationErrors,
} from '../types/finance';
import { validateTransactionInput } from '../utils/format';

interface EditTransactionModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onSave: (updated: Transaction) => void;
}

export function EditTransactionModal({
  transaction,
  onClose,
  onSave,
}: EditTransactionModalProps) {
  const [date, setDate] = useState('');
  const [type, setType] = useState<TransactionType>('out');
  const [category, setCategory] = useState<string>('Food & Snacks');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<TransactionValidationErrors>({});

  useEffect(() => {
    if (transaction) {
      setDate(transaction.date);
      setType(transaction.type);
      setCategory(transaction.category);
      setAmount(String(transaction.amount));
      setNote(transaction.note);
      setErrors({});
    }
  }, [transaction]);

  useEffect(() => {
    if (!transaction) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [transaction, onClose]);

  if (!transaction) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateTransactionInput({
      date,
      type,
      category,
      amount,
      note,
    });
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    onSave({
      ...transaction,
      date: date.trim(),
      type,
      category: category as Category,
      amount: Math.round(Number(amount) * 100) / 100,
      note: note.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="w-10 h-1.5 rounded-full bg-slate-200 mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 id="edit-modal-title" className="text-lg font-bold text-slate-900">
            Edit Entry
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Money In / Out Toggle */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => setType('out')}
              aria-pressed={type === 'out'}
              className={`min-h-[42px] px-3 py-2 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                type === 'out'
                  ? 'bg-white text-rose-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              Money Out
            </button>
            <button
              type="button"
              onClick={() => setType('in')}
              aria-pressed={type === 'in'}
              className={`min-h-[42px] px-3 py-2 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                type === 'in'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              Money In
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="edit-amount"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Amount (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                  ₹
                </span>
                <input
                  id="edit-amount"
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
                  className={`w-full min-h-[44px] pl-8 pr-3.5 py-2.5 rounded-xl border text-sm font-mono tabular-nums text-slate-900 bg-white focus:outline-none focus:ring-2 ${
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
                htmlFor="edit-date"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Date
              </label>
              <input
                id="edit-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date)
                    setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-sm font-mono tabular-nums text-slate-900 bg-white focus:outline-none focus:ring-2 ${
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

          <div>
            <label
              htmlFor="edit-category"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Category
            </label>
            <select
              id="edit-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (errors.category)
                  setErrors((prev) => ({ ...prev, category: undefined }));
              }}
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 ${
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

          <div>
            <label
              htmlFor="edit-note"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Note <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="edit-note"
              type="text"
              maxLength={120}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                if (errors.note)
                  setErrors((prev) => ({ ...prev, note: undefined }));
              }}
              placeholder="Short description..."
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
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

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200/80 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
