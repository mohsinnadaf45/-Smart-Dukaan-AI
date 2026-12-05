import {
  apiClient,
  ensureLocalFallbackStore,
  extractErrorMessage,
  getLastSyncTime,
  isBackendUnavailableError,
  readStorage,
} from './api';
import { historyService } from './historyService';
import {
  CONFIDENCE_THRESHOLDS,
  ENABLE_DEMO_FALLBACK,
  SCAN_METHODS,
  SCAN_STATUS,
  STORAGE_KEYS,
} from '../utils/constants';
import { validateImageFile } from '../utils/validateProduct';

export const imageService = {
  async identifyProductImage(file) {
    const validationError = validateImageFile(file);
    if (validationError) {
      throw new Error(validationError);
    }

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await apiClient.post('/scanner/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const data = response.data || {};
      const recognition = data.recognition || null;
      const confidence = Number(recognition?.confidence ?? data.confidence ?? 0);
      const candidates = Array.isArray(data.candidates)
        ? data.candidates
        : data.product
        ? [data.product]
        : [];

      return {
        success: Boolean(data.success),
        recognition,
        confidence,
        candidates,
        matchedProduct:
          confidence >= CONFIDENCE_THRESHOLDS.HIGH && candidates.length === 1
            ? candidates[0]
            : null,
        needsConfirmation:
          candidates.length > 1 ||
          (confidence >= CONFIDENCE_THRESHOLDS.MEDIUM && candidates.length >= 1),
        lowConfidence: confidence < CONFIDENCE_THRESHOLDS.MEDIUM || candidates.length === 0,
        isCached: false,
        syncedAt: new Date().toISOString(),
      };
    } catch (error) {
      if (!isBackendUnavailableError(error)) {
        throw new Error(extractErrorMessage(error, 'Image identification failed.'));
      }

      if (!ENABLE_DEMO_FALLBACK) {
        throw new Error('AI image recognition requires an active backend connection.');
      }

      // Offline/Demo mode: never invent prices; offer matching candidates from saved shop catalog for shopkeeper confirmation.
      const products = ensureLocalFallbackStore().filter((p) => p.is_active !== false);
      const fileHint = (file.name || '').toLowerCase();

      let candidates = products.filter(
        (p) =>
          fileHint.includes(p.brand?.toLowerCase() || '') ||
          fileHint.includes(p.name?.split(' ')[0]?.toLowerCase() || '')
      );

      if (candidates.length === 0) {
        candidates = products.slice(0, 3);
      }

      historyService.recordLocalScan({
        product_id: null,
        product_name: 'Photo recognition (Confirmation needed)',
        scan_method: SCAN_METHODS.IMAGE,
        scan_status: SCAN_STATUS.SUCCESS,
      });

      return {
        success: true,
        recognition: {
          product_name: candidates[0]?.name || 'Grocery Product',
          brand: candidates[0]?.brand || 'Unconfirmed',
          package_size: candidates[0]?.package_size || 'Verify size',
          confidence: 0.78,
        },
        confidence: 0.78,
        candidates,
        matchedProduct: null, // Always require shopkeeper confirmation in offline fallback
        needsConfirmation: true,
        lowConfidence: false,
        isCached: true,
        isDemo: Boolean(readStorage(STORAGE_KEYS.USING_DEMO_DATA, false)),
        syncedAt: getLastSyncTime(),
      };
    }
  },
};
