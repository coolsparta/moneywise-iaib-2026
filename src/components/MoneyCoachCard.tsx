import { Lightbulb } from 'lucide-react';
import { MoneyCoachTip } from '../utils/analytics';

interface MoneyCoachCardProps {
  tips: MoneyCoachTip[];
}

export function MoneyCoachCard({ tips }: MoneyCoachCardProps) {
  return (
    <section
      aria-label="Smart Money Coach"
      className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6"
    >
      <div className="flex items-center gap-2.5 mb-4">
        <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
          <Lightbulb className="w-4 h-4" />
        </span>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Smart Money Coach
          </h2>
          <p className="text-xs text-slate-500">
            Personalized tips based on your spending &amp; daily target
          </p>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {tips.map((tip) => (
          <div key={tip.id} className="py-3 first:pt-0 last:pb-0">
            <p className="text-xs font-semibold text-teal-700">
              {tip.tag}
            </p>
            <h3 className="text-sm font-bold text-slate-900 mt-0.5">
              {tip.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
              {tip.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
