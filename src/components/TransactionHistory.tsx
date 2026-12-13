import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Pencil,
  ReceiptText,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  Category,
  Transaction,
  TransactionFilters,
  TransactionType,
} from '../types/finance';
import { CATEGORY_COLORS } from '../utils/analytics';
import { formatDisplayDate, formatFullDate, formatINR, getTodayISO, offsetDaysISO } from '../utils/format';

interface TransactionHistoryProps {
  allTransactionsCount: number;
  filteredTransactions: Transaction[];
  filters: TransactionFilters;
  onChangeFilters: (next: TransactionFilters) => void;
  onResetFilters: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
}

export function TransactionHistory({
  allTransactionsCount,
  filteredTransactions,
  filters,
  onChangeFilters,
  onResetFilters,
  onEdit,
  onDelete,
}: TransactionHistoryProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.category !== 'all' ||
    filters.type !== 'all' ||
    filters.datePreset !== 'all';

  const handleSelectPreset = (preset: 'all' | 'week') => {
    if (preset === 'all') {
      onChangeFilters({
        ...filters,
        datePreset: 'all',
        startDate: '',
        endDate: '',
      });
    } else {
      const today = getTodayISO();
      onChangeFilters({
        ...filters,
        datePreset: 'week',
        startDate: offsetDaysISO(-6, today),
        endDate: today,
      });
    }
  };

  const handleStartDateChange = (value: string) => {
    const nextEnd = filters.endDate;
    onChangeFilters({
      ...filters,
      datePreset: value || nextEnd ? 'custom' : 'all',
      startDate: value,
    });
  };

  const handleEndDateChange = (value: string) => {
    const nextStart = filters.startDate;
    onChangeFilters({
      ...filters,
      datePreset: nextStart || value ? 'custom' : 'all',
      endDate: value,
    });
  };

  return (
    <section
      aria-label="Saved History"
      className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-5"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Saved History</h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Showing {filteredTransactions.length} of {allTransactionsCount}{' '}
            {allTransactionsCount === 1 ? 'entry' : 'entries'} · Sorted newest first
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100/80 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        )}
      </div>

      {/* Filter & Search Toolbar (F4) */}
      <div className="space-y-3 pt-1">
        {/* Row 1: Search + Category + Type */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) =>
                onChangeFilters({ ...filters, search: e.target.value })
              }
              placeholder="Search notes or categories..."
              aria-label="Search transactions by note or category"
              className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 transition-colors"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onChangeFilters({ ...filters, search: '' })}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Dropdown */}
          <div className="md:col-span-3">
            <select
              value={filters.category}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  category: e.target.value as 'all' | Category,
                })
              }
              aria-label="Filter by category"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 transition-colors"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Type Segmented Control */}
          <div
            role="group"
            aria-label="Filter by type"
            className="md:col-span-4 grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100"
          >
            {(
              [
                { value: 'all', label: 'All' },
                { value: 'in', label: 'Money In' },
                { value: 'out', label: 'Money Out' },
              ] as Array<{ value: 'all' | TransactionType; label: string }>
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  onChangeFilters({ ...filters, type: opt.value })
                }
                aria-pressed={filters.type === opt.value}
                className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  filters.type === opt.value
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Date Range Quick Toggles + Custom Start/End Date */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 pt-1">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 self-start">
            <button
              type="button"
              onClick={() => handleSelectPreset('all')}
              aria-pressed={filters.datePreset === 'all'}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                filters.datePreset === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Time
            </button>
            <button
              type="button"
              onClick={() => handleSelectPreset('week')}
              aria-pressed={filters.datePreset === 'week'}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                filters.datePreset === 'week'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              This Week (7 Days)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:flex sm:items-center gap-2.5 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              <label
                htmlFor="filter-start-date"
                className="text-xs font-medium text-slate-500 w-9 sm:w-auto shrink-0"
              >
                From
              </label>
              <input
                id="filter-start-date"
                type="date"
                value={filters.startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="flex-1 sm:flex-none min-w-0 min-h-[40px] px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-mono tabular-nums text-slate-800 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />
            </div>

            <div className="flex items-center gap-2 min-w-0">
              <label
                htmlFor="filter-end-date"
                className="text-xs font-medium text-slate-500 w-9 sm:w-auto shrink-0"
              >
                To
              </label>
              <input
                id="filter-end-date"
                type="date"
                value={filters.endDate}
                onChange={(e) => handleEndDateChange(e.target.value)}
                className="flex-1 sm:flex-none min-w-0 min-h-[40px] px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-mono tabular-nums text-slate-800 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Transaction List (F2 & F3) */}
      <div className="border-t border-slate-100 pt-2">
        {filteredTransactions.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <span className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <ReceiptText className="w-5 h-5" />
            </span>
            {allTransactionsCount === 0 ? (
              <>
                <p className="text-sm font-semibold text-slate-900">
                  No transactions saved yet
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  Use the Add an Entry form above to record your pocket money or first expense.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-slate-900">
                  No matching entries found
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  Try adjusting your search keyword, category, type, or date range filters.
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="mt-4 inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Clear All Filters
                </button>
              </>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filteredTransactions.map((tx) => {
              const isIn = tx.type === 'in';
              const dotColor = CATEGORY_COLORS[tx.category];

              return (
                <li
                  key={tx.id}
                  className="py-3.5 first:pt-2 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 -mx-2 px-2 rounded-xl transition-colors"
                >
                  {/* Left: Icon + Details */}
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isIn
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                      aria-hidden="true"
                    >
                      {isIn ? (
                        <ArrowDownLeft className="w-4 h-4" strokeWidth={2.25} />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" strokeWidth={2.25} />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                          <span
                            className="w-2 h-2 rounded-xs shrink-0"
                            style={{ backgroundColor: dotColor }}
                            aria-hidden="true"
                          />
                          {tx.category}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span
                          className="inline-flex items-center gap-1 text-xs text-slate-500 font-mono tabular-nums"
                          title={formatFullDate(tx.date)}
                        >
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {formatDisplayDate(tx.date)}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 mt-0.5 break-words">
                        {tx.note ? (
                          tx.note
                        ) : (
                          <span className="text-slate-400 italic">
                            No note added
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Right: Amount + Edit/Delete Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 pl-13 sm:pl-0 shrink-0">
                    <span
                      className={`text-base font-bold font-mono tabular-nums whitespace-nowrap ${
                        isIn ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isIn ? `+${formatINR(tx.amount)}` : `-${formatINR(tx.amount)}`}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(tx)}
                        aria-label={`Edit ${tx.category} entry of ${formatINR(tx.amount)}`}
                        className="min-w-[40px] min-h-[40px] rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(tx)}
                        aria-label={`Delete ${tx.category} entry of ${formatINR(tx.amount)}`}
                        className="min-w-[40px] min-h-[40px] rounded-xl text-slate-500 hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
