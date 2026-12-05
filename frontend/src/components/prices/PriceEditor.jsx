import React, { useEffect, useState } from 'react';
import { Check, IndianRupee, Info } from 'lucide-react';
import { formatPrice } from '../../utils/formatPrice';
import { validateSellingPriceUpdate } from '../../utils/validateProduct';

export default function PriceEditor({
  product,
  onSavePrice,
  saving = false,
}) {
  const [priceInput, setPriceInput] = useState(
    product?.selling_price !== undefined ? String(product.selling_price) : ''
  );
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    setPriceInput(
      product?.selling_price !== undefined ? String(product.selling_price) : ''
    );
    setError(null);
  }, [product?.id, product?.selling_price]);

  if (!product) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg(null);

    const validationError = validateSellingPriceUpdate(priceInput, product.mrp);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (Number(priceInput) === Number(product.selling_price)) {
      setError('New selling price is the same as the current selling price.');
      return;
    }

    setError(null);
    try {
      const result = await onSavePrice(Number(priceInput));
      setSuccessMsg(
        result?.queuedForSync
          ? 'Selling price updated locally and queued for sync.'
          : 'Selling price updated and saved to price history.'
      );
    } catch (err) {
      setError(err.message || 'Failed to update selling price.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Update Selling Price
          </h3>
          <p className="text-xs text-slate-500">
            MRP limit: <span className="font-semibold text-slate-700">{formatPrice(product.mrp)}</span>
          </p>
        </div>
      </div>

      <div>
        <label
          htmlFor="selling-price-editor"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          New Selling Price (INR)
        </label>
        <div className="relative">
          <IndianRupee className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="selling-price-editor"
            type="number"
            step="0.01"
            min="0.01"
            max={product.mrp}
            value={priceInput}
            onChange={(e) => {
              setPriceInput(e.target.value);
              setError(null);
              setSuccessMsg(null);
            }}
            className="input-field pl-9 text-lg font-bold"
            placeholder="0.00"
            required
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

      <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <span>
          Previous price ({formatPrice(product.selling_price)}) is automatically preserved in price history.
        </span>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="btn-primary w-full"
      >
        <Check className="h-4 w-4" />
        <span>{saving ? 'Saving Price...' : 'Confirm New Selling Price'}</span>
      </button>
    </form>
  );
}
