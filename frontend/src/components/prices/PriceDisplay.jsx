import React, { useState } from 'react';
import { Clock, Eye, EyeOff, IndianRupee, ShieldCheck } from 'lucide-react';
import { formatPrice, formatPriceCompact, formatTimestamp } from '../../utils/formatPrice';

export default function PriceDisplay({
  product,
  isCached = false,
  syncedAt = null,
}) {
  const [showPurchasePrice, setShowPurchasePrice] = useState(false);

  if (!product) return null;

  const sellingPrice = Number(product.selling_price);
  const mrp = Number(product.mrp);
  const purchasePrice = Number(product.purchase_price || 0);
  const savings = mrp > sellingPrice ? mrp - sellingPrice : 0;

  return (
    <section
      aria-label="Saved Selling Price"
      className="rounded-3xl border border-brand-200 bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white shadow-price"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-brand-50">
          <ShieldCheck className="h-3.5 w-3.5" />
          {product.is_loose
            ? `Saved Loose Rate (per ${product.base_unit || 'kg'})`
            : 'Saved Shop Price'}
        </span>

        {savings > 0 && (
          <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-slate-900">
            Save {formatPriceCompact(savings)} off MRP
          </span>
        )}
      </div>

      {/* Prominent Selling Price for Quick Price Mode */}
      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-5xl font-extrabold tracking-tight sm:text-6xl">
          {formatPriceCompact(sellingPrice)}
        </span>
        <span className="text-sm font-medium text-brand-100">
          / {product.package_size}
        </span>
      </div>

      {/* Secondary pricing details */}
      <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-white/10 p-3 text-sm backdrop-blur-sm">
        <div>
          <p className="text-xs font-medium text-brand-100">MRP</p>
          <p className="mt-0.5 font-bold text-white">{formatPrice(mrp)}</p>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-brand-100">Purchase Price</p>
            <button
              type="button"
              onClick={() => setShowPurchasePrice((prev) => !prev)}
              aria-label={showPurchasePrice ? 'Hide purchase price' : 'Show purchase price'}
              className="rounded p-0.5 text-brand-100 hover:bg-white/10 hover:text-white"
            >
              {showPurchasePrice ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
          <p className="mt-0.5 flex items-center gap-1 font-bold text-white">
            {showPurchasePrice ? (
              formatPrice(purchasePrice)
            ) : (
              <span className="inline-flex items-center gap-1 text-brand-100">
                <IndianRupee className="h-3.5 w-3.5" /> ••••
              </span>
            )}
          </p>
        </div>
      </div>

      {isCached && (
        <div className="mt-3 flex items-center gap-1.5 rounded-xl bg-amber-500/20 px-3 py-2 text-xs font-medium text-amber-100">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>
            Cached price shown • Last synced: {formatTimestamp(syncedAt)}
          </span>
        </div>
      )}
    </section>
  );
}
