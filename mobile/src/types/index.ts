export type UserRole = 'buyer' | 'seller' | 'admin';

export interface SellerProfile {
  id: number;
  shop_name: string;
  stall_location: string;
  bio: string;
  rating: string;
  review_count: number;
  username: string;
  is_verified_seller: boolean;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: UserRole;
  is_verified_seller: boolean;
  seller_profile?: SellerProfile;
}

export interface Product {
  id: number;
  title: string;
  price: string;
  negotiable: boolean;
  is_preorder_only: boolean;
  is_featured: boolean;
  seller_name: string;
  seller_verified: boolean;
  seller_rating: string;
  category_name: string;
  primary_image: string | null;
  fabric: string;
  description?: string;
  stock?: number;
  sizes?: string[];
  images?: { id: number; image: string; alt_text: string; is_primary: boolean }[];
  seller_profile?: SellerProfile;
  category?: { id: number; name: string; slug: string };
  created_at?: string;
}

export interface CartItem {
  id: number;
  product: Product;
  quantity: number;
  negotiated_price: string | null;
  unit_price: string;
  line_total: string;
}

export interface Cart {
  id: number;
  items: CartItem[];
  subtotal: string;
  updated_at: string;
}

export interface NegotiationOffer {
  id: number;
  amount: string;
  message: string;
  offered_by_username: string;
  is_buyer: boolean;
  created_at: string;
}

export interface NegotiationThread {
  id: number;
  product: Product;
  buyer_username: string;
  seller_name: string;
  status: string;
  agreed_price: string | null;
  expires_at: string;
  offers: NegotiationOffer[];
  created_at: string;
}

export interface OrderStatusHistory {
  status: string;
  note: string;
  created_at: string;
}

export interface OrderItem {
  id: number;
  product_title: string;
  quantity: number;
  unit_price: string;
  line_total: string;
  seller: number;
}

export interface Order {
  id: number;
  buyer_username: string;
  status: string;
  payment_status: string;
  subtotal: string;
  commission: string;
  delivery_fee: string;
  total: string;
  delivery_address: string;
  delivery_city: string;
  notes: string;
  items: OrderItem[];
  status_history: OrderStatusHistory[];
  created_at: string;
}

export interface Address {
  id: number;
  label: string;
  street: string;
  city: string;
  region: string;
  postal_code: string;
  is_default: boolean;
}

export interface Preorder {
  id: number;
  title: string;
  description: string;
  fabric_preference: string;
  size_preference: string;
  quoted_price: string | null;
  status: string;
  product?: Product;
  buyer_username: string;
  seller_name: string | null;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
}
