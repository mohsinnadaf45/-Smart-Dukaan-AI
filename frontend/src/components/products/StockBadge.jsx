import React from 'react';
import { AlertCircle, CheckCircle2, PackageX } from 'lucide-react';
import { getStockStatus } from '../../utils/formatPrice';

export default function StockBadge({ product, compact = false }) {
  if (!product) return null;
  const info = getStockStatus(product);

  if (info.status === 'out') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800">
        <PackageX className="h-3 w-3 shrink-0" />
        <span>{compact ? info.shortLabel : info.label}</span>
      </span>
    );
  }

  if (info.status === 'low') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
        <AlertCircle className="h-3 w-3 shrink-0" />
        <span>{compact ? info.shortLabel : info.label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
      <CheckCircle2 className="h-3 w-3 shrink-0 text-brand-600" />
      <span>{compact ? info.shortLabel : info.label}</span>
    </span>
  );
}
