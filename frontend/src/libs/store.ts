"use client";

import { create } from "zustand";
import type { UserProfile, AuthSession, CartItem, CartSummary } from "@/types";
import { authApi, cartApi } from "@/libs/api";

// ==================== Auth Store ====================

interface AuthState {
  user: UserProfile | null;
  session: AuthSession | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, full_name?: string) => Promise<void>;
  logout: () => Promise<void>;
  loadSession: () => void;
  setUser: (user: UserProfile | null) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (email, password) => {
    const response = await authApi.login({ email, password });
    const session: AuthSession = response.session;
    const user = response.user as unknown as UserProfile;

    localStorage.setItem("npmx-session", JSON.stringify(session));
    localStorage.setItem("npmx-user", JSON.stringify(user));

    set({ user, session, isAuthenticated: true });
  },

  register: async (email, password, full_name) => {
    await authApi.register({ email, password, full_name });
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // Continue even if API call fails
    }
    localStorage.removeItem("npmx-session");
    localStorage.removeItem("npmx-user");
    set({ user: null, session: null, isAuthenticated: false });
  },

  loadSession: () => {
    try {
      const sessionStr = localStorage.getItem("npmx-session");
      const userStr = localStorage.getItem("npmx-user");

      if (sessionStr && userStr) {
        const session = JSON.parse(sessionStr);
        const user = JSON.parse(userStr);

        // Check if token is expired
        if (session.expires_at && session.expires_at * 1000 < Date.now()) {
          localStorage.removeItem("npmx-session");
          localStorage.removeItem("npmx-user");
          set({ user: null, session: null, isAuthenticated: false, isLoading: false });
          return;
        }

        set({ user, session, isAuthenticated: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  setUser: (user) => set({ user }),
}));

// ==================== Cart Store ====================

interface CartState {
  items: CartItem[];
  summary: CartSummary;
  isLoading: boolean;
  fetchCart: () => Promise<void>;
  addToCart: (productId: string, quantity: number, variantId?: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  getItemCount: () => number;
}

const defaultSummary: CartSummary = {
  item_count: 0,
  subtotal: 0,
  shipping: 0,
  total: 0,
};

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  summary: defaultSummary,
  isLoading: false,

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const data = await cartApi.getCart();
      set({ items: data.items, summary: data.summary, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  addToCart: async (productId, quantity, variantId) => {
    await cartApi.addItem({
      product_id: productId,
      variant_id: variantId,
      quantity,
    });
    await get().fetchCart();
  },

  updateQuantity: async (itemId, quantity) => {
    await cartApi.updateItem(itemId, quantity);
    await get().fetchCart();
  },

  removeFromCart: async (itemId) => {
    await cartApi.removeItem(itemId);
    await get().fetchCart();
  },

  clearCart: async () => {
    await cartApi.clearCart();
    set({ items: [], summary: defaultSummary });
  },

  getItemCount: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
