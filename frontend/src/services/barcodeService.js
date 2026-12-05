import {
  apiClient,
  ensureLocalFallbackStore,
  extractErrorMessage,
  getLastSyncTime,
  isBackendUnavailableError,
  readStorage,
} from './api';
import { historyService } from './historyService';
import { ENABLE_DEMO_FALLBACK, SCAN_METHODS, SCAN_STATUS, STORAGE_KEYS } from '../utils/constants';

export const barcodeService = {
  async identifyBarcode(barcodeValue) {
    const cleanBarcode = (barcodeValue || '').trim();
    if (!cleanBarcode) {
      throw new Error('Invalid or empty barcode.');
    }

    try {
      const response = await apiClient.post('/scanner/barcode', {
        barcode: cleanBarcode,
      });

      const data = response.data || {};
      if (data.success && data.product) {
        return {
          success: true,
          product: data.product,
          barcode: cleanBarcode,
          isCached: false,
          syncedAt: new Date().toISOString(),
        };
      }

      return {
        success: false,
        notFound: true,
        barcode: cleanBarcode,
        message: data.message || 'Product not registered for this barcode.',
      };
    } catch (error) {
      if (error?.response?.status === 404 && error?.response?.data?.detail) {
        return {
          success: false,
          notFound: true,
          barcode: cleanBarcode,
          message: 'Product not found in shop database.',
        };
      }

      if (!isBackendUnavailableError(error)) {
        throw new Error(extractErrorMessage(error, 'Barcode lookup failed.'));
      }

      const cachedProducts = readStorage(STORAGE_KEYS.PRODUCTS_CACHE, null);
      const products = cachedProducts || (ENABLE_DEMO_FALLBACK ? ensureLocalFallbackStore() : null);

      if (!products) {
        throw new Error('Shop database is unreachable and no offline cache is available.');
      }

      const match = products.find(
        (p) => p.is_active !== false && p.barcode === cleanBarcode
      );

      historyService.recordLocalScan({
        product_id: match?.id || null,
        product_name: match?.name || cleanBarcode,
        scan_method: SCAN_METHODS.BARCODE,
        scan_status: match ? SCAN_STATUS.SUCCESS : SCAN_STATUS.FAILURE,
      });

      if (match) {
        return {
          success: true,
          product: match,
          barcode: cleanBarcode,
          isCached: true,
          isDemo: Boolean(readStorage(STORAGE_KEYS.USING_DEMO_DATA, false)),
          syncedAt: getLastSyncTime(),
        };
      }

      return {
        success: false,
        notFound: true,
        barcode: cleanBarcode,
        isCached: true,
        syncedAt: getLastSyncTime(),
        message: 'Barcode not found in saved shop records.',
      };
    }
  },
};
