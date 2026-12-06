import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CloudOff, RefreshCw, Store, Wifi } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { APP_NAME } from '../../utils/constants';
import { formatRelativeTime } from '../../utils/formatPrice';

export default function Header({ title, showBack = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isOnline, isCached, isDemo, lastSyncedAt, pendingCount, syncPendingChanges } =
    useAppContext();

  const isRootRoute = ['/', '/scanner', '/loose', '/products'].includes(location.pathname);
  const displayBack = showBack || !isRootRoute;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          {displayBack ? (
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
              <Store className="h-5 w-5" />
            </div>
          )}

          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-slate-900">
              {title || APP_NAME}
            </h1>
            <p className="truncate text-[11px] font-medium text-slate-500">
              {isCached || isDemo
                ? `${isDemo ? 'Local Demo' : 'Cached'} • Synced ${formatRelativeTime(lastSyncedAt)}`
                : 'Shop Price Assistant'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {pendingCount > 0 && isOnline && (
            <button
              type="button"
              onClick={syncPendingChanges}
              className="inline-flex items-center gap-1 rounded-full bg-saffron-100 px-2.5 py-1 text-xs font-semibold text-saffron-700 transition hover:bg-saffron-200"
              title="Sync pending price changes"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Sync ({pendingCount})</span>
            </button>
          )}

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
              isOnline && !isCached
                ? 'bg-brand-50 text-brand-700'
                : 'bg-amber-50 text-amber-700'
            }`}
          >
            {isOnline ? (
              <Wifi className="h-3 w-3" />
            ) : (
              <CloudOff className="h-3 w-3" />
            )}
            <span>{!isOnline ? 'Offline' : isDemo ? 'Demo' : isCached ? 'Cached' : 'Live'}</span>
          </span>
        </div>
      </div>
    </header>
  );
}
