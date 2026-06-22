import api from './client';
import type {
  Address,
  Cart,
  Category,
  NegotiationThread,
  Order,
  Preorder,
  Product,
  User,
} from '../types';

export const authApi = {
  login: (username: string, password: string) =>
    api.post<{ access: string; refresh: string; user: User }>('/auth/login/', { username, password }),
  register: (data: Record<string, unknown>) => api.post('/auth/register/', data),
  profile: () => api.get<User>('/auth/profile/'),
  addresses: () => api.get<Address[]>('/auth/addresses/'),
};

export const productsApi = {
  list: (params?: Record<string, string | boolean>) => api.get<{ results: Product[] } | Product[]>('/products/', { params }),
  get: (id: number) => api.get<Product>(`/products/${id}/`),
  create: (data: Record<string, unknown>) => api.post<Product>('/products/', data),
  categories: () => api.get<Category[]>('/products/categories/'),
};

export const cartApi = {
  get: () => api.get<Cart>('/cart/'),
  updateItem: (product_id: number, quantity: number) =>
    api.post<Cart>('/cart/', { product_id, quantity }),
};

export const ordersApi = {
  list: () => api.get<{ results: Order[] } | Order[]>('/orders/'),
  get: (id: number) => api.get<Order>(`/orders/${id}/`),
  create: (data: Record<string, unknown>) => api.post<Order>('/orders/', data),
  updateStatus: (id: number, status: string, note?: string) =>
    api.patch<Order>(`/orders/${id}/status/`, { status, note }),
};

export const negotiationsApi = {
  list: () => api.get<{ results: NegotiationThread[] } | NegotiationThread[]>('/negotiations/'),
  create: (product_id: number, amount: string, message?: string) =>
    api.post<NegotiationThread>('/negotiations/', { product_id, amount, message }),
  respond: (id: number, action: string, amount?: string, message?: string) =>
    api.patch<NegotiationThread>(`/negotiations/${id}/respond/`, { action, amount, message }),
};

export const preordersApi = {
  list: () => api.get<{ results: Preorder[] } | Preorder[]>('/preorders/'),
  create: (data: Record<string, unknown>) => api.post<Preorder>('/preorders/', data),
};

export function unwrapList<T>(data: { results: T[] } | T[]): T[] {
  return Array.isArray(data) ? data : data.results ?? [];
}
