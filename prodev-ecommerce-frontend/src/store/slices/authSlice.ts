import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosClient, { extractApiError } from '../../api/axiosClient';

export interface StaffUser {
  id: string;
  email: string;
  username: string;
  is_staff: boolean;
  is_superuser: boolean;
}

interface AuthState {
  user: StaffUser | null;
  token: string | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const TOKEN_KEY = 'nature_shop_access_token';

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem(TOKEN_KEY),
  status: 'idle',
  error: null,
};

export const loginStaff = createAsyncThunk<
  { token: string; user: StaffUser },
  { emailOrUsername: string; password: string },
  { rejectValue: string }
>('auth/loginStaff', async ({ emailOrUsername, password }, { rejectWithValue }) => {
  try {
    // Supports either email or username depending on your custom User model
    const tokenRes = await axiosClient.post('/auth/token/', {
      email: emailOrUsername,
      username: emailOrUsername,
      password,
    });
    const access: string = tokenRes.data.access;
    localStorage.setItem(TOKEN_KEY, access);

    const meRes = await axiosClient.get<StaffUser>('/auth/me/');
    if (!meRes.data.is_staff) {
      localStorage.removeItem(TOKEN_KEY);
      return rejectWithValue('Access denied: Staff or Owner privileges required.');
    }

    return { token: access, user: meRes.data };
  } catch (err) {
    localStorage.removeItem(TOKEN_KEY);
    return rejectWithValue(extractApiError(err));
  }
});

export const fetchCurrentStaff = createAsyncThunk<
  StaffUser,
  void,
  { rejectValue: string }
>('auth/fetchCurrentStaff', async (_, { rejectWithValue }) => {
  try {
    const res = await axiosClient.get<StaffUser>('/auth/me/');
    if (!res.data.is_staff) {
      localStorage.removeItem(TOKEN_KEY);
      return rejectWithValue('Not authorized.');
    }
    return res.data;
  } catch (err) {
    localStorage.removeItem(TOKEN_KEY);
    return rejectWithValue(extractApiError(err));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logoutStaff(state) {
      state.user = null;
      state.token = null;
      state.status = 'idle';
      state.error = null;
      localStorage.removeItem(TOKEN_KEY);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginStaff.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginStaff.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(loginStaff.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Login failed.';
      })
      .addCase(fetchCurrentStaff.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = 'succeeded';
      })
      .addCase(fetchCurrentStaff.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.status = 'idle';
      });
  },
});

export const { logoutStaff } = authSlice.actions;
export default authSlice.reducer;