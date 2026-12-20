export type UserRole = "admin" | "staff" | "customer";
export type OrderStatus = "pending" | "confirmed" | "packed" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type FulfillmentType = "delivery" | "store_pickup";
export type PaymentMethod = "cod" | "upi" | "card" | "cash" | "online_gateway";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  variant_name: string;
  sku: string;
  barcode: string | null;
  price_override: number | null;
  stock_quantity: number;
}

export interface Product {
  id: string;
  category_id: string | null;
  category?: Category;
  name: string;
  slug: string;
  description: string | null;
  sku: string;
  barcode: string | null;
  mrp: number;
  selling_price: number;
  cost_price: number;
  gst_rate: number;
  stock_quantity: number;
  low_stock_threshold: number;
  images: string[];
  tags: string[];
  is_featured: boolean;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  is_special_offer: boolean;
  is_active: boolean;
  created_at: string;
  product_variants?: ProductVariant[];
}

export interface CartItem {
  productId: string;
  variantId?: string | null;
  name: string;
  variantName?: string | null;
  sku: string;
  price: number;
  mrp: number;
  gstRate: number;
  image: string;
  quantity: number;
  maxStock: number;
  slug: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  shipping_address: { line1?: string; city?: string; state?: string; pincode?: string };
  fulfillment_type: FulfillmentType;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  subtotal: number;
  gst_amount: number;
  discount_amount: number;
  delivery_fee: number;
  total_amount: number;
  notes: string | null;
  created_at: string;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string | null;
  product_name: string;
  variant_name: string | null;
  sku: string;
  quantity: number;
  unit_price: number;
  gst_rate: number;
  gst_amount: number;
  line_total: number;
}