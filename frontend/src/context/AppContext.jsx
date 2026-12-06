import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getLastSyncTime, getPendingPriceUpdates } from '../services/api';
import { priceService } from '../services/priceService';
import { productService } from '../services/productService';
import { historyService } from '../services/historyService';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [recentScans, setRecentScans] = useState([]);
  const [stockHistory, setStockHistory] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [isCached, setIsCached] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(getLastSyncTime());
  const [pendingCount, setPendingCount] = useState(getPendingPriceUpdates().length);
  const [syncMessage, setSyncMessage] = useState(null);

  const refreshCatalog = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const [prodRes, scanRes, stockRes] = await Promise.all([
        productService.getProducts(),
        historyService.getScanHistory(),
        historyService.getStockHistory(),
      ]);
      setProducts(prodRes.products.filter((p) => p.is_active !== false));
      setIsCached(Boolean(prodRes.isCached));
      setIsDemo(Boolean(prodRes.isDemo));
      setLastSyncedAt(prodRes.syncedAt || getLastSyncTime());
      setRecentScans(scanRes.scans || []);
      setStockHistory(stockRes.history || []);
      setPendingCount(getPendingPriceUpdates().length);
    } catch {
      // Errors are surfaced on individual views when needed
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const syncPendingChanges = useCallback(async () => {
    const result = await priceService.syncPendingUpdates();
    setPendingCount(result.remaining);
    if (result.synced > 0) {
      setSyncMessage(`Synced ${result.synced} pending price update(s).`);
      await refreshCatalog();
      setTimeout(() => setSyncMessage(null), 4000);
    }
  }, [refreshCatalog]);

  const isOnline = useNetworkStatus(syncPendingChanges);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  const outOfStockProducts = useMemo(
    () => products.filter((p) => Number(p.stock_quantity ?? 0) <= 0),
    [products]
  );

  const lowStockProducts = useMemo(
    () =>
      products.filter((p) => {
        const qty = Number(p.stock_quantity ?? 0);
        const threshold = Number(p.low_stock_threshold ?? 5);
        return qty > 0 && qty <= threshold;
      }),
    [products]
  );

  const value = {
    products,
    recentScans,
    stockHistory,
    outOfStockProducts,
    lowStockProducts,
    loadingProducts,
    isOnline,
    isCached,
    isDemo,
    lastSyncedAt,
    pendingCount,
    syncMessage,
    refreshCatalog,
    syncPendingChanges,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside an AppProvider.');
  }
  return ctx;
}
