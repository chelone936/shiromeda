import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Cart } from '../types';

const CART_KEY = 'cart_cache';

export async function saveCartCache(cart: Cart | null): Promise<void> {
  if (cart) {
    await AsyncStorage.setItem(CART_KEY, JSON.stringify(cart));
  } else {
    await AsyncStorage.removeItem(CART_KEY);
  }
}

export async function loadCartCache(): Promise<Cart | null> {
  const raw = await AsyncStorage.getItem(CART_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Cart;
  } catch {
    return null;
  }
}
