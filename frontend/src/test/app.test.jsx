import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { formatPrice, formatPriceCompact } from '../utils/formatPrice';
import { validateProduct, validateSellingPriceUpdate } from '../utils/validateProduct';
import PriceDisplay from '../components/prices/PriceDisplay';

describe('Price formatting & validation utilities', () => {
  it('formats INR currency properly', () => {
    expect(formatPrice(10)).toBe('₹10.00');
    expect(formatPrice(9.5)).toBe('₹9.50');
    expect(formatPriceCompact(10)).toBe('₹10');
    expect(formatPriceCompact(9.5)).toBe('₹9.50');
  });

  it('rejects selling price above MRP', () => {
    const result = validateSellingPriceUpdate(12, 10);
    expect(result).toMatch(/cannot exceed MRP/i);
  });

  it('rejects non-positive selling prices', () => {
    expect(validateSellingPriceUpdate(0, 10)).toMatch(/greater than ₹0/i);
    expect(validateSellingPriceUpdate(-5, 10)).toMatch(/greater than ₹0/i);
  });

  it('validates required product identity and pricing rules', () => {
    const invalid = validateProduct({
      name: '',
      brand: 'Parle',
      package_size: '100 g',
      mrp: 10,
      selling_price: 12,
    });
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors.name).toBeDefined();
    expect(invalid.errors.selling_price).toMatch(/cannot exceed MRP/i);

    const valid = validateProduct({
      name: 'Parle-G',
      brand: 'Parle',
      package_size: '100 g',
      purchase_price: 8,
      mrp: 10,
      selling_price: 9.5,
      stock_quantity: 20,
    });
    expect(valid.isValid).toBe(true);
  });
});

describe('PriceDisplay component', () => {
  it('prominently shows saved selling price, MRP, and cached timestamp when offline/cached', () => {
    render(
      <PriceDisplay
        product={{
          id: 'p1',
          name: 'Parle-G',
          brand: 'Parle',
          package_size: '100 g',
          mrp: 10,
          selling_price: 9.5,
          purchase_price: 8.2,
        }}
        isCached
        syncedAt="2026-12-05T10:00:00.000Z"
      />
    );

    expect(screen.getByText('₹9.50')).toBeInTheDocument();
    expect(screen.getByText(/₹10\.00/)).toBeInTheDocument();
    expect(screen.getByText(/Cached price shown/i)).toBeInTheDocument();
  });
});
