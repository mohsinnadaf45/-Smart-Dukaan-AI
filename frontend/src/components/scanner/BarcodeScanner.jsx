import React, { useState } from 'react';
import { CameraOff, Keyboard, ScanLine, ShieldAlert } from 'lucide-react';

export default function BarcodeScanner({
  videoRef,
  isScanning,
  permissionDenied,
  cameraError,
  onRetryCamera,
  onManualSubmit,
  disabled = false,
}) {
  const [manualCode, setManualCode] = useState('');

  const handleManual = (e) => {
    e.preventDefault();
    const trimmed = manualCode.trim();
    if (!trimmed) return;
    onManualSubmit(trimmed);
  };

  return (
    <div className="space-y-4">
      {/* Camera Viewport */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 shadow-card">
        <div className="relative aspect-[4/3] w-full">
          <video
            ref={videoRef}
            muted
            playsInline
            className="h-full w-full object-cover"
          />

          {/* Viewfinder overlay when scanning */}
          {isScanning && !cameraError && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/25">
              <div className="relative h-44 w-64 rounded-2xl border-2 border-brand-400/90 shadow-[0_0_0_9999px_rgba(15,23,42,0.38)]">
                <div className="scanner-beam h-0.5 w-full bg-gradient-to-r from-transparent via-brand-400 to-transparent" />
                <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-900/80 px-3 py-0.5 text-[11px] font-semibold text-white">
                  Align barcode inside frame
                </span>
              </div>
            </div>
          )}

          {/* Idle state */}
          {!isScanning && !cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/90 p-6 text-center text-white">
              <ScanLine className="h-12 w-12 text-brand-400" />
              <p className="mt-3 text-sm font-bold">Camera Scanner Paused</p>
              <p className="mt-1 text-xs text-slate-300">
                Tap &ldquo;Start Camera Scan&rdquo; above or enter a barcode manually below.
              </p>
            </div>
          )}

          {/* Permission Denied or Camera Error */}
          {cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/95 p-6 text-center text-white">
              {permissionDenied ? (
                <ShieldAlert className="h-11 w-11 text-amber-400" />
              ) : (
                <CameraOff className="h-11 w-11 text-rose-400" />
              )}
              <p className="mt-3 text-sm font-bold">
                {permissionDenied ? 'Camera Permission Required' : 'Camera Unavailable'}
              </p>
              <p className="mt-1.5 max-w-xs text-xs text-slate-300">{cameraError}</p>
              {permissionDenied && (
                <p className="mt-2 max-w-xs rounded-xl bg-white/10 px-3 py-2 text-[11px] text-amber-200">
                  Tip: Tap the lock/camera icon in your browser address bar, allow Camera access, then tap Retry.
                </p>
              )}
              <button
                type="button"
                onClick={onRetryCamera}
                className="mt-4 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
              >
                Retry Camera
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Manual Barcode Fallback */}
      <form onSubmit={handleManual} className="card space-y-2.5">
        <label
          htmlFor="manual-barcode"
          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600"
        >
          <Keyboard className="h-3.5 w-3.5" />
          <span>Enter Barcode Manually</span>
        </label>
        <div className="flex gap-2">
          <input
            id="manual-barcode"
            type="text"
            inputMode="numeric"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="e.g., 8901719110016"
            className="input-field flex-1 font-mono"
            disabled={disabled}
          />
          <button
            type="submit"
            disabled={disabled || !manualCode.trim()}
            className="btn-primary shrink-0 px-5"
          >
            Lookup
          </button>
        </div>
      </form>
    </div>
  );
}
