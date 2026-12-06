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

/**
 * Calculate total price in INR for a loose product given its per-kg selling price and weight in grams.
 */
export function calculatePriceForWeight(ratePerKg, grams) {
  const rate = Number(ratePerKg);
  const weight = Number(grams);
  if (Number.isNaN(rate) || Number.isNaN(weight) || rate <= 0 || weight <= 0) {
    return 0;
  }
  return Number(((rate * weight) / 1000).toFixed(2));
}

/**
 * Calculate weight in grams for a given rupee budget at a saved per-kg rate.
 */
export function calculateWeightForBudget(ratePerKg, rupees) {
  const rate = Number(ratePerKg);
  const budget = Number(rupees);
  if (Number.isNaN(rate) || Number.isNaN(budget) || rate <= 0 || budget <= 0) {
    return 0;
  }
  return Math.round((budget / rate) * 1000);
}

/**
 * Format grams nicely as g or kg for counter display.
 */
export function formatWeight(grams) {
  const g = Number(grams);
  if (Number.isNaN(g) || g <= 0) return '0 g';
  if (g >= 1000) {
    const kg = g / 1000;
    return `${Number.isInteger(kg) ? kg : Number(kg.toFixed(3))} kg`;
  }
  return `${Math.round(g)} g`;
}

/**
 * Derive human-readable stock status and quantity label for a product.
 */
export function getStockStatus(product) {
  const qty = Number(product?.stock_quantity ?? 0);
  const threshold = Number(product?.low_stock_threshold ?? 5);
  const unit = product?.is_loose ? product?.base_unit || 'kg' : 'pcs';

  if (qty <= 0) {
    return {
      status: 'out',
      label: 'Stock Ended',
      shortLabel: 'Out of Stock',
      unit,
      qty: 0,
    };
  }
  if (qty <= threshold) {
    return {
      status: 'low',
      label: `Low Stock (${qty} ${unit})`,
      shortLabel: `Low: ${qty} ${unit}`,
      unit,
      qty,
    };
  }
  return {
    status: 'ok',
    label: `In Stock (${qty} ${unit})`,
    shortLabel: `${qty} ${unit}`,
    unit,
    qty,
  };
}
