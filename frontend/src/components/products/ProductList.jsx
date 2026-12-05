import React from 'react';
import { PackageSearch } from 'lucide-react';
import ProductCard from './ProductCard';

export default function ProductList({
  products = [],
  onSelectProduct,
  emptyTitle = 'No products found',
  emptySubtitle = 'Try another search term or register a new product.',
  emptyAction = null,
}) {
  if (!products || products.length === 0) {
    return (
      <div className="card py-10 text-center">
        <PackageSearch className="mx-auto h-10 w-10 text-slate-300" />
        <h3 className="mt-3 text-base font-bold text-slate-800">{emptyTitle}</h3>
        <p className="mt-1 text-sm text-slate-500">{emptySubtitle}</p>
        {emptyAction && <div className="mt-4">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onSelect={onSelectProduct}
        />
      ))}
    </div>
  );
}
