import React from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  calculatePriceForWeight,
  calculateWeightForBudget,
  formatPrice,
  formatPriceCompact,
  formatWeight,
  getStockStatus,
} from '../utils/formatPrice';
import { validateProduct, validateSellingPriceUpdate } from '../utils/validateProduct';
import PriceDisplay from '../components/prices/PriceDisplay';
import LooseWeightCalculator from '../components/prices/LooseWeightCalculator';
import StockEditor from '../components/products/StockEditor';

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

describe('Loose weight calculation & LooseWeightCalculator', () => {
  it('calculates exact price for 250g, 500g, and 2kg and weight for rupee budget', () => {
    expect(calculatePriceForWeight(80, 250)).toBe(20);
    expect(calculatePriceForWeight(80, 500)).toBe(40);
    expect(calculatePriceForWeight(80, 2000)).toBe(160);
    expect(calculateWeightForBudget(100, 50)).toBe(500);
    expect(formatWeight(1500)).toBe('1.5 kg');
    expect(formatWeight(250)).toBe('250 g');
  });

  it('updates price when worker taps 250 g or 2 kg presets', () => {
    render(
      <LooseWeightCalculator
        product={{
          id: 'loose-1',
          name: 'Toor Dal',
          variant: 'Unpolished',
          selling_price: 140,
          base_unit: 'kg',
        }}
      />
    );

    // Default 500g at ₹140/kg = ₹70
    expect(screen.getByText(/₹70\.00/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /250 g/i }));
    expect(screen.getByText(/₹35\.00/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /2 kg/i }));
    expect(screen.getByText(/₹280\.00/)).toBeInTheDocument();
  });
});

describe('Stock status & StockEditor', () => {
  it('identifies stock ended, low stock, and in-stock status', () => {
    expect(getStockStatus({ stock_quantity: 0, low_stock_threshold: 5 }).status).toBe('out');
    expect(getStockStatus({ stock_quantity: 3, low_stock_threshold: 5 }).status).toBe('low');
    expect(
      getStockStatus({ stock_quantity: 20, low_stock_threshold: 5, is_loose: true, base_unit: 'kg' })
        .label
    ).toBe('In Stock (20 kg)');
  });

  it('allows marking stock ended (0) and renders recent stock changes', async () => {
    let savedArgs = null;
    render(
      <StockEditor
        product={{
          id: 'p-stock-1',
          name: 'Toor Dal',
          is_loose: true,
          base_unit: 'kg',
          stock_quantity: 12,
          low_stock_threshold: 5,
        }}
        stockHistory={[
          {
            id: 'sh-1',
            old_stock: 0,
            new_stock: 12,
            reason: 'Restocked',
            changed_at: '2026-12-06T09:00:00.000Z',
          },
        ]}
        onSaveStock={async (qty, reason) => {
          savedArgs = { qty, reason };
          return { reason };
        }}
      />
    );

    expect(screen.getByText(/Restocked/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Mark Stock Ended \(0\)/i }));
    expect(await screen.findByText(/Marked as Stock Ended/i)).toBeInTheDocument();
    expect(savedArgs).toEqual({ qty: 0, reason: 'Stock ended' });
  });
});
