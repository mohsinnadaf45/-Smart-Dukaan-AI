import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Receipt, Scale, Trash2 } from 'lucide-react';
import Header from '../components/common/Header';
import BottomNavigation from '../components/common/BottomNavigation';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ProductSearch from '../components/products/ProductSearch';
import StockBadge from '../components/products/StockBadge';
import LooseWeightCalculator from '../components/prices/LooseWeightCalculator';
import { useAppContext } from '../context/AppContext';
import { formatPrice, formatPriceCompact, formatWeight } from '../utils/formatPrice';

const CATEGORIES = [
  { id: 'all', label: 'All Loose' },
  { id: 'rice', label: 'Rice' },
  { id: 'dal', label: 'Dal & Pulses' },
  { id: 'legume', label: 'Legumes & Grains' },
];

export default function LooseItems() {
  const { products, loadingProducts } = useAppContext();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [tally, setTally] = useState([]);

  const looseProducts = useMemo(() => {
    const onlyLoose = products.filter((p) => p.is_loose);
    const needle = query.trim().toLowerCase();

    return onlyLoose.filter((p) => {
      const hay = `${p.name} ${p.brand} ${p.variant || ''}`.toLowerCase();
      if (category === 'rice' && !hay.includes('rice')) return false;
      if (category === 'dal' && !(hay.includes('dal') || hay.includes('pulse'))) return false;
      if (
        category === 'legume' &&
        !(hay.includes('chana') || hay.includes('legume') || hay.includes('bean') || hay.includes('rajma'))
      ) {
        return false;
      }
      if (needle && !hay.includes(needle)) return false;
      return true;
    });
  }, [products, query, category]);

  const activeProduct = useMemo(() => {
    if (looseProducts.length === 0) return null;
    return looseProducts.find((p) => p.id === selectedId) || looseProducts[0];
  }, [looseProducts, selectedId]);

  const tallyTotal = useMemo(
    () => tally.reduce((sum, item) => sum + item.totalPrice, 0),
    [tally]
  );

  const handleAddToTally = (entry) => {
    setTally((prev) => [entry, ...prev]);
  };

  const handleRemoveFromTally = (id) => {
    setTally((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-safe">
      <Header title="Loose Items Counter" />

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1">
            <ProductSearch
              value={query}
              onChange={setQuery}
              onClear={() => setQuery('')}
              placeholder="Search rice, toor dal, moong, chana..."
            />
          </div>
          <Link to="/products/add?loose=true" className="btn-primary shrink-0 px-3.5">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Loose</span>
          </Link>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                category === cat.id
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {loadingProducts ? (
          <LoadingSpinner label="Loading loose rice, dal & grains..." />
        ) : looseProducts.length === 0 ? (
          <div className="card py-10 text-center">
            <Scale className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-base font-bold text-slate-800">
              No loose items found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Add rice, pulses, or legumes with &ldquo;Loose / Weight (kg)&rdquo; so anyone at the counter can calculate prices for 250 g, ½ kg, 1 kg, or any custom weight.
            </p>
            <Link to="/products/add?loose=true" className="btn-primary mt-4 inline-flex">
              <Plus className="h-4 w-4" />
              <span>Add Loose Product</span>
            </Link>
          </div>
        ) : (
          <>
            {/* Selectable Loose Product Chips / Cards */}
            <section className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                1. Tap Product Variety ({looseProducts.length})
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {looseProducts.map((item) => {
                  const isActive = activeProduct?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                        isActive
                          ? 'border-brand-600 bg-brand-50/70 ring-2 ring-brand-500/20'
                          : 'border-slate-200 bg-white hover:border-brand-300'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-slate-900">
                          {item.name}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-xs text-slate-500">
                            {item.variant || item.brand}
                          </span>
                          <StockBadge product={item} compact />
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-base font-extrabold text-brand-700">
                          {formatPriceCompact(item.selling_price)}
                        </p>
                        <p className="text-[10px] font-semibold uppercase text-slate-400">
                          per {item.base_unit || 'kg'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Active Calculator */}
            {activeProduct && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    2. Choose Weight or ₹ Amount
                  </p>
                  <Link
                    to={`/products/${activeProduct.id}`}
                    className="text-xs font-bold text-brand-700 hover:underline"
                  >
                    Edit Rate
                  </Link>
                </div>
                <LooseWeightCalculator
                  product={activeProduct}
                  onAddToTally={handleAddToTally}
                />
              </div>
            )}
          </>
        )}

        {/* Customer Multi-Item Counter Tally */}
        {tally.length > 0 && (
          <section className="card space-y-3 border-amber-200 bg-amber-50/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-amber-700" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Customer Tally ({tally.length} items)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTally([])}
                className="text-xs font-bold text-rose-600 hover:underline"
              >
                Clear All
              </button>
            </div>

            <ul className="divide-y divide-amber-200/60">
              {tally.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-2 py-2 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">
                      {entry.name}
                    </p>
                    <p className="text-xs text-slate-600">
                      {formatWeight(entry.grams)} @ {formatPrice(entry.ratePerKg)}/kg
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900">
                      {formatPrice(entry.totalPrice)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFromTally(entry.id)}
                      aria-label={`Remove ${entry.name}`}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between rounded-xl bg-slate-900 px-4 py-3 text-white">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-300">
                Total to Collect
              </span>
              <span className="text-2xl font-extrabold text-brand-400">
                {formatPrice(tallyTotal)}
              </span>
            </div>
          </section>
        )}
      </main>

      <BottomNavigation />
    </div>
  );
}
