import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { User, Customer } from "../types";

interface AuthState {
  user: User | null;
  customer: Customer | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const storedToken = localStorage.getItem("token");
const token = (storedToken && storedToken !== "undefined") ? storedToken : null;
let storedUser: User | null = null;
let storedCustomer: Customer | null = null;

try {
  const userStr = localStorage.getItem("user");
  const custStr = localStorage.getItem("customer");
  if (userStr && userStr !== "undefined") storedUser = JSON.parse(userStr);
  if (custStr && custStr !== "undefined") storedCustomer = JSON.parse(custStr);
} catch (e) {
  console.error("Failed to parse stored auth user/customer data");
}

const initialState: AuthState = {
  user: storedUser,
  customer: storedCustomer,
  token: token,
  isAuthenticated: !!token,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginStart(state) {
      state.loading = true;
      state.error = null;
    },
    loginSuccess(state, action: PayloadAction<{ user: User; customer?: Customer | null; token?: string; accessToken?: string }>) {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.customer = action.payload.customer || null;
      const resolvedToken = action.payload.token || action.payload.accessToken || "";
      state.token = resolvedToken;
      state.error = null;
      localStorage.setItem("token", resolvedToken);
      localStorage.setItem("user", JSON.stringify(action.payload.user));
      if (action.payload.customer) {
        localStorage.setItem("customer", JSON.stringify(action.payload.customer));
      } else {
        localStorage.removeItem("customer");
      }
    },
    loginFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
    logout(state) {
      state.user = null;
      state.customer = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("customer");
    },
    updateProfileSuccess(state, action: PayloadAction<{ user: User; customer?: Customer | null }>) {
      state.user = action.payload.user;
      localStorage.setItem("user", JSON.stringify(action.payload.user));
      if (action.payload.customer) {
        state.customer = action.payload.customer;
        localStorage.setItem("customer", JSON.stringify(action.payload.customer));
      }
    },
    clearError(state) {
      state.error = null;
    }
  },
});

export const { loginStart, loginSuccess, loginFailure, logout, updateProfileSuccess, clearError } = authSlice.actions;
export default authSlice.reducer;
