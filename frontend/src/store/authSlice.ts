import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface User {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  role?: 'USER' | 'ADMIN';
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  phoneNumber?: string;
  dateOfBirth?: string;
  addressLine?: string;
  city?: string;
  state?: string;
  pincode?: number;
  isActive?: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  activeTab: string;
}

const getStoredAuth = () => {
  try {
    const token = localStorage.getItem('cinebook_token');
    const userJson = localStorage.getItem('cinebook_user');
    const user = userJson ? JSON.parse(userJson) : null;
    return {
      token,
      user,
      isAuthenticated: !!token,
    };
  } catch (error) {
    console.error('Failed to parse stored auth state', error);
    return { token: null, user: null, isAuthenticated: false };
  }
};

const storedAuth = getStoredAuth();

const initialState: AuthState = {
  user: storedAuth.user,
  token: storedAuth.token,
  isAuthenticated: storedAuth.isAuthenticated,
  loading: false,
  activeTab: storedAuth.user?.role === 'ADMIN' ? 'dashboard' : 'movies',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; token: string }>
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.loading = false;
      state.activeTab = action.payload.user?.role === 'ADMIN' ? 'dashboard' : 'movies';
      localStorage.setItem('cinebook_token', action.payload.token);
      localStorage.setItem('cinebook_user', JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.activeTab = 'movies';
      localStorage.removeItem('cinebook_token');
      localStorage.removeItem('cinebook_user');
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setActiveTab: (state, action: PayloadAction<string>) => {
      state.activeTab = action.payload;
    },
  },
});

export const { setCredentials, logout, setLoading, setActiveTab } = authSlice.actions;
export default authSlice.reducer;
