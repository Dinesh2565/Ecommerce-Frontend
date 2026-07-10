// ─── Order Status – mirrors your OrderStatus enum ────────────────────────────
export const ORDER_STATUS = {
  PENDING:   'PENDING',
  ACCEPTED:  'ACCEPTED',
  REJECTED:  'REJECTED',
  PACKED:    'PACKED',
  SHIPPED:   'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
};

export const ORDER_STATUS_LABELS = {
  PENDING:   'Pending',
  ACCEPTED:  'Accepted',
  REJECTED:  'Rejected',
  PACKED:    'Packed',
  SHIPPED:   'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export const ORDER_STATUS_COLORS = {
  PENDING:   'warning',
  ACCEPTED:  'info',
  REJECTED:  'error',
  PACKED:    'secondary',
  SHIPPED:   'primary',
  DELIVERED: 'success',
  CANCELLED: 'default',
};

// Valid status transitions (mirrors your backend state machine)
export const STATUS_TRANSITIONS = {
  PENDING:   ['ACCEPTED', 'REJECTED'],
  ACCEPTED:  ['PACKED',   'CANCELLED'],
  PACKED:    ['SHIPPED',  'CANCELLED'],
  SHIPPED:   ['DELIVERED'],
  DELIVERED: [],
  REJECTED:  [],
  CANCELLED: [],
};

// ─── Product Categories ───────────────────────────────────────────────────────
export const PRODUCT_CATEGORIES = [
  'Electronics',
  'Clothing',
  'Home & Kitchen',
  'Books',
  'Sports & Outdoors',
  'Beauty & Personal Care',
  'Toys & Games',
  'Food & Beverages',
  'Health & Wellness',
  'Automotive',
];

// ─── Layout ───────────────────────────────────────────────────────────────────
export const DRAWER_WIDTH = 270;

// ─── Query keys ──────────────────────────────────────────────────────────────
export const QUERY_KEYS = {
  PRODUCTS:     'products',
  PRODUCT:      'product',
  ORDERS:       'orders',
  ORDER:        'order',
  STORE:        'store',
  DASHBOARD:    'dashboard',
  ORDER_STATS:  'orderStats',
};