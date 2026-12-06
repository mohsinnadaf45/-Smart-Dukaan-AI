import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  Clock,
  Package,
  PackageX,
  PlusCircle,
  Scale,
  ScanBarcode,
  Search,
  Sparkles,
} from 'lucide-react';
import Header from '../components/common/Header';
import BottomNavigation from '../components/common/BottomNavigation';
import ProductList from '../components/products/ProductList';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAppContext } from '../context/AppContext';
import { formatTimestamp } from '../utils/formatPrice';

export default function Dashboard() {
  const navigate = useNavigate();
  const {
    products,
    recentScans,
    stockHistory,
    outOfStockProducts,
    lowStockProducts,
    loadingProducts,
    isCached,
    isDemo,
    lastSyncedAt,
    syncMessage,
  } = useAppContext();

  const [quickQuery, setQuickQuery] = useState('');

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = quickQuery.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-safe">
      <Header title="Smart Dukaan AI" />

      <main className="mx-auto max-w-3xl space-y-5 px-4 py-5">
        {syncMessage && (
          <div className="rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800">
            {syncMessage}
          </div>
        )}

        {(isCached || isDemo) && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
            <Clock className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              {isDemo
                ? 'Showing local demo catalog (backend not connected). '
                : 'Showing cached shop prices. '}
              Last synced: <strong>{formatTimestamp(lastSyncedAt)}</strong>
            </span>
          </div>
        )}

        {/* Primary Hero Scan Action */}
        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-emerald-900 p-5 text-white shadow-price">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-brand-50">
                <Sparkles className="h-3.5 w-3.5" />
                Quick Price Check
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight">
                Scan Product, Know Price
              </h2>
              <p className="mt-1 text-sm text-brand-100">
                Scan a barcode or snap a product photo to see your saved shop selling price instantly.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Link
              to="/scanner?mode=barcode"
              className="flex items-center justify-center gap-2.5 rounded-2xl bg-white px-5 py-3.5 text-sm font-extrabold text-brand-800 shadow-sm transition hover:bg-brand-50 active:scale-[0.99]"
            >
              <ScanBarcode className="h-5 w-5 text-brand-600" />
              <span>Scan Barcode</span>
            </Link>

            <Link
              to="/scanner?mode=image"
              className="flex items-center justify-center gap-2.5 rounded-2xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20 active:scale-[0.99]"
            >
              <Camera className="h-5 w-5" />
              <span>Photo Recognition</span>
            </Link>
          </div>
        </section>

        {/* Quick Search */}
        <form onSubmit={handleQuickSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Quick search product or barcode..."
              aria-label="Quick search product"
              className="input-field pl-10"
            />
          </div>
          <button type="submit" className="btn-secondary px-4">
            Find
          </button>
        </form>

        {/* Quick Stats & Shortcuts */}
        <section className="grid grid-cols-3 gap-2.5">
          <Link
            to="/loose"
            className="card flex flex-col justify-between gap-2 border-brand-200 bg-brand-50/50 transition hover:border-brand-400"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900">
                Loose Items
              </p>
              <p className="text-[11px] font-semibold text-brand-800">
                Rice, Dal (250g, ½kg...)
              </p>
            </div>
          </Link>

          <Link
            to="/products"
            className="card flex flex-col justify-between gap-2 transition hover:border-brand-300"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-extrabold leading-tight text-slate-900">
                {products.length}
              </p>
              <p className="text-[11px] font-semibold text-slate-500">
                All Products
              </p>
            </div>
          </Link>

          <Link
            to="/products/add"
            className="card flex flex-col justify-between gap-2 transition hover:border-brand-300"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <PlusCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900">
                Add Item
              </p>
              <p className="text-[11px] font-semibold text-slate-500">
                Packet or loose
              </p>
            </div>
          </Link>
        </section>

        {/* Stock Ended & Low Stock Alerts */}
        {(outOfStockProducts.length > 0 || lowStockProducts.length > 0) && (
          <section className="card space-y-3 border-rose-200 bg-rose-50/50">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {outOfStockProducts.length > 0 ? (
                  <PackageX className="h-5 w-5 text-rose-600" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                )}
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Stock Alerts
                  </h3>
                  <p className="text-xs text-slate-600">
                    {outOfStockProducts.length} stock ended • {lowStockProducts.length} low stock
                  </p>
                </div>
              </div>
              <Link
                to="/products?stock=alerts"
                className="text-xs font-bold text-rose-700 hover:underline"
              >
                View All
              </Link>
            </div>

            <div className="space-y-1.5">
              {[...outOfStockProducts, ...lowStockProducts].slice(0, 4).map((item) => {
                const qty = Number(item.stock_quantity ?? 0);
                const unit = item.is_loose ? item.base_unit || 'kg' : 'pcs';
                return (
                  <Link
                    key={item.id}
                    to={`/products/${item.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-xs shadow-sm transition hover:bg-slate-50"
                  >
                    <span className="truncate font-bold text-slate-900">
                      {item.name} ({item.package_size})
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-bold ${
                        qty <= 0
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {qty <= 0 ? 'Stock Ended' : `${qty} ${unit} left`}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Recent Stock Updates */}
        {stockHistory.length > 0 && (
          <section className="space-y-2.5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Recent Stock Updates
            </h3>
            <div className="card divide-y divide-slate-100 p-0">
              {stockHistory.slice(0, 4).map((entry) => {
                const unit = entry.base_unit === 'kg' ? 'kg' : 'pcs';
                return (
                  <Link
                    key={entry.id}
                    to={`/products/${entry.product_id}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-sm transition hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">
                        {entry.product_name || 'Product'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {entry.reason || 'Updated'} • {formatTimestamp(entry.changed_at)}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        entry.new_stock === 0
                          ? 'bg-rose-50 text-rose-700'
                          : entry.new_stock > entry.old_stock
                          ? 'bg-brand-50 text-brand-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {entry.old_stock} <ArrowRight className="h-3 w-3" /> {entry.new_stock} {unit}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Recent Scans (if any) */}
        {recentScans.length > 0 && (
          <section className="space-y-2.5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Recent Scans
            </h3>
            <div className="card divide-y divide-slate-100 p-0">
              {recentScans.slice(0, 4).map((scan) => (
                <div
                  key={scan.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">
                      {scan.product_name || 'Unregistered item'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {scan.scan_method === 'image' ? 'AI Photo' : 'Barcode'} •{' '}
                      {formatTimestamp(scan.scanned_at)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      scan.scan_status === 'success'
                        ? 'bg-brand-50 text-brand-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {scan.scan_status === 'success' ? 'Matched' : 'Not found'}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Featured / Quick Access Products */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Shop Price Catalog
            </h3>
            <Link
              to="/products"
              className="text-xs font-bold text-brand-700 hover:underline"
            >
              View All
            </Link>
          </div>

          {loadingProducts ? (
            <LoadingSpinner label="Loading shop catalog..." />
          ) : (
            <ProductList products={products.slice(0, 5)} />
          )}
        </section>
      </main>

      <BottomNavigation />
    </div>
  );
}
