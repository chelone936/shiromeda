import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Cart } from '../types';

interface CartState {
  cart: Cart | null;
  loading: boolean;
}

const initialState: CartState = {
  cart: null,
  loading: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCart(state, action: PayloadAction<Cart | null>) {
      state.cart = action.payload;
      state.loading = false;
    },
    setCartLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    clearCart(state) {
      state.cart = null;
    },
  },
});

export const { setCart, setCartLoading, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
