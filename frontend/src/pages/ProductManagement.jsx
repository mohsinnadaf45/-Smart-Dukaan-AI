import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import Header from '../components/common/Header';
import BottomNavigation from '../components/common/BottomNavigation';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import ProductSearch from '../components/products/ProductSearch';
import ProductList from '../components/products/ProductList';
import { useProducts } from '../hooks/useProducts';

export default function ProductManagement() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialStock = searchParams.get('stock') || 'all';
  const [query, setQuery] = useState(initialQuery);
  const [stockFilter, setStockFilter] = useState(initialStock);
  const { products, loading, error, fetchProducts } = useProducts({
    autoFetch: false,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(query);
    }, 200);
    return () => clearTimeout(timer);
  }, [query, fetchProducts]);

  const handleSearchChange = (value) => {
    setQuery(value);
    const next = {};
    if (value.trim()) next.q = value;
    if (stockFilter !== 'all') next.stock = stockFilter;
    setSearchParams(next, { replace: true });
  };

  const handleStockFilterChange = (nextFilter) => {
    setStockFilter(nextFilter);
    const next = {};
    if (query.trim()) next.q = query;
    if (nextFilter !== 'all') next.stock = nextFilter;
    setSearchParams(next, { replace: true });
  };

  const visibleProducts = useMemo(() => {
    if (stockFilter === 'out') {
      return products.filter((p) => Number(p.stock_quantity ?? 0) <= 0);
    }
    if (stockFilter === 'low') {
      return products.filter((p) => {
        const qty = Number(p.stock_quantity ?? 0);
        return qty > 0 && qty <= Number(p.low_stock_threshold ?? 5);
      });
    }
    if (stockFilter === 'alerts') {
      return products.filter(
        (p) => Number(p.stock_quantity ?? 0) <= Number(p.low_stock_threshold ?? 5)
      );
    }
    return products;
  }, [products, stockFilter]);

  return (
    <div className="min-h-screen bg-slate-50 pb-safe">
      <Header title="Products" />

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1">
            <ProductSearch
              value={query}
              onChange={handleSearchChange}
              onClear={() => handleSearchChange('')}
            />
          </div>
          <Link to="/products/add" className="btn-primary shrink-0 px-3.5">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Product</span>
          </Link>
        </div>

        {error && (
          <ErrorMessage
            title="Could not load products"
            message={error}
            onRetry={() => fetchProducts(query)}
          />
        )}

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'alerts', label: 'Ended & Low Stock' },
            { id: 'out', label: 'Stock Ended' },
            { id: 'low', label: 'Low Stock' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleStockFilterChange(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                stockFilter === tab.id
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner label="Searching shop catalog..." />
        ) : (
          <ProductList
            products={visibleProducts}
            emptyTitle={
              query ? `No matches for "${query}"` : 'No registered products'
            }
            emptySubtitle="Different packet sizes and variants are stored separately. Add a product to get started."
            emptyAction={
              <Link to="/products/add" className="btn-primary inline-flex">
                <Plus className="h-4 w-4" />
                <span>Add New Product</span>
              </Link>
            }
          />
        )}
      </main>

      <BottomNavigation />
    </div>
  );
}
