import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Barcode, Edit3, History, Trash2 } from 'lucide-react';
import Header from '../components/common/Header';
import BottomNavigation from '../components/common/BottomNavigation';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import PriceDisplay from '../components/prices/PriceDisplay';
import PriceEditor from '../components/prices/PriceEditor';
import LooseWeightCalculator from '../components/prices/LooseWeightCalculator';
import StockBadge from '../components/products/StockBadge';
import StockEditor from '../components/products/StockEditor';
import { productService } from '../services/productService';
import { priceService } from '../services/priceService';
import { useAppContext } from '../context/AppContext';
import { formatTimestamp } from '../utils/formatPrice';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshCatalog } = useAppContext();

  const [product, setProduct] = useState(null);
  const [stockHistory, setStockHistory] = useState([]);
  const [meta, setMeta] = useState({ isCached: false, syncedAt: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [savingPrice, setSavingPrice] = useState(false);
  const [savingStock, setSavingStock] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, stockHistRes] = await Promise.all([
        productService.getProductById(id),
        productService.getProductStockHistory(id),
      ]);
      setProduct(res.product);
      setStockHistory(stockHistRes.history || []);
      setMeta({ isCached: Boolean(res.isCached), syncedAt: res.syncedAt });
    } catch (err) {
      setError(err.message || 'Unable to load product details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleSavePrice = async (newSellingPrice) => {
    setSavingPrice(true);
    try {
      const res = await priceService.updateSellingPrice(
        product.id,
        newSellingPrice,
        product.mrp
      );
      setProduct((prev) => ({
        ...prev,
        selling_price: newSellingPrice,
        updated_at: new Date().toISOString(),
      }));
      await refreshCatalog();
      return res;
    } finally {
      setSavingPrice(false);
    }
  };

  const handleSaveStock = async (newStockQty, reason) => {
    setSavingStock(true);
    try {
      const res = await productService.updateStock(
        product.id,
        newStockQty,
        product.low_stock_threshold,
        reason
      );
      setProduct((prev) => ({
        ...prev,
        stock_quantity: newStockQty,
        updated_at: res.changed_at || new Date().toISOString(),
      }));
      const histRes = await productService.getProductStockHistory(product.id);
      setStockHistory(histRes.history || []);
      await refreshCatalog();
      return res;
    } finally {
      setSavingStock(false);
    }
  };

  const handleDeactivate = async () => {
    if (!window.confirm(`Deactivate "${product.name} (${product.package_size})"?`)) {
      return;
    }
    setDeactivating(true);
    try {
      await productService.deactivateProduct(product.id);
      await refreshCatalog();
      navigate('/products', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to deactivate product.');
      setDeactivating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-safe">
      <Header title="Product Price & Details" showBack />

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-4">
        {loading && <LoadingSpinner label="Fetching saved selling price..." fullScreen />}

        {!loading && error && (
          <ErrorMessage
            title="Could not load product"
            message={error}
            onRetry={loadProduct}
          />
        )}

        {!loading && !error && product && (
          <>
            {/* Product Identity Summary */}
            <section className="card flex items-center gap-4">
              <img
                src={product.image_url || '/images/placeholder-product.svg'}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src = '/images/placeholder-product.svg';
                }}
                className="h-20 w-20 shrink-0 rounded-2xl border border-slate-100 bg-slate-50 object-cover"
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wide text-brand-700">
                    {product.brand}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                    {product.package_size}
                  </span>
                  {product.variant && (
                    <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      {product.variant}
                    </span>
                  )}
                </div>

                <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                  {product.name}
                </h2>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  {product.barcode && (
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Barcode className="h-3.5 w-3.5" />
                      {product.barcode}
                    </span>
                  )}
                  <StockBadge product={product} />
                </div>
              </div>
            </section>

            {/* Quick Price Display */}
            <PriceDisplay
              product={product}
              isCached={meta.isCached}
              syncedAt={meta.syncedAt}
            />

            {/* Loose / Weight Calculator for rice, pulses, grains */}
            {product.is_loose && <LooseWeightCalculator product={product} />}

            {/* Quick Selling Price Editor */}
            <PriceEditor
              product={product}
              onSavePrice={handleSavePrice}
              saving={savingPrice}
            />

            {/* Stock Availability & Update History */}
            <StockEditor
              product={product}
              stockHistory={stockHistory}
              onSaveStock={handleSaveStock}
              saving={savingStock}
            />

            {/* Secondary Actions */}
            <section className="grid grid-cols-2 gap-2.5">
              <Link
                to={`/products/${product.id}/history`}
                className="btn-secondary"
              >
                <History className="h-4 w-4" />
                <span>Price History</span>
              </Link>

              <Link
                to={`/products/${product.id}/edit`}
                className="btn-secondary"
              >
                <Edit3 className="h-4 w-4" />
                <span>Edit Details</span>
              </Link>
            </section>

            <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
              <span>Last updated: {formatTimestamp(product.updated_at)}</span>
              <button
                type="button"
                onClick={handleDeactivate}
                disabled={deactivating}
                className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:text-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{deactivating ? 'Deactivating...' : 'Deactivate Product'}</span>
              </button>
            </div>
          </>
        )}
      </main>

      <BottomNavigation />
    </div>
  );
}
