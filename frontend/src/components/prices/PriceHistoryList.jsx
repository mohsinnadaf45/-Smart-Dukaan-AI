import React from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, History } from 'lucide-react';
import { formatPrice, formatTimestamp } from '../../utils/formatPrice';

export default function PriceHistoryList({ history = [] }) {
  if (!history || history.length === 0) {
    return (
      <div className="card py-8 text-center">
        <History className="mx-auto h-8 w-8 text-slate-300" />
        <p className="mt-2 text-sm font-semibold text-slate-700">
          No price changes recorded yet
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Every selling price update will be logged here with its timestamp.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-2.5">
      {history.map((entry) => {
        const oldPrice = Number(entry.old_price);
        const newPrice = Number(entry.new_price);
        const diff = newPrice - oldPrice;
        const increased = diff > 0;

        return (
          <li
            key={entry.id}
            className="card flex items-center justify-between gap-3 py-3"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <span className="text-slate-500 line-through">
                  {formatPrice(oldPrice)}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                <span className="text-brand-700">{formatPrice(newPrice)}</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {formatTimestamp(entry.changed_at)}
              </p>
            </div>

            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                increased
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-brand-50 text-brand-700'
              }`}
            >
              {increased ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" />
              )}
              {increased ? '+' : ''}
              {formatPrice(diff)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
