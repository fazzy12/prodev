import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Product } from '../../types/product';

export interface CartItem {
  cartKey: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  weightGrams: number;
  selectedOptionsLabel?: string;
}

export interface AddToCartOptions {
  product: Product;
  quantity?: number;
  unitPrice?: number;
  weightGrams?: number;
  selectedOptionsLabel?: string;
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
    addToCart(state, action: PayloadAction<Product | AddToCartOptions>) {
      const payload: AddToCartOptions =
        'product' in action.payload
          ? action.payload
          : { product: action.payload };

      const product = payload.product;
      const qtyToAdd = payload.quantity ?? 1;
      const unitPrice = payload.unitPrice ?? Number(product.price);
      const weightGrams = payload.weightGrams ?? product.weight_grams ?? 300;
      const selectedOptionsLabel = payload.selectedOptionsLabel || '';
      const cartKey = `${product.id}::${selectedOptionsLabel}`;

      const existing = state.items.find((item) => item.cartKey === cartKey);
      if (existing) {
        existing.quantity = Math.min(
          product.stock_quantity,
          existing.quantity + qtyToAdd
        );
      } else if (product.stock_quantity > 0) {
        state.items.push({
          cartKey,
          product,
          quantity: Math.min(product.stock_quantity, qtyToAdd),
          unitPrice,
          weightGrams,
          selectedOptionsLabel,
        });
      }
      state.isOpen = true;
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter(
        (item) =>
          item.cartKey !== action.payload && item.product.id !== action.payload
      );
    },
    updateQuantity(
      state,
      action: PayloadAction<{ productId: string; cartKey?: string; quantity: number }>
    ) {
      const target = state.items.find((item) =>
        action.payload.cartKey
          ? item.cartKey === action.payload.cartKey
          : item.product.id === action.payload.productId
      );
      if (!target) return;
      if (action.payload.quantity <= 0) {
        state.items = state.items.filter((item) => item !== target);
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