import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import { CategorySpendItem } from '../utils/analytics';
import { formatINR } from '../utils/format';

interface SpendingChartCardProps {
  categorySpending: CategorySpendItem[];
  totalSpent: number;
}

export function SpendingChartCard({
  categorySpending,
  totalSpent,
}: SpendingChartCardProps) {
  const hasExpenses = categorySpending.length > 0 && totalSpent > 0;

  return (
    <section
      aria-label="Spending by Category"
      className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Spending by Category
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Breakdown of Money Out in ₹ and % share
          </p>
        </div>
        {hasExpenses && (
          <span className="text-sm font-bold font-mono tabular-nums text-slate-900 shrink-0">
            {formatINR(totalSpent)}
          </span>
        )}
      </div>

      {!hasExpenses ? (
        <div className="py-10 px-4 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200">
          <span className="w-11 h-11 rounded-2xl bg-white border border-slate-200 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <PieChartIcon className="w-5 h-5" />
          </span>
          <p className="text-sm font-semibold text-slate-800">
            No expenses recorded yet
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
            Add a Money Out transaction to see where your pocket money goes each week.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
          {/* Recharts Donut Chart */}
          <div className="sm:col-span-5 h-52 w-full min-w-0 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categorySpending}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={54}
                  outerRadius={82}
                  paddingAngle={2.5}
                  strokeWidth={0}
                >
                  {categorySpending.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: unknown, name: unknown) => {
                    const num = typeof value === 'number' ? value : Number(value);
                    const pct = totalSpent > 0 ? Math.round((num / totalSpent) * 100) : 0;
                    return [`${formatINR(num)} (${pct}%)`, String(name)];
                  }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    fontSize: '12px',
                    fontFamily: 'var(--font-sans)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Total Label */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-medium text-slate-500">
                Total Out
              </span>
              <span className="text-sm font-bold font-mono tabular-nums text-slate-900">
                {formatINR(totalSpent)}
              </span>
            </div>
          </div>

          {/* Structured Category Share List */}
          <div className="sm:col-span-7 space-y-2.5">
            {categorySpending.map((item) => {
              const pct = Math.round(item.percentage);
              return (
                <div key={item.category} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span className="font-medium text-slate-800 truncate">
                        {item.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                      <span className="font-semibold text-slate-900">
                        {formatINR(item.amount)}
                      </span>
                      <span className="text-xs text-slate-500 w-9 text-right">
                        {pct}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(4, item.percentage)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
