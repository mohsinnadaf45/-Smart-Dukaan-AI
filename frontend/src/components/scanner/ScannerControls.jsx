import React from 'react';
import { Camera, Flashlight, FlashlightOff, Play, ScanBarcode, Square } from 'lucide-react';
import { SCAN_METHODS } from '../../utils/constants';

export default function ScannerControls({
  mode,
  onModeChange,
  isScanning,
  onStartScan,
  onStopScan,
  torchSupported,
  torchOn,
  onToggleTorch,
}) {
  return (
    <div className="space-y-3">
      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => onModeChange(SCAN_METHODS.BARCODE)}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
            mode === SCAN_METHODS.BARCODE
              ? 'bg-white text-brand-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ScanBarcode className="h-4 w-4" />
          <span>Barcode Scan</span>
        </button>

        <button
          type="button"
          onClick={() => onModeChange(SCAN_METHODS.IMAGE)}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
            mode === SCAN_METHODS.IMAGE
              ? 'bg-white text-brand-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Camera className="h-4 w-4" />
          <span>AI Photo Match</span>
        </button>
      </div>

      {/* Camera Action Buttons (only in barcode mode) */}
      {mode === SCAN_METHODS.BARCODE && (
        <div className="flex items-center gap-2">
          {isScanning ? (
            <button
              type="button"
              onClick={onStopScan}
              className="btn-secondary flex-1 border-rose-200 text-rose-700 hover:bg-rose-50"
            >
              <Square className="h-4 w-4 fill-current" />
              <span>Stop Camera</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartScan}
              className="btn-primary flex-1"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Start Camera Scan</span>
            </button>
          )}

          {torchSupported && isScanning && (
            <button
              type="button"
              onClick={onToggleTorch}
              aria-label={torchOn ? 'Turn off flashlight' : 'Turn on flashlight'}
              className={`btn-secondary px-3.5 ${
                torchOn ? 'border-amber-300 bg-amber-50 text-amber-700' : ''
              }`}
            >
              {torchOn ? (
                <FlashlightOff className="h-4 w-4" />
              ) : (
                <Flashlight className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
