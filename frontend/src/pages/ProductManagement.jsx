import React, { useEffect, useState } from 'react';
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
  const [query, setQuery] = useState(initialQuery);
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
    if (value.trim()) {
      setSearchParams({ q: value }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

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

        {loading ? (
          <LoadingSpinner label="Searching shop catalog..." />
        ) : (
          <ProductList
            products={products}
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
