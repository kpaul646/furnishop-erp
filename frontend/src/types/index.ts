export interface User {
  id: string;
  email: string;
  roles: Role[];
  permissions: string[];
  scope: {
    type: 'global' | 'store' | 'region';
    storeId?: string;
    regionId?: string;
  };
}

export interface Role {
  id?: string;
  name: string;
  scopeType?: string;
  storeId?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description?: string;
  category_id?: string;
  category_name?: string;
  cost_price: number;
  selling_price: number;
  unit: string;
  material?: string;
  color?: string;
  dimensions?: string;
  brand?: string;
  barcode?: string;
  weight_kg?: number;
  warranty_months?: number;
  images?: string[];
  is_active: boolean;
  is_featured: boolean;
  totalStock?: number;
  inStock?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  customer_email: string;
  store_id: string;
  store_name: string;
  status: OrderStatus;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  payment_status: PaymentStatus;
  payment_method?: string;
  delivery_status: string;
  currency?: string;
  created_at: string;
  updated_at: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'dispatched' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'refunded';

export interface Store {
  id: string;
  name: string;
  code: string;
  region?: string;
  country_id?: string;
  timezone?: string;
  is_active: boolean;
  created_at: string;
}

export interface Transfer {
  id: string;
  transfer_number: string;
  from_store_id: string;
  from_store_name: string;
  to_store_id: string;
  to_store_name: string;
  status: 'pending' | 'approved' | 'in_transit' | 'received' | 'cancelled';
  notes?: string;
  created_at: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    requestId?: string;
  };
  meta?: {
    page: number;
    limit: number;
    total: number;
  };
}
