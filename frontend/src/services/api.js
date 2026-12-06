import axios from 'axios';
import {
  API_BASE_URL,
  DEMO_SEED_PRICE_HISTORY,
  DEMO_SEED_PRODUCTS,
  DEMO_SEED_STOCK_HISTORY,
  ENABLE_DEMO_FALLBACK,
  STORAGE_KEYS,
} from '../utils/constants';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function isBackendUnavailableError(error) {
  if (!error) return false;
  if (!error.response) return true; // Network error / timeout / connection refused
  return error.response.status >= 500 || error.response.status === 404;
}

export function extractErrorMessage(error, fallbackMessage = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.detail) {
    return typeof error.response.data.detail === 'string'
      ? error.response.data.detail
      : fallbackMessage;
  }
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return fallbackMessage;
}

export function readStorage(key, defaultValue = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in restricted storage modes
  }
}

export function getLastSyncTime() {
  return readStorage(STORAGE_KEYS.LAST_SYNC_AT, null);
}

export function setLastSyncTime(isoTimestamp = new Date().toISOString()) {
  writeStorage(STORAGE_KEYS.LAST_SYNC_AT, isoTimestamp);
  return isoTimestamp;
}

/**
 * Initialize local cache with demo products only if no cache exists yet and demo fallback is enabled.
 */
export function ensureLocalFallbackStore() {
  let products = readStorage(STORAGE_KEYS.PRODUCTS_CACHE, null);
  if (!products && ENABLE_DEMO_FALLBACK) {
    products = DEMO_SEED_PRODUCTS;
    writeStorage(STORAGE_KEYS.PRODUCTS_CACHE, products);
    writeStorage(STORAGE_KEYS.PRICE_HISTORY_CACHE, DEMO_SEED_PRICE_HISTORY);
    writeStorage(STORAGE_KEYS.STOCK_HISTORY_CACHE, DEMO_SEED_STOCK_HISTORY);
    writeStorage(STORAGE_KEYS.USING_DEMO_DATA, true);
    if (!getLastSyncTime()) {
      setLastSyncTime();
    }
  }
  return products || [];
}

export function isUsingDemoData() {
  return Boolean(readStorage(STORAGE_KEYS.USING_DEMO_DATA, false));
}

export function getPendingPriceUpdates() {
  return readStorage(STORAGE_KEYS.PENDING_PRICE_UPDATES, []);
}

export function queuePendingPriceUpdate(update) {
  const existing = getPendingPriceUpdates().filter(
    (item) => item.productId !== update.productId
  );
  const next = [...existing, { ...update, queuedAt: new Date().toISOString() }];
  writeStorage(STORAGE_KEYS.PENDING_PRICE_UPDATES, next);
  return next;
}

export function removePendingPriceUpdate(productId) {
  const next = getPendingPriceUpdates().filter(
    (item) => item.productId !== productId
  );
  writeStorage(STORAGE_KEYS.PENDING_PRICE_UPDATES, next);
  return next;
}
