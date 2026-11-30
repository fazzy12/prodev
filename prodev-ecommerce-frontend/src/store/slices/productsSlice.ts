import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axiosClient, { extractApiError } from '../../api/axiosClient';
import type {
  PaginatedResponse,
  Product,
  ProductFilters,
  ViewMode,
} from '../../types/product';

export interface FetchProductsArgs {
  page?: number;
  append?: boolean;
}

interface ProductsState {
  items: Product[];
  count: number;
  next: string | null;
  previous: string | null;
  currentPage: number;
  pageSize: number;
  viewMode: ViewMode;
  filters: ProductFilters;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  isAppending: boolean;
  error: string | null;
}

export const initialProductFilters: ProductFilters = {
  category: '',
  min_price: '',
  max_price: '',
  in_stock: false,
  search: '',
  ordering: '',
};

const initialState: ProductsState = {
  items: [],
  count: 0,
  next: null,
  previous: null,
  currentPage: 1,
  pageSize: 12,
  viewMode: 'pagination',
  filters: initialProductFilters,
  status: 'idle',
  isAppending: false,
  error: null,
};

export const fetchProducts = createAsyncThunk<
  { data: PaginatedResponse<Product>; page: number; append: boolean },
  FetchProductsArgs | undefined,
  { state: { products: ProductsState }; rejectValue: string }
>('products/fetchProducts', async (args = {}, { getState, rejectWithValue }) => {
  const { filters } = getState().products;
  const page = args.page ?? 1;
  const append = args.append ?? false;

  const params: Record<string, string | number | boolean> = { page };

  if (filters.category) params.category = filters.category;
  if (filters.min_price) params.min_price = filters.min_price;
  if (filters.max_price) params.max_price = filters.max_price;
  if (filters.in_stock) params.in_stock = true;
  if (filters.search.trim()) params.search = filters.search.trim();
  if (filters.ordering) params.ordering = filters.ordering;

  try {
    const response = await axiosClient.get<PaginatedResponse<Product>>('/products/', {
      params,
    });
    return { data: response.data, page, append };
  } catch (error) {
    return rejectWithValue(extractApiError(error));
  }
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setFilters(state, action: PayloadAction<Partial<ProductFilters>>) {
      state.filters = { ...state.filters, ...action.payload };
      state.currentPage = 1;
    },
    resetFilters(state) {
      state.filters = initialProductFilters;
      state.currentPage = 1;
    },
    setViewMode(state, action: PayloadAction<ViewMode>) {
      state.viewMode = action.payload;
      state.currentPage = 1;
    },
    setCurrentPage(state, action: PayloadAction<number>) {
      state.currentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state, action) => {
        const append = action.meta.arg?.append ?? false;
        if (append) {
          state.isAppending = true;
        } else {
          state.status = 'loading';
        }
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        const { data, page, append } = action.payload;
        state.status = 'succeeded';
        state.isAppending = false;
        state.count = data.count;
        state.next = data.next;
        state.previous = data.previous;
        state.currentPage = page;

        if (append) {
          // Deduplicate by product ID in case of fast scroll triggers
          const existingIds = new Set(state.items.map((item) => item.id));
          const uniqueNewItems = data.results.filter(
            (item) => !existingIds.has(item.id)
          );
          state.items = [...state.items, ...uniqueNewItems];
        } else {
          state.items = data.results;
          if (data.results.length > 0 && data.next) {
            state.pageSize = data.results.length;
          }
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.isAppending = false;
        state.error = action.payload || 'Failed to load hair extension products.';
      });
  },
});

export const { setFilters, resetFilters, setViewMode, setCurrentPage } =
  productsSlice.actions;

export default productsSlice.reducer;