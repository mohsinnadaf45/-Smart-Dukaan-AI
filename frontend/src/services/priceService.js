import {
  apiClient,
  ensureLocalFallbackStore,
  extractErrorMessage,
  getLastSyncTime,
  getPendingPriceUpdates,
  isBackendUnavailableError,
  queuePendingPriceUpdate,
  readStorage,
  removePendingPriceUpdate,
  setLastSyncTime,
  writeStorage,
} from './api';
import { ENABLE_DEMO_FALLBACK, STORAGE_KEYS } from '../utils/constants';
import { validateSellingPriceUpdate } from '../utils/validateProduct';

export const priceService = {
  async getPrice(productId) {
    try {
      const response = await apiClient.get(`/prices/${productId}`);
      return {
        ...(response.data || {}),
        isCached: false,
        syncedAt: new Date().toISOString(),
      };
    } catch (error) {
      if (!isBackendUnavailableError(error)) {
        throw new Error(extractErrorMessage(error, 'Failed to fetch current price.'));
      }
      const products = ensureLocalFallbackStore();
      const found = products.find((p) => p.id === productId);
      if (!found) {
        throw new Error('Price information unavailable offline.');
      }
      return {
        product_id: found.id,
        selling_price: found.selling_price,
        mrp: found.mrp,
        purchase_price: found.purchase_price,
        isCached: true,
        syncedAt: getLastSyncTime(),
      };
    }
  },

  async updateSellingPrice(productId, newSellingPrice, mrp) {
    const validationError = validateSellingPriceUpdate(newSellingPrice, mrp);
    if (validationError) {
      throw new Error(validationError);
    }

    const numericPrice = Number(Number(newSellingPrice).toFixed(2));

    try {
      const response = await apiClient.put(`/prices/${productId}`, {
        selling_price: numericPrice,
      });
      const updated = response.data;
      setLastSyncTime();

      // Update local cache optimistically
      const products = readStorage(STORAGE_KEYS.PRODUCTS_CACHE, []);
      writeStorage(
        STORAGE_KEYS.PRODUCTS_CACHE,
        products.map((p) =>
          p.id === productId
            ? { ...p, selling_price: numericPrice, updated_at: new Date().toISOString() }
            : p
        )
      );
      removePendingPriceUpdate(productId);
      return { ...updated, queuedForSync: false };
    } catch (error) {
      if (!isBackendUnavailableError(error)) {
        throw new Error(extractErrorMessage(error, 'Failed to update selling price.'));
      }

      if (!ENABLE_DEMO_FALLBACK && !navigator.onLine) {
        // Queue approved price change offline per Section 15.2
        queuePendingPriceUpdate({ productId, selling_price: numericPrice, mrp });
      }

      const localProducts = ensureLocalFallbackStore();
      const target = localProducts.find((p) => p.id === productId);
      if (!target) {
        throw new Error('Product not found in local records.');
      }

      if (numericPrice > Number(target.mrp)) {
        throw new Error(`Selling price cannot exceed MRP (₹${Number(target.mrp).toFixed(2)}).`);
      }

      const now = new Date().toISOString();
      const oldPrice = target.selling_price;

      const updatedProducts = localProducts.map((p) =>
        p.id === productId
          ? { ...p, selling_price: numericPrice, updated_at: now }
          : p
      );
      writeStorage(STORAGE_KEYS.PRODUCTS_CACHE, updatedProducts);

      // Record price history locally
      const historyMap = readStorage(STORAGE_KEYS.PRICE_HISTORY_CACHE, {});
      const list = historyMap[productId] || [];
      historyMap[productId] = [
        {
          id: `ph-${Date.now()}`,
          product_id: productId,
          old_price: oldPrice,
          new_price: numericPrice,
          changed_at: now,
        },
        ...list,
      ];
      writeStorage(STORAGE_KEYS.PRICE_HISTORY_CACHE, historyMap);

      queuePendingPriceUpdate({ productId, selling_price: numericPrice, mrp: target.mrp });

      return {
        success: true,
        product_id: productId,
        old_price: oldPrice,
        selling_price: numericPrice,
        changed_at: now,
        queuedForSync: true,
      };
    }
  },

  async getPriceHistory(productId) {
    try {
      const response = await apiClient.get(`/prices/${productId}/history`);
      const history = Array.isArray(response.data)
        ? response.data
        : response.data?.history || [];
      return { history, isCached: false, syncedAt: getLastSyncTime() };
    } catch (error) {
      if (!isBackendUnavailableError(error)) {
        throw new Error(extractErrorMessage(error, 'Unable to load price history.'));
      }
      ensureLocalFallbackStore();
      const historyMap = readStorage(STORAGE_KEYS.PRICE_HISTORY_CACHE, {});
      return {
        history: historyMap[productId] || [],
        isCached: true,
        syncedAt: getLastSyncTime(),
      };
    }
  },

  async syncPendingUpdates() {
    const pending = getPendingPriceUpdates();
    if (pending.length === 0) return { synced: 0, remaining: 0 };

    let syncedCount = 0;
    for (const item of pending) {
      try {
        await apiClient.put(`/prices/${item.productId}`, {
          selling_price: item.selling_price,
        });
        removePendingPriceUpdate(item.productId);
        syncedCount += 1;
      } catch (err) {
        if (isBackendUnavailableError(err)) {
          break;
        }
      }
    }
    if (syncedCount > 0) {
      setLastSyncTime();
    }
    return {
      synced: syncedCount,
      remaining: getPendingPriceUpdates().length,
    };
  },
};
