import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../components/common/Header';
import BottomNavigation from '../components/common/BottomNavigation';
import ProductForm from '../components/products/ProductForm';
import { productService } from '../services/productService';
import { useAppContext } from '../context/AppContext';

export default function AddProduct() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshCatalog } = useAppContext();
  const [submitting, setSubmitting] = useState(false);

  const prefilledBarcode = searchParams.get('barcode') || '';

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      const { product } = await productService.createProduct(payload);
      await refreshCatalog();
      navigate(`/products/${product.id}`, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-safe">
      <Header title="Add New Product" showBack />

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-4">
        <div className="rounded-2xl border border-brand-200 bg-brand-50/70 px-4 py-3 text-xs font-medium text-brand-900">
          Store each package size and variant (for example, 100 g vs 200 g) as its own record so prices never mix up.
        </div>

        <ProductForm
          initialValues={{ barcode: prefilledBarcode }}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel="Register Product"
        />
      </main>

      <BottomNavigation />
    </div>
  );
}
