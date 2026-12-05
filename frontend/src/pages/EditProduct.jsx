import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/common/Header';
import BottomNavigation from '../components/common/BottomNavigation';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import ProductForm from '../components/products/ProductForm';
import { productService } from '../services/productService';
import { useAppContext } from '../context/AppContext';

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshCatalog } = useAppContext();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await productService.getProductById(id);
      setProduct(res.product);
    } catch (err) {
      setError(err.message || 'Unable to load product for editing.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await productService.updateProduct(id, payload);
      await refreshCatalog();
      navigate(`/products/${id}`, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-safe">
      <Header title="Edit Product" showBack />

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-4">
        {loading && <LoadingSpinner label="Loading product..." fullScreen />}

        {!loading && error && (
          <ErrorMessage
            title="Could not load product"
            message={error}
            onRetry={loadProduct}
          />
        )}

        {!loading && !error && product && (
          <ProductForm
            initialValues={product}
            onSubmit={handleSubmit}
            submitting={submitting}
            submitLabel="Save Changes"
            isEditMode
          />
        )}
      </main>

      <BottomNavigation />
    </div>
  );
}
