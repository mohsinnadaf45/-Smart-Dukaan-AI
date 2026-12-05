import { CURRENCY_SYMBOL } from './constants';

/**
 * Format a numeric value as INR currency with two decimal places.
 */
export function formatPrice(value) {
  if (value === null || value === undefined || value === '') {
    return '—';
  }
  const num = Number(value);
  if (Number.isNaN(num)) {
    return '—';
  }
  return `${CURRENCY_SYMBOL}${num.toFixed(2)}`;
}

/**
 * Format INR price compactly (omits .00 for whole rupee values for quick scanning).
 */
export function formatPriceCompact(value) {
  if (value === null || value === undefined || value === '') {
    return '—';
  }
  const num = Number(value);
  if (Number.isNaN(num)) {
    return '—';
  }
  const formatted = Number.isInteger(num) ? num.toString() : num.toFixed(2);
  return `${CURRENCY_SYMBOL}${formatted}`;
}

/**
 * Format an ISO timestamp into a readable Indian locale string.
 */
export function formatTimestamp(isoString) {
  if (!isoString) return 'Never synced';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Unknown time';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Format an ISO timestamp into a short relative phrase.
 */
export function formatRelativeTime(isoString) {
  if (!isoString) return 'Not synced';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Unknown';

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  return `${Math.floor(diffSeconds / 86400)}d ago`;
}
