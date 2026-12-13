import { Database, Trash2, Wallet } from 'lucide-react';

interface HeaderProps {
  onLoadSampleData: () => void;
  onRequestClearAll: () => void;
  hasTransactions: boolean;
}

export function Header({
  onLoadSampleData,
  onRequestClearAll,
  hasTransactions,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
        {/* Brand Zone */}
        <a
          href="#top"
          className="flex items-center gap-2.5 text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-lg"
        >
          <span className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
            <Wallet className="w-4 h-4" strokeWidth={2.25} />
          </span>
          <span className="font-bold text-lg tracking-tight font-display">
            MoneyWise
          </span>
        </a>

        {/* Data Actions Zone */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onLoadSampleData}
            aria-label="Load Sample Data"
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <Database className="w-3.5 h-3.5 text-teal-700 shrink-0" />
            <span className="sm:hidden">Sample</span>
            <span className="hidden sm:inline">Load Sample Data</span>
          </button>

          <button
            type="button"
            onClick={onRequestClearAll}
            disabled={!hasTransactions}
            aria-label="Clear All Data"
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-rose-700 bg-rose-50 hover:bg-rose-100/80 disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Clear</span>
            <span className="hidden sm:inline">Clear All Data</span>
          </button>
        </div>
      </div>
    </header>
  );
}
