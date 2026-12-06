import React from 'react';
import { Link } from 'react-router-dom';
import { Barcode, ChevronRight } from 'lucide-react';
import { formatPrice, formatPriceCompact } from '../../utils/formatPrice';
import StockBadge from './StockBadge';

export default function ProductCard({ product, onSelect }) {
  if (!product) return null;

  const content = (
    <div className="card flex items-center gap-3.5 transition hover:border-brand-300 hover:shadow-md">
      <img
        src={product.image_url || '/images/placeholder-product.svg'}
        alt={product.name}
        onError={(e) => {
          e.currentTarget.src = '/images/placeholder-product.svg';
        }}
        className="h-16 w-16 shrink-0 rounded-xl border border-slate-100 bg-slate-50 object-cover"
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold uppercase tracking-wide text-brand-700">
            {product.brand}
          </span>
          {product.is_loose && (
            <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-bold text-emerald-700">
              Loose / {product.base_unit || 'kg'}
            </span>
          )}
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
            {product.package_size}
          </span>
          {product.variant && (
            <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
              {product.variant}
            </span>
          )}
        </div>

        <h3 className="mt-1 truncate text-sm font-bold text-slate-900">
          {product.name}
        </h3>

        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>MRP {formatPrice(product.mrp)}</span>
          <StockBadge product={product} compact />
          {product.barcode && (
            <span className="inline-flex items-center gap-1 truncate font-mono text-[11px]">
              <Barcode className="h-3 w-3" />
              {product.barcode}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 text-right">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {product.is_loose ? `Per ${product.base_unit || 'kg'}` : 'Sell'}
          </p>
          <p className="text-lg font-extrabold text-brand-700">
            {formatPriceCompact(product.selling_price)}
          </p>
        </div>
        <ChevronRight className="h-4 w-4 text-slate-400" />
      </div>
    </div>
  );

  if (typeof onSelect === 'function') {
    return (
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="block w-full text-left"
      >
        {content}
      </button>
    );
  }

  return (
    <Link to={`/products/${product.id}`} className="block">
      {content}
    </Link>
  );
}
