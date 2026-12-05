import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../components/common/Header';
import BottomNavigation from '../components/common/BottomNavigation';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import PriceHistoryList from '../components/prices/PriceHistoryList';
import { productService } from '../services/productService';
import { priceService } from '../services/priceService';
import { formatPrice } from '../utils/formatPrice';

export default function PriceHistory() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prodRes, histRes] = await Promise.all([
        productService.getProductById(id),
        priceService.getPriceHistory(id),
      ]);
      setProduct(prodRes.product);
      setHistory(histRes.history || []);
    } catch (err) {
      setError(err.message || 'Unable to load price history.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="min-h-screen bg-slate-50 pb-safe">
      <Header title="Price History" showBack />

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-4">
        {loading && <LoadingSpinner label="Loading price history..." fullScreen />}

        {!loading && error && (
          <ErrorMessage
            title="Could not load price history"
            message={error}
            onRetry={loadData}
          />
        )}

        {!loading && !error && product && (
          <>
            <section className="card flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-brand-700">
                  {product.brand} • {product.package_size}
                </p>
                <h2 className="truncate text-lg font-extrabold text-slate-900">
                  {product.name}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  MRP: {formatPrice(product.mrp)}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[11px] font-semibold uppercase text-slate-400">
                  Current Sell
                </p>
                <p className="text-2xl font-extrabold text-brand-700">
                  {formatPrice(product.selling_price)}
                </p>
              </div>
            </section>

            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                  Recorded Updates ({history.length})
                </h3>
                <Link
                  to={`/products/${product.id}`}
                  className="text-xs font-bold text-brand-700 hover:underline"
                >
                  Update Price
                </Link>
              </div>

              <PriceHistoryList history={history} />
            </section>
          </>
        )}
      </main>

      <BottomNavigation />
    </div>
  );
}
