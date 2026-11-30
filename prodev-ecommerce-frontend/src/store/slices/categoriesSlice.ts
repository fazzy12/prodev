import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosClient, { extractApiError } from '../../api/axiosClient';
import type { Category, PaginatedResponse } from '../../types/product';

interface CategoriesState {
  items: Category[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: CategoriesState = {
  items: [],
  status: 'idle',
  error: null,
};

export const fetchCategories = createAsyncThunk<
  Category[],
  void,
  { rejectValue: string }
>('categories/fetchCategories', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosClient.get<Category[] | PaginatedResponse<Category>>(
      '/categories/'
    );
    const data = response.data;
    return Array.isArray(data) ? data : data.results;
  } catch (error) {
    return rejectWithValue(extractApiError(error));
  }
});

const categoriesSlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to load hair categories.';
      });
  },
});

export default categoriesSlice.reducer;