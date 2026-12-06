import React, { useState } from 'react';
import { AlertTriangle, Barcode, IndianRupee, Package, Save, Scale } from 'lucide-react';
import { validateProduct } from '../../utils/validateProduct';

export default function ProductForm({
  initialValues = {},
  onSubmit,
  submitting = false,
  submitLabel = 'Save Product',
  isEditMode = false,
}) {
  const initialIsLoose = Boolean(initialValues.is_loose);
  const [values, setValues] = useState({
    name: initialValues.name || '',
    brand: initialValues.brand || '',
    package_size: initialValues.package_size || (initialIsLoose ? '1 kg' : ''),
    variant: initialValues.variant || '',
    is_loose: initialIsLoose,
    base_unit: initialValues.base_unit || (initialIsLoose ? 'kg' : 'piece'),
    barcode: initialValues.barcode || '',
    purchase_price:
      initialValues.purchase_price !== undefined ? String(initialValues.purchase_price) : '',
    mrp: initialValues.mrp !== undefined ? String(initialValues.mrp) : '',
    selling_price:
      initialValues.selling_price !== undefined ? String(initialValues.selling_price) : '',
    stock_quantity:
      initialValues.stock_quantity !== undefined ? String(initialValues.stock_quantity) : '0',
    low_stock_threshold:
      initialValues.low_stock_threshold !== undefined
        ? String(initialValues.low_stock_threshold)
        : '5',
    image_url: initialValues.image_url || '',
  });

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);

  const handleSaleTypeChange = (isLooseMode) => {
    setValues((prev) => ({
      ...prev,
      is_loose: isLooseMode,
      base_unit: isLooseMode ? 'kg' : 'piece',
      brand: isLooseMode && !prev.brand ? 'Loose Grain' : prev.brand,
      package_size: isLooseMode ? prev.package_size || '1 kg' : prev.package_size,
    }));
    setFormError(null);
  };

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    setFormError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { isValid, errors: validationErrors } = validateProduct(values);
    if (!isValid) {
      setErrors(validationErrors);
      return;
    }

    try {
      await onSubmit({
        name: values.name.trim(),
        brand: values.brand.trim(),
        package_size: values.package_size.trim(),
        variant: values.variant.trim() || null,
        is_loose: Boolean(values.is_loose),
        base_unit: values.is_loose ? values.base_unit || 'kg' : 'piece',
        barcode: values.barcode.trim() || null,
        purchase_price: values.purchase_price ? Number(values.purchase_price) : 0,
        mrp: Number(values.mrp),
        selling_price: Number(values.selling_price),
        stock_quantity: values.stock_quantity ? Number(values.stock_quantity) : 0,
        low_stock_threshold:
          values.low_stock_threshold !== '' ? Number(values.low_stock_threshold) : 5,
        image_url: values.image_url.trim() || null,
      });
    } catch (err) {
      setFormError(err.message || 'Unable to save product.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{formError}</span>
        </div>
      )}

      <div className="card space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
          Sale Type
        </h2>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleSaleTypeChange(false)}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition ${
              !values.is_loose
                ? 'border-brand-600 bg-brand-50 text-brand-800'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <Package className="h-4 w-4" />
            <span>Packaged Item</span>
          </button>

          <button
            type="button"
            onClick={() => handleSaleTypeChange(true)}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition ${
              values.is_loose
                ? 'border-brand-600 bg-brand-50 text-brand-800'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <Scale className="h-4 w-4" />
            <span>Loose / Weight (kg)</span>
          </button>
        </div>
      </div>

      <div className="card space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
          Product Identity
        </h2>

        <div>
          <label htmlFor="prod-name" className="mb-1 block text-xs font-semibold text-slate-700">
            Product Name *
          </label>
          <input
            id="prod-name"
            type="text"
            value={values.name}
            onChange={handleChange('name')}
            placeholder="e.g., Parle-G Original Gluco Biscuits"
            className="input-field"
          />
          {errors.name && <p className="mt-1 text-xs font-medium text-rose-600">{errors.name}</p>}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="prod-brand" className="mb-1 block text-xs font-semibold text-slate-700">
              Brand *
            </label>
            <input
              id="prod-brand"
              type="text"
              value={values.brand}
              onChange={handleChange('brand')}
              placeholder="e.g., Parle"
              className="input-field"
            />
            {errors.brand && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.brand}</p>
            )}
          </div>

          <div>
            <label htmlFor="prod-size" className="mb-1 block text-xs font-semibold text-slate-700">
              {values.is_loose ? 'Rate Base Unit *' : 'Package Size / Weight *'}
            </label>
            <input
              id="prod-size"
              type="text"
              value={values.package_size}
              onChange={handleChange('package_size')}
              placeholder={values.is_loose ? '1 kg' : 'e.g., 100 g, 1 L'}
              className="input-field"
            />
            {errors.package_size && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.package_size}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="prod-variant" className="mb-1 block text-xs font-semibold text-slate-700">
              Variant / Variety (optional)
            </label>
            <input
              id="prod-variant"
              type="text"
              value={values.variant}
              onChange={handleChange('variant')}
              placeholder={values.is_loose ? 'e.g., Old Harvest, Unpolished' : 'e.g., Masala, Gold'}
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="prod-barcode" className="mb-1 block text-xs font-semibold text-slate-700">
              {values.is_loose ? 'Barcode Number (optional for loose items)' : 'Barcode Number'}
            </label>
            <div className="relative">
              <Barcode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="prod-barcode"
                type="text"
                value={values.barcode}
                onChange={handleChange('barcode')}
                placeholder="e.g., 8901719110016"
                className="input-field pl-9 font-mono"
              />
            </div>
            {errors.barcode && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.barcode}</p>
            )}
          </div>
        </div>
      </div>

      <div className="card space-y-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            {values.is_loose ? 'Shop Pricing per kg (INR)' : 'Shop Pricing (INR)'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Purchase price, MRP, and selling price are stored separately. Changing purchase price never auto-changes selling price.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="prod-purchase" className="mb-1 block text-xs font-semibold text-slate-700">
              Purchase Price
            </label>
            <div className="relative">
              <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                id="prod-purchase"
                type="number"
                step="0.01"
                min="0"
                value={values.purchase_price}
                onChange={handleChange('purchase_price')}
                placeholder="0.00"
                className="input-field pl-8"
              />
            </div>
            {errors.purchase_price && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.purchase_price}</p>
            )}
          </div>

          <div>
            <label htmlFor="prod-mrp" className="mb-1 block text-xs font-semibold text-slate-700">
              MRP *
            </label>
            <div className="relative">
              <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                id="prod-mrp"
                type="number"
                step="0.01"
                min="0.01"
                value={values.mrp}
                onChange={handleChange('mrp')}
                placeholder="0.00"
                className="input-field pl-8"
              />
            </div>
            {errors.mrp && <p className="mt-1 text-xs font-medium text-rose-600">{errors.mrp}</p>}
          </div>

          <div>
            <label htmlFor="prod-selling" className="mb-1 block text-xs font-semibold text-brand-700">
              Selling Price *
            </label>
            <div className="relative">
              <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-600" />
              <input
                id="prod-selling"
                type="number"
                step="0.01"
                min="0.01"
                value={values.selling_price}
                onChange={handleChange('selling_price')}
                placeholder="0.00"
                className="input-field border-brand-300 pl-8 font-bold text-brand-800"
              />
            </div>
            {errors.selling_price && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.selling_price}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="prod-stock" className="mb-1 block text-xs font-semibold text-slate-700">
              {values.is_loose ? 'Stock Quantity (kg)' : 'Stock Quantity (pcs)'}
            </label>
            <input
              id="prod-stock"
              type="number"
              min="0"
              step="1"
              value={values.stock_quantity}
              onChange={handleChange('stock_quantity')}
              className="input-field"
            />
            {errors.stock_quantity && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.stock_quantity}</p>
            )}
          </div>

          <div>
            <label htmlFor="prod-threshold" className="mb-1 block text-xs font-semibold text-slate-700">
              Low Stock Alert At
            </label>
            <input
              id="prod-threshold"
              type="number"
              min="0"
              step="1"
              value={values.low_stock_threshold}
              onChange={handleChange('low_stock_threshold')}
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="prod-image" className="mb-1 block text-xs font-semibold text-slate-700">
              Image URL (optional)
            </label>
            <input
              id="prod-image"
              type="url"
              value={values.image_url}
              onChange={handleChange('image_url')}
              placeholder="https://..."
              className="input-field"
            />
          </div>
        </div>

        {isEditMode && (
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Note: Updating the selling price here will also record the previous price in Price History.
          </p>
        )}
      </div>

      <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 text-base">
        <Save className="h-4 w-4" />
        <span>{submitting ? 'Saving...' : submitLabel}</span>
      </button>
    </form>
  );
}
