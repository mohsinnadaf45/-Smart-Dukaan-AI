import {
  apiClient,
  ensureLocalFallbackStore,
  extractErrorMessage,
  isBackendUnavailableError,
  readStorage,
  writeStorage,
} from './api';
import { STORAGE_KEYS } from '../utils/constants';

export const historyService = {
  async getScanHistory() {
    try {
      const response = await apiClient.get('/history/scans');
      const scans = Array.isArray(response.data)
        ? response.data
        : response.data?.scans || [];
      writeStorage(STORAGE_KEYS.SCAN_HISTORY_CACHE, scans);
      return { scans, isCached: false };
    } catch (error) {
      if (!isBackendUnavailableError(error)) {
        throw new Error(extractErrorMessage(error, 'Unable to fetch scan history.'));
      }
      const localScans = readStorage(STORAGE_KEYS.SCAN_HISTORY_CACHE, []);
      return { scans: localScans, isCached: true };
    }
  },

  async getStockHistory() {
    try {
      const response = await apiClient.get('/history/stock');
      const history = response.data?.history || [];
      writeStorage(STORAGE_KEYS.STOCK_HISTORY_CACHE, history);
      return { history, isCached: false };
    } catch (error) {
      if (!isBackendUnavailableError(error)) {
        throw new Error(extractErrorMessage(error, 'Unable to fetch stock history.'));
      }
      ensureLocalFallbackStore();
      const localStock = readStorage(STORAGE_KEYS.STOCK_HISTORY_CACHE, []);
      return { history: localStock, isCached: true };
    }
  },

  recordLocalScan(entry) {
    const existing = readStorage(STORAGE_KEYS.SCAN_HISTORY_CACHE, []);
    const next = [
      {
        id: `scan-${Date.now()}`,
        scanned_at: new Date().toISOString(),
        ...entry,
      },
      ...existing,
    ].slice(0, 50);
    writeStorage(STORAGE_KEYS.SCAN_HISTORY_CACHE, next);
    return next;
  },
};
