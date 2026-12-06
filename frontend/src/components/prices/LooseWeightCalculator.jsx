import React, { useMemo, useState } from 'react';
import { IndianRupee, Plus, Scale } from 'lucide-react';
import { LOOSE_WEIGHT_PRESETS } from '../../utils/constants';
import {
  calculatePriceForWeight,
  calculateWeightForBudget,
  formatPrice,
  formatPriceCompact,
  formatWeight,
} from '../../utils/formatPrice';

export default function LooseWeightCalculator({ product, onAddToTally }) {
  const [calcMode, setCalcMode] = useState('weight'); // 'weight' | 'budget'
  const [selectedGrams, setSelectedGrams] = useState(500);
  const [customValue, setCustomValue] = useState('500');
  const [customUnit, setCustomUnit] = useState('g'); // 'g' | 'kg'
  const [budgetRupees, setBudgetRupees] = useState('50');

  const ratePerKg = Number(product?.selling_price || 0);

  const effectiveGrams = useMemo(() => {
    if (calcMode === 'budget') {
      return calculateWeightForBudget(ratePerKg, budgetRupees);
    }
    const raw = Number(customValue);
    if (!Number.isNaN(raw) && raw > 0) {
      return customUnit === 'kg' ? Math.round(raw * 1000) : Math.round(raw);
    }
    return selectedGrams;
  }, [calcMode, ratePerKg, budgetRupees, customValue, customUnit, selectedGrams]);

  const totalPrice = useMemo(() => {
    if (calcMode === 'budget') {
      const b = Number(budgetRupees);
      return Number.isNaN(b) || b <= 0 ? 0 : Number(b.toFixed(2));
    }
    return calculatePriceForWeight(ratePerKg, effectiveGrams);
  }, [calcMode, budgetRupees, ratePerKg, effectiveGrams]);

  if (!product) return null;

  const handlePresetClick = (grams) => {
    setCalcMode('weight');
    setSelectedGrams(grams);
    if (grams >= 1000 && grams % 1000 === 0) {
      setCustomUnit('kg');
      setCustomValue(String(grams / 1000));
    } else {
      setCustomUnit('g');
      setCustomValue(String(grams));
    }
  };

  const handleUnitSwitch = (nextUnit) => {
    if (nextUnit === customUnit) return;
    const current = Number(customValue);
    if (!Number.isNaN(current) && current > 0) {
      if (nextUnit === 'kg') {
        setCustomValue(String(Number((current / 1000).toFixed(3))));
      } else {
        setCustomValue(String(Math.round(current * 1000)));
      }
    }
    setCustomUnit(nextUnit);
  };

  const handleAdd = () => {
    if (typeof onAddToTally !== 'function' || effectiveGrams <= 0 || totalPrice <= 0) {
      return;
    }
    onAddToTally({
      id: `${product.id}-${Date.now()}`,
      productId: product.id,
      name: product.name,
      variant: product.variant,
      ratePerKg,
      grams: effectiveGrams,
      totalPrice,
    });
  };

  return (
    <section className="card space-y-4 border-brand-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Loose Weight Calculator
            </h3>
            <p className="text-xs text-slate-500">
              Saved rate: <strong className="text-brand-700">{formatPrice(ratePerKg)} / kg</strong>
            </p>
          </div>
        </div>

        {/* Mode Toggle: By Weight vs By ₹ Amount */}
        <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setCalcMode('weight')}
            className={`rounded-lg px-2.5 py-1.5 transition ${
              calcMode === 'weight'
                ? 'bg-white text-brand-700 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            By Weight
          </button>
          <button
            type="button"
            onClick={() => setCalcMode('budget')}
            className={`rounded-lg px-2.5 py-1.5 transition ${
              calcMode === 'budget'
                ? 'bg-white text-brand-700 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            By ₹ Amount
          </button>
        </div>
      </div>

      {calcMode === 'weight' ? (
        <>
          {/* 1-Tap Weight Presets */}
          <div className="grid grid-cols-3 gap-2">
            {LOOSE_WEIGHT_PRESETS.map((preset) => {
              const isSelected = effectiveGrams === preset.grams;
              return (
                <button
                  key={preset.grams}
                  type="button"
                  onClick={() => handlePresetClick(preset.grams)}
                  className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition ${
                    isSelected
                      ? 'border-brand-600 bg-brand-50 text-brand-800 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300'
                  }`}
                >
                  <span className="text-sm font-extrabold">{preset.label}</span>
                  {preset.sublabel ? (
                    <span className="text-[11px] font-semibold text-brand-700">
                      {preset.sublabel}
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-slate-500">
                      {formatPriceCompact(calculatePriceForWeight(ratePerKg, preset.grams))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Custom Weight Input */}
          <div>
            <label
              htmlFor="custom-weight-input"
              className="mb-1 block text-xs font-semibold text-slate-600"
            >
              Custom Weight (e.g., 750 g or 1.5 kg)
            </label>
            <div className="flex gap-2">
              <input
                id="custom-weight-input"
                type="number"
                step="any"
                min="0"
                value={customValue}
                onChange={(e) => setCustomValue(e.target.value)}
                className="input-field flex-1 font-bold"
                placeholder="Enter weight"
              />
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                {['g', 'kg'].map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => handleUnitSwitch(unit)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      customUnit === unit
                        ? 'bg-brand-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div>
          <label
            htmlFor="budget-rupees-input"
            className="mb-1 block text-xs font-semibold text-slate-600"
          >
            Customer Budget in Rupees (e.g., &ldquo;Give ₹50 worth&rdquo;)
          </label>
          <div className="relative">
            <IndianRupee className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="budget-rupees-input"
              type="number"
              step="1"
              min="1"
              value={budgetRupees}
              onChange={(e) => setBudgetRupees(e.target.value)}
              className="input-field pl-9 text-lg font-bold"
              placeholder="50"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {['20', '50', '100', '200'].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setBudgetRupees(amt)}
                className={`rounded-lg border px-3 py-1 text-xs font-bold ${
                  budgetRupees === amt
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                ₹{amt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Result Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-4 text-white">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-300">
              {calcMode === 'budget' ? 'Weigh on Scale' : 'Charge Customer'}
            </p>
            <p className="mt-0.5 text-3xl font-extrabold tracking-tight text-brand-400">
              {calcMode === 'budget'
                ? formatWeight(effectiveGrams)
                : formatPriceCompact(totalPrice)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-300">
              {calcMode === 'budget' ? 'For Amount' : 'Weight'}
            </p>
            <p className="mt-0.5 text-lg font-bold text-white">
              {calcMode === 'budget'
                ? formatPriceCompact(totalPrice)
                : formatWeight(effectiveGrams)}
            </p>
          </div>
        </div>

        <p className="mt-2 border-t border-white/10 pt-2 text-xs text-slate-300">
          {product.name}
          {product.variant ? ` (${product.variant})` : ''} • {formatWeight(effectiveGrams)} @{' '}
          {formatPrice(ratePerKg)}/kg = <strong>{formatPrice(totalPrice)}</strong>
        </p>
      </div>

      {typeof onAddToTally === 'function' && (
        <button
          type="button"
          onClick={handleAdd}
          disabled={effectiveGrams <= 0 || totalPrice <= 0}
          className="btn-primary w-full"
        >
          <Plus className="h-4 w-4" />
          <span>
            Add {formatWeight(effectiveGrams)} ({formatPriceCompact(totalPrice)}) to Bill Tally
          </span>
        </button>
      )}
    </section>
  );
}
