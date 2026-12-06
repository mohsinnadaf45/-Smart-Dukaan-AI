import React, { useEffect, useState } from 'react';
import { ArrowRight, History, PackageCheck, PackageX } from 'lucide-react';
import { formatTimestamp, getStockStatus } from '../../utils/formatPrice';
import StockBadge from './StockBadge';

export default function StockEditor({
  product,
  stockHistory = [],
  onSaveStock,
  saving = false,
}) {
  const [qtyInput, setQtyInput] = useState(
    product?.stock_quantity !== undefined ? String(product.stock_quantity) : '0'
  );
  const [reasonInput, setReasonInput] = useState('');
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    setQtyInput(
      product?.stock_quantity !== undefined ? String(product.stock_quantity) : '0'
    );
    setReasonInput('');
    setError(null);
  }, [product?.id, product?.stock_quantity]);

  if (!product) return null;

  const info = getStockStatus(product);
  const unitLabel = product.is_loose ? product.base_unit || 'kg' : 'pcs';

  const applyStockUpdate = async (nextQty, defaultReason) => {
    setError(null);
    setSuccessMsg(null);
    const parsed = Number(nextQty);
    if (Number.isNaN(parsed) || parsed < 0 || !Number.isInteger(parsed)) {
      setError('Stock quantity must be a whole number (0 or more).');
      return;
    }

    try {
      const res = await onSaveStock(parsed, reasonInput.trim() || defaultReason);
      setReasonInput('');
      setSuccessMsg(
        parsed === 0
          ? 'Marked as Stock Ended (Out of Stock).'
          : `Stock updated to ${parsed} ${unitLabel}${
              res?.reason ? ` (${res.reason})` : ''
            }.`
      );
    } catch (err) {
      setError(err.message || 'Unable to update stock.');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    applyStockUpdate(qtyInput);
  };

  const adjustBy = (delta) => {
    const current = Number(qtyInput || 0);
    const next = Math.max(0, (Number.isNaN(current) ? 0 : current) + delta);
    setQtyInput(String(next));
    setError(null);
    setSuccessMsg(null);
  };

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Stock Availability &amp; Updates
          </h3>
          <p className="text-xs text-slate-500">
            Low stock alert below or equal to{' '}
            <strong>
              {product.low_stock_threshold ?? 5} {unitLabel}
            </strong>
          </p>
        </div>
        <StockBadge product={product} />
      </div>

      {/* Quick Stock Adjustment Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => applyStockUpdate(0, 'Stock ended')}
          disabled={saving || info.qty === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
        >
          <PackageX className="h-3.5 w-3.5" />
          <span>Mark Stock Ended (0)</span>
        </button>

        {[-1, 1, 5, 10].map((delta) => (
          <button
            key={delta}
            type="button"
            onClick={() => adjustBy(delta)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            {delta > 0 ? `+${delta}` : delta} {unitLabel}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="stock-qty-editor"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Stock Quantity ({unitLabel})
            </label>
            <input
              id="stock-qty-editor"
              type="number"
              min="0"
              step="1"
              value={qtyInput}
              onChange={(e) => {
                setQtyInput(e.target.value);
                setError(null);
                setSuccessMsg(null);
              }}
              className="input-field font-bold"
              required
            />
          </div>

          <div>
            <label
              htmlFor="stock-reason-editor"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Note / Reason (optional)
            </label>
            <input
              id="stock-reason-editor"
              type="text"
              value={reasonInput}
              onChange={(e) => setReasonInput(e.target.value)}
              placeholder="e.g., New sack arrived, Sold out"
              className="input-field"
            />
          </div>
        </div>

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            {error}
          </p>
        )}

        {successMsg && (
          <p className="rounded-xl bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700">
            {successMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="btn-secondary w-full border-brand-300 text-brand-800 hover:bg-brand-50"
        >
          <PackageCheck className="h-4 w-4" />
          <span>{saving ? 'Updating Stock...' : 'Save Stock Update'}</span>
        </button>
      </form>

      {/* Stock History Feed */}
      {stockHistory.length > 0 && (
        <div className="border-t border-slate-100 pt-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
            <History className="h-3.5 w-3.5" />
            <span>Recent Stock Changes</span>
          </p>
          <ul className="space-y-1.5">
            {stockHistory.slice(0, 5).map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                    {entry.old_stock} {unitLabel}
                    <ArrowRight className="h-3 w-3 text-slate-400" />
                    <span
                      className={
                        entry.new_stock === 0
                          ? 'text-rose-700'
                          : entry.new_stock > entry.old_stock
                          ? 'text-brand-700'
                          : 'text-amber-700'
                      }
                    >
                      {entry.new_stock} {unitLabel}
                    </span>
                  </span>
                  {entry.reason && (
                    <span className="ml-2 text-slate-500">• {entry.reason}</span>
                  )}
                </div>
                <span className="shrink-0 text-[11px] text-slate-400">
                  {formatTimestamp(entry.changed_at)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
