export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Smart Dukaan AI';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const ENABLE_DEMO_FALLBACK =
  import.meta.env.VITE_ENABLE_DEMO_FALLBACK !== 'false';

export const CURRENCY_SYMBOL = '₹';
export const CURRENCY_CODE = 'INR';

export const CONFIDENCE_THRESHOLDS = {
  HIGH: 0.9,
  MEDIUM: 0.7,
};

export const SCAN_METHODS = {
  BARCODE: 'barcode',
  IMAGE: 'image',
};

export const SCAN_STATUS = {
  SUCCESS: 'success',
  FAILURE: 'failure',
};

export const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const STORAGE_KEYS = {
  PRODUCTS_CACHE: 'sd_products_cache_v1',
  PRICE_HISTORY_CACHE: 'sd_price_history_cache_v1',
  SCAN_HISTORY_CACHE: 'sd_scan_history_cache_v1',
  LAST_SYNC_AT: 'sd_last_sync_at_v1',
  PENDING_PRICE_UPDATES: 'sd_pending_price_updates_v1',
  USING_DEMO_DATA: 'sd_using_demo_data_v1',
};

export const DEMO_SEED_PRODUCTS = [
  {
    id: 'demo-parle-g-100g',
    name: 'Parle-G Original Gluco Biscuits',
    brand: 'Parle',
    package_size: '100 g',
    variant: 'Original',
    barcode: '8901719110016',
    barcode_type: 'EAN_13',
    purchase_price: 8.2,
    mrp: 10.0,
    selling_price: 9.5,
    stock_quantity: 48,
    image_url: '/images/placeholder-product.svg',
    is_active: true,
    created_at: '2026-11-20T09:00:00.000Z',
    updated_at: '2026-12-01T14:30:00.000Z',
  },
  {
    id: 'demo-parle-g-200g',
    name: 'Parle-G Original Gluco Biscuits',
    brand: 'Parle',
    package_size: '200 g',
    variant: 'Original',
    barcode: '8901719110023',
    barcode_type: 'EAN_13',
    purchase_price: 16.5,
    mrp: 20.0,
    selling_price: 19.0,
    stock_quantity: 30,
    image_url: '/images/placeholder-product.svg',
    is_active: true,
    created_at: '2026-11-20T09:05:00.000Z',
    updated_at: '2026-12-01T14:30:00.000Z',
  },
  {
    id: 'demo-tata-salt-1kg',
    name: 'Tata Salt Vacuum Evaporated Iodised',
    brand: 'Tata',
    package_size: '1 kg',
    variant: 'Regular',
    barcode: '8904043901015',
    barcode_type: 'EAN_13',
    purchase_price: 24.0,
    mrp: 28.0,
    selling_price: 27.0,
    stock_quantity: 25,
    image_url: '/images/placeholder-product.svg',
    is_active: true,
    created_at: '2026-11-21T10:15:00.000Z',
    updated_at: '2026-12-03T11:00:00.000Z',
  },
  {
    id: 'demo-maggi-70g',
    name: 'Maggi 2-Minute Noodles',
    brand: 'Nestle',
    package_size: '70 g',
    variant: 'Masala',
    barcode: '8901058851397',
    barcode_type: 'EAN_13',
    purchase_price: 12.2,
    mrp: 14.0,
    selling_price: 14.0,
    stock_quantity: 64,
    image_url: '/images/placeholder-product.svg',
    is_active: true,
    created_at: '2026-11-22T08:40:00.000Z',
    updated_at: '2026-12-02T16:20:00.000Z',
  },
  {
    id: 'demo-amul-taaza-500ml',
    name: 'Amul Taaza Toned Milk',
    brand: 'Amul',
    package_size: '500 ml',
    variant: 'Toned',
    barcode: '8901262010016',
    barcode_type: 'EAN_13',
    purchase_price: 25.0,
    mrp: 27.0,
    selling_price: 27.0,
    stock_quantity: 18,
    image_url: '/images/placeholder-product.svg',
    is_active: true,
    created_at: '2026-11-25T06:30:00.000Z',
    updated_at: '2026-12-04T07:00:00.000Z',
  },
  {
    id: 'demo-fortune-oil-1l',
    name: 'Fortune Sunlite Refined Sunflower Oil',
    brand: 'Fortune',
    package_size: '1 L',
    variant: 'Pouch',
    barcode: '8901483010127',
    barcode_type: 'EAN_13',
    purchase_price: 132.0,
    mrp: 155.0,
    selling_price: 145.0,
    stock_quantity: 14,
    image_url: '/images/placeholder-product.svg',
    is_active: true,
    created_at: '2026-11-26T12:00:00.000Z',
    updated_at: '2026-12-03T18:10:00.000Z',
  },
];

export const DEMO_SEED_PRICE_HISTORY = {
  'demo-parle-g-100g': [
    {
      id: 'ph-1',
      product_id: 'demo-parle-g-100g',
      old_price: 10.0,
      new_price: 9.5,
      changed_at: '2026-12-01T14:30:00.000Z',
    },
  ],
  'demo-tata-salt-1kg': [
    {
      id: 'ph-2',
      product_id: 'demo-tata-salt-1kg',
      old_price: 26.0,
      new_price: 27.0,
      changed_at: '2026-12-03T11:00:00.000Z',
    },
    {
      id: 'ph-3',
      product_id: 'demo-tata-salt-1kg',
      old_price: 25.0,
      new_price: 26.0,
      changed_at: '2026-11-15T09:30:00.000Z',
    },
  ],
  'demo-fortune-oil-1l': [
    {
      id: 'ph-4',
      product_id: 'demo-fortune-oil-1l',
      old_price: 149.0,
      new_price: 145.0,
      changed_at: '2026-12-03T18:10:00.000Z',
    },
  ],
};
