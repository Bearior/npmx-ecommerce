const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

interface FetchOptions extends RequestInit {
  token?: string;
}

/**
 * Wrapper around fetch for API calls with auth token handling.
 */
async function apiFetch<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { token, headers: customHeaders, ...restOptions } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((customHeaders as Record<string, string>) || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Try to get token from localStorage if not provided
  if (!token && typeof window !== "undefined") {
    const storedSession = localStorage.getItem("npmx-session");
    if (storedSession) {
      try {
        const session = JSON.parse(storedSession);
        if (session?.access_token) {
          headers["Authorization"] = `Bearer ${session.access_token}`;
        }
      } catch {
        // Ignore parse errors
      }
    }
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...restOptions,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(errorData.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// ==================== Auth API ====================

export const authApi = {
  register: (data: { email: string; password: string; full_name?: string }) =>
    apiFetch("/auth/register", { method: "POST", body: JSON.stringify(data) }),

  login: (data: { email: string; password: string }) =>
    apiFetch<{
      message: string;
      session: { access_token: string; refresh_token: string; expires_at: number };
      user: { id: string; email: string; full_name: string; role: string; avatar_url: string };
    }>("/auth/login", { method: "POST", body: JSON.stringify(data) }),

  logout: () => apiFetch("/auth/logout", { method: "POST" }),

  getProfile: () => apiFetch<{ profile: import("@/types").UserProfile }>("/auth/profile"),

  updateProfile: (data: Partial<{ full_name: string; phone: string; avatar_url: string }>) =>
    apiFetch("/auth/profile", { method: "PUT", body: JSON.stringify(data) }),

  changePassword: (new_password: string) =>
    apiFetch("/auth/change-password", { method: "PUT", body: JSON.stringify({ new_password }) }),
};

// ==================== Products API ====================

export const productsApi = {
  getProducts: (params?: Record<string, string>) => {
    const query = params ? "?" + new URLSearchParams(params).toString() : "";
    return apiFetch<{
      products: import("@/types").Product[];
      pagination: import("@/types").PaginationMeta;
    }>(`/products${query}`);
  },

  getFeatured: () =>
    apiFetch<{ products: import("@/types").Product[] }>("/products/featured"),

  getById: (id: string) =>
    apiFetch<{ product: import("@/types").Product }>(`/products/${id}`),

  getBySlug: (slug: string) =>
    apiFetch<{ product: import("@/types").Product }>(`/products/slug/${slug}`),

  getReviews: (id: string, params?: Record<string, string>) => {
    const query = params ? "?" + new URLSearchParams(params).toString() : "";
    return apiFetch<{
      reviews: unknown[];
      average_rating: number;
      total_reviews: number;
      pagination: import("@/types").PaginationMeta;
    }>(`/products/${id}/reviews${query}`);
  },
};

// ==================== Categories API ====================

export const categoriesApi = {
  getAll: () =>
    apiFetch<{ categories: import("@/types").Category[] }>("/categories"),

  getTree: () =>
    apiFetch<{ categories: import("@/types").Category[] }>("/categories/tree"),

  getBySlug: (slug: string) =>
    apiFetch<{ category: import("@/types").Category }>(`/categories/${slug}`),

  getProducts: (slug: string, params?: Record<string, string>) => {
    const query = params ? "?" + new URLSearchParams(params).toString() : "";
    return apiFetch<{
      products: import("@/types").Product[];
      pagination: import("@/types").PaginationMeta;
    }>(`/categories/${slug}/products${query}`);
  },
};

// ==================== Cart API ====================

export const cartApi = {
  getCart: () =>
    apiFetch<import("@/types").CartResponse>("/cart"),

  addItem: (data: { product_id: string; variant_id?: string; quantity: number }) =>
    apiFetch("/cart/items", { method: "POST", body: JSON.stringify(data) }),

  updateItem: (id: string, quantity: number) =>
    apiFetch(`/cart/items/${id}`, { method: "PUT", body: JSON.stringify({ quantity }) }),

  removeItem: (id: string) =>
    apiFetch(`/cart/items/${id}`, { method: "DELETE" }),

  clearCart: () =>
    apiFetch("/cart", { method: "DELETE" }),
};

// ==================== Orders API ====================

export const ordersApi = {
  getOrders: (params?: Record<string, string>) => {
    const query = params ? "?" + new URLSearchParams(params).toString() : "";
    return apiFetch<{
      orders: import("@/types").Order[];
      pagination: import("@/types").PaginationMeta;
    }>(`/orders${query}`);
  },

  getById: (id: string) =>
    apiFetch<{ order: import("@/types").Order }>(`/orders/${id}`),

  create: (data: {
    shipping_address: import("@/types").ShippingAddress;
    billing_address?: import("@/types").ShippingAddress;
    payment_method: string;
    notes?: string;
  }) => apiFetch<{ message: string; order: import("@/types").Order }>("/orders", {
    method: "POST",
    body: JSON.stringify(data),
  }),

  cancel: (id: string) =>
    apiFetch(`/orders/${id}/cancel`, { method: "PUT" }),
};

// ==================== Search API ====================

export const searchApi = {
  search: (params: Record<string, string>) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch<{
      query: string;
      products: import("@/types").Product[];
      pagination: import("@/types").PaginationMeta;
    }>(`/search?${query}`);
  },

  suggestions: (q: string) =>
    apiFetch<{ suggestions: { name: string; slug: string; brand: string }[] }>(
      `/search/suggestions?q=${encodeURIComponent(q)}`
    ),
};

// ==================== Admin API ====================

export const adminApi = {
  // Dashboard
  getDashboardStats: () =>
    apiFetch<{
      stats: import("@/types").DashboardStats;
      lowStockItems: { id: string; name: string; stock_quantity: number }[];
    }>("/analytics/dashboard"),

  getDashboardFull: (period?: string, topLimit?: number) =>
    apiFetch<{
      stats: import("@/types").DashboardStats;
      lowStockItems: { id: string; name: string; stock_quantity: number }[];
      revenueData: import("@/types").RevenueDataPoint[];
      topProducts: import("@/types").TopProduct[];
      ordersByStatus: import("@/types").OrderStatusCount[];
      period: string;
    }>(`/analytics/dashboard-full?period=${period || "30d"}&topLimit=${topLimit || 5}`),

  getRevenue: (period?: string) =>
    apiFetch<{ period: string; data: import("@/types").RevenueDataPoint[] }>(
      `/analytics/revenue?period=${period || "30d"}`
    ),

  getTopProducts: (limit?: number) =>
    apiFetch<{ topProducts: import("@/types").TopProduct[] }>(
      `/analytics/top-products?limit=${limit || 10}`
    ),

  getOrdersByStatus: () =>
    apiFetch<{ ordersByStatus: import("@/types").OrderStatusCount[] }>("/analytics/orders-by-status"),

  getRecentOrders: (limit?: number) =>
    apiFetch<{ orders: import("@/types").Order[] }>(`/analytics/recent-orders?limit=${limit || 10}`),

  // Products
  getProducts: (params?: Record<string, string>) => {
    const query = params ? "?" + new URLSearchParams(params).toString() : "";
    return apiFetch<{
      products: import("@/types").Product[];
      pagination: import("@/types").PaginationMeta;
    }>(`/admin/products${query}`);
  },

  createProduct: (data: Partial<import("@/types").Product>) =>
    apiFetch("/admin/products", { method: "POST", body: JSON.stringify(data) }),

  updateProduct: (id: string, data: Partial<import("@/types").Product>) =>
    apiFetch(`/admin/products/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  deleteProduct: (id: string) =>
    apiFetch(`/admin/products/${id}`, { method: "DELETE" }),

  // Categories
  getCategories: () =>
    apiFetch<{ categories: import("@/types").Category[] }>("/admin/categories"),

  createCategory: (data: Partial<import("@/types").Category>) =>
    apiFetch("/admin/categories", { method: "POST", body: JSON.stringify(data) }),

  updateCategory: (id: string, data: Partial<import("@/types").Category>) =>
    apiFetch(`/admin/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  deleteCategory: (id: string) =>
    apiFetch(`/admin/categories/${id}`, { method: "DELETE" }),

  // Orders
  getOrders: (params?: Record<string, string>) => {
    const query = params ? "?" + new URLSearchParams(params).toString() : "";
    return apiFetch<{
      orders: import("@/types").Order[];
      pagination: import("@/types").PaginationMeta;
    }>(`/admin/orders${query}`);
  },

  getOrderById: (id: string) =>
    apiFetch<{ order: import("@/types").Order }>(`/admin/orders/${id}`),

  updateOrderStatus: (id: string, data: { status?: string; payment_status?: string }) =>
    apiFetch(`/admin/orders/${id}/status`, { method: "PUT", body: JSON.stringify(data) }),

  // Users
  getUsers: (params?: Record<string, string>) => {
    const query = params ? "?" + new URLSearchParams(params).toString() : "";
    return apiFetch<{
      users: import("@/types").UserProfile[];
      pagination: import("@/types").PaginationMeta;
    }>(`/admin/users${query}`);
  },

  updateUserRole: (id: string, role: string) =>
    apiFetch(`/admin/users/${id}/role`, { method: "PUT", body: JSON.stringify({ role }) }),
};
