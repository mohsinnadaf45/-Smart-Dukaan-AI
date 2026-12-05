import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from './constants';

/**
 * Validate product form fields according to business rules:
 * - Selling price must be positive and cannot exceed MRP.
 * - Different package sizes and variants must be clearly specified.
 */
export function validateProduct(values) {
  const errors = {};

  if (!values.name || !values.name.trim()) {
    errors.name = 'Product name is required.';
  }

  if (!values.brand || !values.brand.trim()) {
    errors.brand = 'Brand name is required.';
  }

  if (!values.package_size || !values.package_size.trim()) {
    errors.package_size = 'Package size or weight is required (e.g., 100 g, 1 L).';
  }

  const purchasePrice =
    values.purchase_price === '' || values.purchase_price === null || values.purchase_price === undefined
      ? 0
      : Number(values.purchase_price);
  if (Number.isNaN(purchasePrice) || purchasePrice < 0) {
    errors.purchase_price = 'Purchase price cannot be negative.';
  }

  const mrp = Number(values.mrp);
  if (values.mrp === '' || values.mrp === null || values.mrp === undefined || Number.isNaN(mrp) || mrp <= 0) {
    errors.mrp = 'MRP must be greater than ₹0.';
  }

  const sellingPrice = Number(values.selling_price);
  if (
    values.selling_price === '' ||
    values.selling_price === null ||
    values.selling_price === undefined ||
    Number.isNaN(sellingPrice) ||
    sellingPrice <= 0
  ) {
    errors.selling_price = 'Selling price must be greater than ₹0.';
  } else if (!Number.isNaN(mrp) && mrp > 0 && sellingPrice > mrp) {
    errors.selling_price = 'Selling price cannot exceed MRP.';
  }

  const stock =
    values.stock_quantity === '' || values.stock_quantity === null || values.stock_quantity === undefined
      ? 0
      : Number(values.stock_quantity);
  if (Number.isNaN(stock) || stock < 0 || !Number.isInteger(stock)) {
    errors.stock_quantity = 'Stock quantity must be a whole number (0 or more).';
  }

  if (values.barcode && values.barcode.trim().length > 0 && values.barcode.trim().length < 4) {
    errors.barcode = 'Barcode must be at least 4 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validate a standalone selling price update against MRP.
 */
export function validateSellingPriceUpdate(newPriceValue, mrpValue) {
  const newPrice = Number(newPriceValue);
  const mrp = Number(mrpValue);

  if (newPriceValue === '' || newPriceValue === null || newPriceValue === undefined || Number.isNaN(newPrice)) {
    return 'Please enter a valid selling price.';
  }
  if (newPrice <= 0) {
    return 'Selling price must be greater than ₹0.';
  }
  if (!Number.isNaN(mrp) && mrp > 0 && newPrice > mrp) {
    return `Selling price cannot exceed MRP (₹${mrp.toFixed(2)}).`;
  }
  return null;
}

/**
 * Validate uploaded image before sending to AI recognition endpoint.
 */
export function validateImageFile(file) {
  if (!file) {
    return 'Please select or capture a product photo.';
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPEG, PNG, or WebP images are supported.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image is too large. Please capture a photo under 8 MB.';
  }
  return null;
}
