import React, { useRef, useState } from 'react';
import { Camera, ImagePlus, Sparkles, Upload } from 'lucide-react';
import { validateImageFile } from '../../utils/validateProduct';

export default function CameraCapture({ onCaptureSubmit, loading = false }) {
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState(null);

  const handleFileSelected = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setFileError(validationError);
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }

    setFileError(null);
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleIdentify = () => {
    if (!selectedFile) return;
    onCaptureSubmit(selectedFile);
  };

  return (
    <div className="card space-y-4">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            AI Photo Identification
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Use when the barcode is damaged or missing. AI suggests matching products from your shop database — you confirm the exact variant before showing the price.
          </p>
        </div>
      </div>

      {/* Hidden file inputs for mobile camera & gallery */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleFileSelected}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelected}
        className="hidden"
      />

      {previewUrl ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
          <img
            src={previewUrl}
            alt="Captured product preview"
            className="mx-auto max-h-64 w-full object-contain"
          />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
          <ImagePlus className="h-10 w-10 text-slate-300" />
          <p className="mt-2 text-sm font-semibold text-slate-700">
            Take a clear photo of the front label
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Show brand name and packet weight clearly (JPEG, PNG, WebP up to 8 MB)
          </p>
        </div>
      )}

      {fileError && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
          {fileError}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          disabled={loading}
          className="btn-secondary"
        >
          <Camera className="h-4 w-4" />
          <span>Take Photo</span>
        </button>

        <button
          type="button"
          onClick={() => galleryInputRef.current?.click()}
          disabled={loading}
          className="btn-secondary"
        >
          <Upload className="h-4 w-4" />
          <span>Choose Image</span>
        </button>
      </div>

      {selectedFile && (
        <button
          type="button"
          onClick={handleIdentify}
          disabled={loading}
          className="btn-primary w-full"
        >
          <Sparkles className="h-4 w-4" />
          <span>{loading ? 'Identifying Product...' : 'Identify Product from Photo'}</span>
        </button>
      )}
    </div>
  );
}
