import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  PackagePlus,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import Header from '../components/common/Header';
import BottomNavigation from '../components/common/BottomNavigation';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import BarcodeScanner from '../components/scanner/BarcodeScanner';
import CameraCapture from '../components/scanner/CameraCapture';
import ScannerControls from '../components/scanner/ScannerControls';
import PriceDisplay from '../components/prices/PriceDisplay';
import ProductCard from '../components/products/ProductCard';
import StockBadge from '../components/products/StockBadge';
import { useScanner } from '../hooks/useScanner';
import { barcodeService } from '../services/barcodeService';
import { imageService } from '../services/imageService';
import { CONFIDENCE_THRESHOLDS, SCAN_METHODS } from '../utils/constants';

export default function Scanner() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode =
    searchParams.get('mode') === SCAN_METHODS.IMAGE
      ? SCAN_METHODS.IMAGE
      : SCAN_METHODS.BARCODE;

  const [mode, setMode] = useState(initialMode);
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState(null);
  const [matchedResult, setMatchedResult] = useState(null);
  const [notFoundBarcode, setNotFoundBarcode] = useState(null);
  const [aiOutcome, setAiOutcome] = useState(null);

  const handleBarcodeLookup = useCallback(async (barcodeValue) => {
    setLookingUp(true);
    setLookupError(null);
    setMatchedResult(null);
    setNotFoundBarcode(null);
    setAiOutcome(null);

    try {
      const result = await barcodeService.identifyBarcode(barcodeValue);
      if (result.success && result.product) {
        setMatchedResult({
          product: result.product,
          isCached: result.isCached,
          syncedAt: result.syncedAt,
        });
      } else {
        setNotFoundBarcode(result.barcode || barcodeValue);
      }
    } catch (err) {
      setLookupError(err.message || 'Unable to identify barcode.');
    } finally {
      setLookingUp(false);
    }
  }, []);

  const {
    videoRef,
    isScanning,
    permissionDenied,
    cameraError,
    torchSupported,
    torchOn,
    startScanner,
    stopCamera,
    toggleTorch,
  } = useScanner({
    onDetected: (code) => {
      stopCamera();
      handleBarcodeLookup(code);
    },
  });

  useEffect(() => {
    if (mode === SCAN_METHODS.IMAGE) {
      stopCamera();
    }
  }, [mode, stopCamera]);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setSearchParams({ mode: nextMode }, { replace: true });
    setLookupError(null);
    setNotFoundBarcode(null);
    setMatchedResult(null);
    setAiOutcome(null);
  };

  const handleImageSubmit = async (file) => {
    setLookingUp(true);
    setLookupError(null);
    setMatchedResult(null);
    setNotFoundBarcode(null);
    setAiOutcome(null);

    try {
      const res = await imageService.identifyProductImage(file);
      if (res.matchedProduct && res.confidence >= CONFIDENCE_THRESHOLDS.HIGH) {
        setMatchedResult({
          product: res.matchedProduct,
          isCached: res.isCached,
          syncedAt: res.syncedAt,
          recognition: res.recognition,
        });
      } else {
        setAiOutcome(res);
      }
    } catch (err) {
      setLookupError(err.message || 'Photo identification failed.');
    } finally {
      setLookingUp(false);
    }
  };

  const resetScanner = () => {
    setMatchedResult(null);
    setNotFoundBarcode(null);
    setAiOutcome(null);
    setLookupError(null);
    if (mode === SCAN_METHODS.BARCODE) {
      startScanner();
    }
  };

  const confirmCandidate = (product) => {
    setMatchedResult({
      product,
      isCached: aiOutcome?.isCached || false,
      syncedAt: aiOutcome?.syncedAt || null,
    });
    setAiOutcome(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-safe">
      <Header title="Scan Product" />

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-4">
        <ScannerControls
          mode={mode}
          onModeChange={handleModeChange}
          isScanning={isScanning}
          onStartScan={startScanner}
          onStopScan={stopCamera}
          torchSupported={torchSupported}
          torchOn={torchOn}
          onToggleTorch={toggleTorch}
        />

        {lookupError && (
          <ErrorMessage
            title="Lookup Error"
            message={lookupError}
            onRetry={resetScanner}
          />
        )}

        {lookingUp && (
          <div className="card">
            <LoadingSpinner
              label={
                mode === SCAN_METHODS.IMAGE
                  ? 'Analyzing product photo & matching shop catalog...'
                  : 'Looking up barcode in shop database...'
              }
            />
          </div>
        )}

        {/* Quick Price Mode Instant Result */}
        {!lookingUp && matchedResult && (
          <section className="space-y-4">
            <div className="card flex items-center gap-3.5">
              <img
                src={
                  matchedResult.product.image_url ||
                  '/images/placeholder-product.svg'
                }
                alt={matchedResult.product.name}
                onError={(e) => {
                  e.currentTarget.src = '/images/placeholder-product.svg';
                }}
                className="h-16 w-16 shrink-0 rounded-2xl border border-slate-100 bg-slate-50 object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Matched
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                    {matchedResult.product.package_size}
                  </span>
                  {matchedResult.product.variant && (
                    <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      {matchedResult.product.variant}
                    </span>
                  )}
                  <StockBadge product={matchedResult.product} compact />
                </div>
                <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                  {matchedResult.product.name}
                </h2>
                <p className="text-xs font-semibold text-slate-500">
                  {matchedResult.product.brand}
                </p>
              </div>
            </div>

            <PriceDisplay
              product={matchedResult.product}
              isCached={matchedResult.isCached}
              syncedAt={matchedResult.syncedAt}
            />

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={resetScanner}
                className="btn-primary"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Scan Next</span>
              </button>

              <Link
                to={`/products/${matchedResult.product.id}`}
                className="btn-secondary"
              >
                <Edit3 className="h-4 w-4" />
                <span>Edit Price / Details</span>
              </Link>
            </div>
          </section>
        )}

        {/* Barcode Not Found -> Offer Registration */}
        {!lookingUp && notFoundBarcode && (
          <section className="card space-y-4 border-amber-200 bg-amber-50/70">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Product Not Registered
                </h3>
                <p className="mt-1 text-sm text-slate-700">
                  No saved product matched barcode{' '}
                  <span className="rounded bg-white px-1.5 py-0.5 font-mono text-xs font-bold">
                    {notFoundBarcode}
                  </span>
                  . Register it once with your selling price for instant future scans.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Link
                to={`/products/add?barcode=${encodeURIComponent(notFoundBarcode)}`}
                className="btn-primary"
              >
                <PackagePlus className="h-4 w-4" />
                <span>Register This Product</span>
              </Link>

              <button
                type="button"
                onClick={resetScanner}
                className="btn-secondary"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Scan Again</span>
              </button>
            </div>
          </section>
        )}

        {/* AI Image Recognition Candidates / Confirmation */}
        {!lookingUp && aiOutcome && (
          <section className="space-y-3">
            <div className="card space-y-2 border-brand-200 bg-brand-50/40">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Identification Result
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-700 shadow-sm">
                  Confidence: {Math.round((aiOutcome.confidence || 0) * 100)}%
                </span>
              </div>

              {aiOutcome.lowConfidence ? (
                <p className="text-sm text-slate-700">
                  The photo was unclear or confidence is low. Please take another photo in good lighting or search manually.
                </p>
              ) : (
                <p className="text-sm font-medium text-slate-800">
                  Please confirm the exact product &amp; package size from your shop records to view its saved selling price:
                </p>
              )}
            </div>

            {aiOutcome.candidates?.length > 0 && (
              <div className="space-y-2.5">
                {aiOutcome.candidates.map((candidate) => (
                  <ProductCard
                    key={candidate.id}
                    product={candidate}
                    onSelect={confirmCandidate}
                  />
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={resetScanner}
                className="btn-secondary"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Try Another Photo</span>
              </button>
              <Link to="/products" className="btn-secondary">
                <Search className="h-4 w-4" />
                <span>Manual Search</span>
              </Link>
            </div>
          </section>
        )}

        {/* Active Scanner View when no result card is taking over */}
        {!lookingUp && !matchedResult && !notFoundBarcode && !aiOutcome && (
          <>
            {mode === SCAN_METHODS.BARCODE ? (
              <BarcodeScanner
                videoRef={videoRef}
                isScanning={isScanning}
                permissionDenied={permissionDenied}
                cameraError={cameraError}
                onRetryCamera={startScanner}
                onManualSubmit={handleBarcodeLookup}
                disabled={lookingUp}
              />
            ) : (
              <CameraCapture
                onCaptureSubmit={handleImageSubmit}
                loading={lookingUp}
              />
            )}
          </>
        )}
      </main>

      <BottomNavigation />
    </div>
  );
}
