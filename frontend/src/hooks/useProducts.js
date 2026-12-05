import { useCallback, useEffect, useState } from 'react';
import { productService } from '../services/productService';

export function useProducts({ autoFetch = true, includeInactive = false } = {}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(autoFetch);
  const [error, setError] = useState(null);
  const [meta, setMeta] = useState({
    isCached: false,
    isDemo: false,
    syncedAt: null,
  });

  const fetchProducts = useCallback(
    async (query = '') => {
      setLoading(true);
      setError(null);
      try {
        const result = query.trim()
          ? await productService.searchProducts(query)
          : await productService.getProducts();

        const filtered = includeInactive
          ? result.products
          : result.products.filter((p) => p.is_active !== false);

        setProducts(filtered);
        setMeta({
          isCached: Boolean(result.isCached),
          isDemo: Boolean(result.isDemo),
          syncedAt: result.syncedAt || null,
        });
      } catch (err) {
        setError(err.message || 'Unable to load products.');
      } finally {
        setLoading(false);
      }
    },
    [includeInactive]
  );

  useEffect(() => {
    if (autoFetch) {
      fetchProducts();
    }
  }, [autoFetch, fetchProducts]);

  return {
    products,
    loading,
    error,
    meta,
    fetchProducts,
    setProducts,
  };
}
