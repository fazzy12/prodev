import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Product } from '../../types/product';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
}

const initialState: CartState = {
  items: [],
  isOpen: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<Product>) {
      const existing = state.items.find(
        (item) => item.product.id === action.payload.id
      );
      if (existing) {
        if (existing.quantity < action.payload.stock_quantity) {
          existing.quantity += 1;
        }
      } else if (action.payload.stock_quantity > 0) {
        state.items.push({ product: action.payload, quantity: 1 });
      }
      state.isOpen = true;
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter(
        (item) => item.product.id !== action.payload
      );
    },
    updateQuantity(
      state,
      action: PayloadAction<{ productId: string; quantity: number }>
    ) {
      const target = state.items.find(
        (item) => item.product.id === action.payload.productId
      );
      if (!target) return;
      if (action.payload.quantity <= 0) {
        state.items = state.items.filter(
          (item) => item.product.id !== action.payload.productId
        );
      } else {
        target.quantity = Math.min(
          action.payload.quantity,
          target.product.stock_quantity
        );
      }
    },
    setCartOpen(state, action: PayloadAction<boolean>) {
      state.isOpen = action.payload;
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  setCartOpen,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;