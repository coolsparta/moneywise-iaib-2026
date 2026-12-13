import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  PieChart as PieChartIcon,
  TrendingUp,
} from 'lucide-react';
import { SmartAlertsData } from '../utils/analytics';

interface SmartAlertsBannerProps {
  alerts: SmartAlertsData;
}

export function SmartAlertsBanner({ alerts }: SmartAlertsBannerProps) {
  const paceTone =
    alerts.dailyPace.status === 'reached'
      ? {
          bg: 'bg-emerald-50/80 border-emerald-200/80',
          iconWrap: 'bg-emerald-100 text-emerald-700',
          label: 'text-emerald-800',
          Icon: CheckCircle2,
        }
      : alerts.dailyPace.status === 'overdue'
      ? {
          bg: 'bg-amber-50/80 border-amber-200/80',
          iconWrap: 'bg-amber-100 text-amber-800',
          label: 'text-amber-900',
          Icon: AlertCircle,
        }
      : {
          bg: 'bg-teal-50/70 border-teal-200/80',
          iconWrap: 'bg-teal-100 text-teal-800',
          label: 'text-teal-900',
          Icon: TrendingUp,
        };

  const PaceIcon = paceTone.Icon;

  return (
    <section aria-label="Smart Alerts" className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">
          Smart Alerts
        </h2>
        <span className="text-xs text-slate-500">
          Updates live with every entry
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Alert 1: Daily Savings Pace */}
        <div
          className={`rounded-2xl border p-4 flex items-start gap-3 ${paceTone.bg}`}
        >
          <span
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${paceTone.iconWrap}`}
          >
            <PaceIcon className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className={`text-xs font-semibold ${paceTone.label}`}>
              Daily Savings Pace
            </p>
            <p className="text-sm font-semibold text-slate-900 mt-0.5 leading-snug">
              {alerts.dailyPace.message}
            </p>
            <p className="text-xs text-slate-600 mt-1 tabular-nums">
              {alerts.dailyPace.detail}
            </p>
          </div>
        </div>

        {/* Alert 2: Top Category Share */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 flex items-start gap-3">
          <span className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
            <PieChartIcon className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-600">
              Top Spending Category
            </p>
            <p className="text-sm font-semibold text-slate-900 mt-0.5 leading-snug">
              {alerts.topCategory.message}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {alerts.topCategory.hasExpenses
                ? 'Highest share of your total Money Out'
                : 'Add an expense to see category insights'}
            </p>
          </div>
        </div>

        {/* Alert 3: Weekly Spend & Inactivity */}
        <div
          className={`rounded-2xl border p-4 flex items-start gap-3 ${
            alerts.weeklyActivity.isInactive
              ? 'bg-amber-50/80 border-amber-200/80'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <span
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
              alerts.weeklyActivity.isInactive
                ? 'bg-amber-100 text-amber-800'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            <CalendarClock className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p
              className={`text-xs font-semibold ${
                alerts.weeklyActivity.isInactive
                  ? 'text-amber-900'
                  : 'text-slate-600'
              }`}
            >
              This Week &amp; Activity
            </p>
            <p className="text-sm font-semibold text-slate-900 mt-0.5 leading-snug tabular-nums">
              {alerts.weeklyActivity.weeklyMessage}
            </p>
            <p
              className={`text-xs mt-1 leading-snug ${
                alerts.weeklyActivity.isInactive
                  ? 'text-amber-800 font-medium'
                  : 'text-slate-500'
              }`}
            >
              {alerts.weeklyActivity.inactivityMessage ??
                'Tracking streak is active — keep logging daily.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
