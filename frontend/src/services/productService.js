import {
  apiClient,
  ensureLocalFallbackStore,
  extractErrorMessage,
  getLastSyncTime,
  isBackendUnavailableError,
  readStorage,
  setLastSyncTime,
  writeStorage,
} from './api';
import { ENABLE_DEMO_FALLBACK, STORAGE_KEYS } from '../utils/constants';

function normalizeProductList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

export const productService = {
  async getProducts(params = {}) {
    try {
      const response = await apiClient.get('/products', { params });
      const products = normalizeProductList(response.data);
      const syncedAt = setLastSyncTime();
      writeStorage(STORAGE_KEYS.PRODUCTS_CACHE, products);
      writeStorage(STORAGE_KEYS.USING_DEMO_DATA, false);
      return { products, isCached: false, isDemo: false, syncedAt };
    } catch (error) {
      if (!isBackendUnavailableError(error)) {
        throw new Error(extractErrorMessage(error, 'Failed to load products.'));
      }
      const cached = readStorage(STORAGE_KEYS.PRODUCTS_CACHE, null);
      if (cached) {
        return {
          products: cached,
          isCached: true,
          isDemo: Boolean(readStorage(STORAGE_KEYS.USING_DEMO_DATA, false)),
          syncedAt: getLastSyncTime(),
        };
      }
      if (ENABLE_DEMO_FALLBACK) {
        const demoProducts = ensureLocalFallbackStore();
        return {
          products: demoProducts,
          isCached: true,
          isDemo: true,
          syncedAt: getLastSyncTime(),
        };
      }
      throw new Error('Unable to connect to the shop database. Please check your connection.');
    }
  },

  async searchProducts(query) {
    const trimmed = (query || '').trim();
    if (!trimmed) {
      return this.getProducts();
    }

    try {
      const response = await apiClient.get('/products/search', {
        params: { q: trimmed },
      });
      const products = normalizeProductList(response.data);
      return { products, isCached: false, syncedAt: getLastSyncTime() };
    } catch (error) {
      if (!isBackendUnavailableError(error)) {
        throw new Error(extractErrorMessage(error, 'Product search failed.'));
      }
      const localProducts = ensureLocalFallbackStore();
      const needle = trimmed.toLowerCase();
      const matched = localProducts.filter(
        (p) =>
          p.is_active !== false &&
          (p.name?.toLowerCase().includes(needle) ||
            p.brand?.toLowerCase().includes(needle) ||
            p.barcode?.toLowerCase().includes(needle) ||
            p.variant?.toLowerCase().includes(needle) ||
            p.package_size?.toLowerCase().includes(needle))
      );
      return {
        products: matched,
        isCached: true,
        isDemo: Boolean(readStorage(STORAGE_KEYS.USING_DEMO_DATA, false)),
        syncedAt: getLastSyncTime(),
      };
    }
  },

  async getProductById(id) {
    try {
      const response = await apiClient.get(`/products/${id}`);
      const product = response.data?.product || response.data;
      const syncedAt = getLastSyncTime();
      return { product, isCached: false, syncedAt };
    } catch (error) {
      if (!isBackendUnavailableError(error)) {
        throw new Error(extractErrorMessage(error, 'Product not found.'));
      }
      const localProducts = ensureLocalFallbackStore();
      const found = localProducts.find((p) => p.id === id);
      if (found) {
        return {
          product: found,
          isCached: true,
          isDemo: Boolean(readStorage(STORAGE_KEYS.USING_DEMO_DATA, false)),
          syncedAt: getLastSyncTime(),
        };
      }
      throw new Error('Product could not be loaded while offline.');
    }
  },

  async createProduct(payload) {
    try {
      const response = await apiClient.post('/products', payload);
      const created = response.data?.product || response.data;
      const existing = readStorage(STORAGE_KEYS.PRODUCTS_CACHE, []);
      writeStorage(STORAGE_KEYS.PRODUCTS_CACHE, [created, ...existing]);
      setLastSyncTime();
      return { product: created, isCached: false };
    } catch (error) {
      if (!isBackendUnavailableError(error) || !ENABLE_DEMO_FALLBACK) {
        throw new Error(extractErrorMessage(error, 'Unable to register product.'));
      }

      const localProducts = ensureLocalFallbackStore();
      if (payload.barcode) {
        const duplicate = localProducts.find(
          (p) => p.is_active !== false && p.barcode === payload.barcode.trim()
        );
        if (duplicate) {
          throw new Error(
            `Barcode ${payload.barcode} is already registered to "${duplicate.name} (${duplicate.package_size})".`
          );
        }
      }

      const now = new Date().toISOString();
      const newProduct = {
        ...payload,
        id: `local-${Date.now()}`,
        purchase_price: Number(payload.purchase_price || 0),
        mrp: Number(payload.mrp),
        selling_price: Number(payload.selling_price),
        stock_quantity: Number(payload.stock_quantity || 0),
        low_stock_threshold: Number(payload.low_stock_threshold ?? 5),
        image_url: payload.image_url || '/images/placeholder-product.svg',
        is_active: true,
        created_at: now,
        updated_at: now,
      };
      writeStorage(STORAGE_KEYS.PRODUCTS_CACHE, [newProduct, ...localProducts]);
      return { product: newProduct, isCached: true };
    }
  },

  async updateProduct(id, payload) {
    try {
      const response = await apiClient.put(`/products/${id}`, payload);
      const updated = response.data?.product || response.data;
      const existing = readStorage(STORAGE_KEYS.PRODUCTS_CACHE, []);
      writeStorage(
        STORAGE_KEYS.PRODUCTS_CACHE,
        existing.map((p) => (p.id === id ? updated : p))
      );
      setLastSyncTime();
      return { product: updated, isCached: false };
    } catch (error) {
      if (!isBackendUnavailableError(error) || !ENABLE_DEMO_FALLBACK) {
        throw new Error(extractErrorMessage(error, 'Failed to update product.'));
      }
      const localProducts = ensureLocalFallbackStore();
      const existingProduct = localProducts.find((p) => p.id === id);
      if (!existingProduct) {
        throw new Error('Product not found in local catalog.');
      }

      if (payload.barcode) {
        const duplicate = localProducts.find(
          (p) =>
            p.id !== id &&
            p.is_active !== false &&
            p.barcode === payload.barcode.trim()
        );
        if (duplicate) {
          throw new Error(`Duplicate barcode: already assigned to ${duplicate.name}.`);
        }
      }

      const nextSellingPrice =
        payload.selling_price !== undefined
          ? Number(payload.selling_price)
          : existingProduct.selling_price;

      const updated = {
        ...existingProduct,
        ...payload,
        purchase_price:
          payload.purchase_price !== undefined
            ? Number(payload.purchase_price)
            : existingProduct.purchase_price,
        mrp: payload.mrp !== undefined ? Number(payload.mrp) : existingProduct.mrp,
        selling_price: nextSellingPrice,
        stock_quantity:
          payload.stock_quantity !== undefined
            ? Number(payload.stock_quantity)
            : existingProduct.stock_quantity,
        low_stock_threshold:
          payload.low_stock_threshold !== undefined
            ? Number(payload.low_stock_threshold)
            : existingProduct.low_stock_threshold ?? 5,
        updated_at: new Date().toISOString(),
      };

      // Record stock history if stock changed via edit form
      if (updated.stock_quantity !== existingProduct.stock_quantity) {
        const stockHistory = readStorage(STORAGE_KEYS.STOCK_HISTORY_CACHE, []);
        const reason =
          updated.stock_quantity === 0
            ? 'Stock ended'
            : updated.stock_quantity > existingProduct.stock_quantity
            ? 'Restocked'
            : 'Stock reduced';
        writeStorage(STORAGE_KEYS.STOCK_HISTORY_CACHE, [
          {
            id: `sh-${Date.now()}`,
            product_id: id,
            product_name: updated.name,
            base_unit: updated.base_unit || 'piece',
            old_stock: existingProduct.stock_quantity,
            new_stock: updated.stock_quantity,
            reason,
            changed_at: updated.updated_at,
          },
          ...stockHistory,
        ]);
      }

      // Preserve price history if selling price changed via edit form
      if (nextSellingPrice !== existingProduct.selling_price) {
        const historyMap = readStorage(STORAGE_KEYS.PRICE_HISTORY_CACHE, {});
        const productHistory = historyMap[id] || [];
        historyMap[id] = [
          {
            id: `ph-${Date.now()}`,
            product_id: id,
            old_price: existingProduct.selling_price,
            new_price: nextSellingPrice,
            changed_at: updated.updated_at,
          },
          ...productHistory,
        ];
        writeStorage(STORAGE_KEYS.PRICE_HISTORY_CACHE, historyMap);
      }

      writeStorage(
        STORAGE_KEYS.PRODUCTS_CACHE,
        localProducts.map((p) => (p.id === id ? updated : p))
      );
      return { product: updated, isCached: true };
    }
  },

  async deactivateProduct(id) {
    try {
      await apiClient.delete(`/products/${id}`);
      const existing = readStorage(STORAGE_KEYS.PRODUCTS_CACHE, []);
      writeStorage(
        STORAGE_KEYS.PRODUCTS_CACHE,
        existing.map((p) => (p.id === id ? { ...p, is_active: false } : p))
      );
      return { success: true };
    } catch (error) {
      if (!isBackendUnavailableError(error) || !ENABLE_DEMO_FALLBACK) {
        throw new Error(extractErrorMessage(error, 'Failed to deactivate product.'));
      }
      const localProducts = ensureLocalFallbackStore();
      writeStorage(
        STORAGE_KEYS.PRODUCTS_CACHE,
        localProducts.map((p) => (p.id === id ? { ...p, is_active: false } : p))
      );
      return { success: true, isCached: true };
    }
  },

  async updateStock(id, stockQuantity, lowStockThreshold, reason) {
    const cleanQty = Math.max(0, Math.round(Number(stockQuantity)));
    try {
      const response = await apiClient.put(`/products/${id}/stock`, {
        stock_quantity: cleanQty,
        ...(lowStockThreshold !== undefined
          ? { low_stock_threshold: Number(lowStockThreshold) }
          : {}),
        ...(reason ? { reason } : {}),
      });
      const data = response.data;
      const existing = readStorage(STORAGE_KEYS.PRODUCTS_CACHE, []);
      writeStorage(
        STORAGE_KEYS.PRODUCTS_CACHE,
        existing.map((p) =>
          p.id === id
            ? {
                ...p,
                stock_quantity: cleanQty,
                low_stock_threshold:
                  lowStockThreshold !== undefined
                    ? Number(lowStockThreshold)
                    : p.low_stock_threshold,
                updated_at: data.changed_at || new Date().toISOString(),
              }
            : p
        )
      );
      return { ...data, isCached: false };
    } catch (error) {
      if (!isBackendUnavailableError(error) || !ENABLE_DEMO_FALLBACK) {
        throw new Error(extractErrorMessage(error, 'Failed to update stock.'));
      }
      const localProducts = ensureLocalFallbackStore();
      const target = localProducts.find((p) => p.id === id);
      if (!target) {
        throw new Error('Product not found in local catalog.');
      }

      const oldStock = Number(target.stock_quantity ?? 0);
      const now = new Date().toISOString();
      const resolvedReason =
        (reason || '').trim() ||
        (cleanQty === 0
          ? 'Stock ended'
          : cleanQty > oldStock
          ? 'Restocked'
          : 'Stock reduced');

      writeStorage(
        STORAGE_KEYS.PRODUCTS_CACHE,
        localProducts.map((p) =>
          p.id === id
            ? {
                ...p,
                stock_quantity: cleanQty,
                low_stock_threshold:
                  lowStockThreshold !== undefined
                    ? Number(lowStockThreshold)
                    : p.low_stock_threshold ?? 5,
                updated_at: now,
              }
            : p
        )
      );

      const stockHistory = readStorage(STORAGE_KEYS.STOCK_HISTORY_CACHE, []);
      writeStorage(STORAGE_KEYS.STOCK_HISTORY_CACHE, [
        {
          id: `sh-${Date.now()}`,
          product_id: id,
          product_name: target.name,
          base_unit: target.base_unit || 'piece',
          old_stock: oldStock,
          new_stock: cleanQty,
          reason: resolvedReason,
          changed_at: now,
        },
        ...stockHistory,
      ]);

      return {
        success: true,
        product_id: id,
        old_stock: oldStock,
        stock_quantity: cleanQty,
        reason: resolvedReason,
        changed_at: now,
        isCached: true,
      };
    }
  },

  async getProductStockHistory(id) {
    try {
      const response = await apiClient.get(`/products/${id}/stock-history`);
      return {
        history: response.data?.history || [],
        isCached: false,
      };
    } catch (error) {
      if (!isBackendUnavailableError(error)) {
        throw new Error(extractErrorMessage(error, 'Failed to load stock history.'));
      }
      ensureLocalFallbackStore();
      const all = readStorage(STORAGE_KEYS.STOCK_HISTORY_CACHE, []);
      return {
        history: all.filter((entry) => entry.product_id === id),
        isCached: true,
      };
    }
  },
};
