import React from 'react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 ${
        fullScreen ? 'min-h-[55vh]' : 'py-8'
      }`}
    >
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
      <p className="text-sm font-medium text-slate-600">{label}</p>
    </div>
  );
}
