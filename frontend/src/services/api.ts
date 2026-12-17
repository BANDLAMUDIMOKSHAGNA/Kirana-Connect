/**
 * Kirana Connect Unified API Client.
 * Communicates with the FastAPI backend (http://127.0.0.1:8000)
 * with transparent fallback to local mock data if the backend is starting or offline.
 */
import { Shop } from '../types/shop';
import { Product } from '../types/product';
import { Order } from '../types/order';
import { SHOPS, PRODUCTS_BY_SHOP, INITIAL_ORDERS } from './mockData';

const BASE_URL = typeof window !== 'undefined'
  ? '/backend-api'
  : (process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, '') : 'http://127.0.0.1:8000');

function getAuthToken(endpoint: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const adminToken = localStorage.getItem('kc_admin_token');
    const shopToken = localStorage.getItem('kc_shopkeeper_token');
    const custToken = localStorage.getItem('kirana_auth_token');

    if (
      endpoint.startsWith('/admin') ||
      endpoint.startsWith('/catalog/admin') ||
      endpoint.startsWith('/catalog/custom-requests/') ||
      (endpoint === '/orders' || endpoint.startsWith('/orders?'))
    ) {
      return adminToken || shopToken || custToken;
    }
    if (
      endpoint.startsWith('/inventory') ||
      endpoint.startsWith('/products') ||
      endpoint.startsWith('/shops') ||
      endpoint.startsWith('/orders/shop') ||
      endpoint.includes('/status') ||
      endpoint.startsWith('/catalog/custom-request')
    ) {
      return shopToken || adminToken || custToken;
    }
    return custToken || shopToken || adminToken;
  } catch {
    return null;
  }
}

async function safeFetch<T>(endpoint: string, options?: RequestInit, fallbackData?: T): Promise<T> {
  try {
    const token = getAuthToken(endpoint);
    const authHeader: Record<string, string> = token && !token.startsWith('mock_token_')
      ? { Authorization: `Bearer ${token}` }
      : {};

    const res = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...authHeader,
        ...(options?.headers || {})
      },
      signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) {
      const errorText = await res.text();
      let errorJson: any = null;
      try {
        errorJson = JSON.parse(errorText);
      } catch {
        // ignore
      }
      const message = errorJson?.detail || `HTTP error ${res.status}: ${res.statusText}`;
      const error: any = new Error(message);
      error.status = res.status;
      error.data = errorJson;
      throw error;
    }
    return await res.json();
  } catch (err: any) {
    if (fallbackData !== undefined) {
      return fallbackData;
    }
    throw err;
  }
}

export const api = {
  // Shops
  async getShops(town?: string): Promise<Shop[]> {
    const endpoint = town ? `/shops?town=${encodeURIComponent(town)}` : '/shops';
    const fallback = town ? SHOPS.filter(s => s.address.toLowerCase().includes(town.toLowerCase())) : SHOPS;
    
    try {
      const data = await safeFetch<any[]>(endpoint, undefined, null);
      if (data && Array.isArray(data)) {
        return data.map(s => ({
          id: s.id.replace('_', '-'),
          name: s.name,
          ownerName: s.owner_name,
          phone: s.phone,
          town: s.town || 'Hyderabad',
          address: s.address,
          distance: s.distance_km || 1.2,
          distanceText: `${s.distance_km || 1.2} km`,
          deliveryTime: '20-30 mins',
          rating: s.rating,
          ratingCount: s.total_reviews || 100,
          status: (s.is_open ? 'Open' : 'Closed') as 'Open' | 'Closed',
          minOrder: 100,
          deliveryFee: 25,
          freeDeliveryAbove: 500,
          image: s.image_url,
          approved: s.status === 'approved',
          description: s.address,
          latitude: s.latitude,
          longitude: s.longitude
        }));
      }
    } catch {
      // fallback
    }
    return fallback;
  },

  async getShop(shopId: string): Promise<Shop | null> {
    const normId = shopId.replace('-', '_');
    const fallback = SHOPS.find(s => s.id === shopId) || null;
    try {
      const s = await safeFetch<any>(`/shops/${normId}`, undefined, null);
      if (s) {
        return {
          id: s.id.replace('_', '-'),
          name: s.name,
          ownerName: s.owner_name,
          phone: s.phone,
          town: s.town || 'Hyderabad',
          address: s.address,
          distance: s.distance_km || 1.2,
          distanceText: `${s.distance_km || 1.2} km`,
          deliveryTime: '20-30 mins',
          rating: s.rating,
          ratingCount: s.total_reviews || 100,
          status: (s.is_open ? 'Open' : 'Closed') as 'Open' | 'Closed',
          minOrder: 100,
          deliveryFee: 25,
          freeDeliveryAbove: 500,
          image: s.image_url,
          approved: s.status === 'approved',
          description: s.address,
          latitude: s.latitude,
          longitude: s.longitude
        };
      }
    } catch {
      // fallback
    }
    return fallback;
  },

  async updateShop(shopId: string, updates: any): Promise<any> {
    const normId = shopId.replace('-', '_');
    return safeFetch(`/shops/${normId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  },

  async getShopMetrics(shopId: string): Promise<any> {
    const normId = shopId.replace('-', '_');
    return safeFetch(`/shops/${normId}/metrics`, undefined, {
      total_products: 48,
      available_products: 44,
      low_stock_products: 3,
      out_of_stock_products: 1,
      new_orders: 4,
      pending_orders: 2,
      completed_orders: 142,
      total_revenue: 38450
    });
  },

  // Products
  async getProductsByShop(shopId: string, category?: string): Promise<Product[]> {
    const normId = shopId.replace('-', '_');
    const endpoint = category 
      ? `/products/${normId}?category=${encodeURIComponent(category)}` 
      : `/products/${normId}`;
    const fallbackList = PRODUCTS_BY_SHOP[shopId] || PRODUCTS_BY_SHOP['shop-01'] || [];
    const fallback = category ? fallbackList.filter(p => p.category === category) : fallbackList;

    try {
      const data = await safeFetch<any[]>(endpoint, undefined, null);
      if (data && Array.isArray(data)) {
        return data.map(p => ({
          id: p.id,
          shopId: shopId,
          name: p.name,
          nameTe: p.name_te || '',
          nameHi: p.name_hi || '',
          category: p.category,
          price: p.price,
          mrp: Math.round(p.price * 1.15),
          unit: p.unit,
          stock: p.stock_quantity,
          inStock: p.is_available,
          image: p.image_url,
          description: p.name,
          tags: p.tags || []
        }));
      }
    } catch {
      // fallback
    }
    return fallback;
  },

  async createProduct(productData: any): Promise<Product> {
    return safeFetch<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(productData)
    });
  },

  async updateProduct(productId: string, updates: any): Promise<Product> {
    return safeFetch<Product>(`/products/${productId}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  },

  async deleteProduct(productId: string): Promise<any> {
    return safeFetch(`/products/${productId}`, {
      method: 'DELETE'
    });
  },

  // Cart Calculation
  async calculateCart(shopId: string, items: { product_id: string; quantity: number }[]): Promise<any> {
    const normId = shopId.replace('-', '_');
    return safeFetch('/cart/calculate', {
      method: 'POST',
      body: JSON.stringify({ shop_id: normId, items })
    });
  },

  // Orders
  async placeOrder(orderPayload: any): Promise<Order> {
    return safeFetch<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(orderPayload)
    });
  },

  async getOrder(orderId: string): Promise<Order | null> {
    const fallback = INITIAL_ORDERS.find(o => o.id === orderId) || null;
    return safeFetch<Order>(`/orders/${orderId}`, undefined, fallback);
  },

  async getOrdersForShop(shopId: string): Promise<Order[]> {
    const normId = shopId.replace('-', '_');
    const fallback = INITIAL_ORDERS.filter(o => o.shopId === shopId || o.shopId === normId);
    return safeFetch<Order[]>(`/orders/shop/${normId}`, undefined, fallback);
  },

  async getAllOrders(): Promise<Order[]> {
    return safeFetch<Order[]>('/orders', undefined, INITIAL_ORDERS);
  },

  async getMyOrders(): Promise<Order[]> {
    return safeFetch<Order[]>('/orders/my', undefined, INITIAL_ORDERS);
  },

  async updateOrderStatus(orderId: string, status: string, note?: string): Promise<Order> {
    return safeFetch<Order>(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note })
    });
  },

  // Customer Authentication & Switch User
  async customerLogin(phoneOrEmail: string, password: string): Promise<any> {
    return safeFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone_or_email: phoneOrEmail, password })
    });
  },

  async customerRegister(payload: {
    name: string;
    phone: string;
    email?: string;
    password: string;
    address?: string;
    town?: string;
  }): Promise<any> {
    return safeFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        ...payload,
        role: 'customer'
      })
    });
  },

  async getCustomers(): Promise<any[]> {
    const fallback = [
      {
        id: 'cust_1',
        name: 'Rahul Sharma',
        phone: '9876543210',
        email: 'rahul@gmail.com',
        role: 'customer',
        address: 'Plot 42, Silicon Valley, Madhapur, Hyderabad',
        town: 'Madhapur, Hyderabad'
      },
      {
        id: 'cust_2',
        name: 'Priya Reddy',
        phone: '9849098490',
        email: 'priya.reddy@gmail.com',
        role: 'customer',
        address: 'Flat 302, Green Towers, Road No 36, Jubilee Hills, Hyderabad',
        town: 'Jubilee Hills, Hyderabad'
      },
      {
        id: 'cust_3',
        name: 'Srinivas Rao',
        phone: '9866011223',
        email: 'srinivas.rao@gmail.com',
        role: 'customer',
        address: 'Door 12-4, 4th Line, Arundelpet, Guntur',
        town: 'Arundelpet, Guntur'
      }
    ];
    return safeFetch<any[]>('/auth/customers', undefined, fallback);
  },

  async getCustomerProfile(userId: string): Promise<any> {
    return safeFetch(`/auth/me/${userId}`);
  },

  // Authentication
  async shopkeeperLogin(email: string, password: string, rememberMe: boolean = false): Promise<any> {
    try {
      return await safeFetch('/auth/shopkeeper/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password, remember_me: rememberMe })
      });
    } catch (err: any) {
      if (err?.status === 401 || err?.status === 403 || err?.message?.toLowerCase().includes('pending') || err?.message?.toLowerCase().includes('customer')) {
        throw err;
      }
      const cleanIdent = email.trim().toLowerCase();
      if ((cleanIdent === 'venkat@srilakshmi.in' || cleanIdent.includes('9848012345') || cleanIdent.includes('9848011223')) && password === 'password123') {
        return {
          access_token: 'mock_token_shop_owner_1',
          token_type: 'bearer',
          user: { id: 'shop_owner_1', name: 'K. Venkatesh Rao', email: 'venkat@srilakshmi.in', phone: '9848012345', role: 'shopkeeper', address: 'Main Road, Madhapur, Hyderabad', town: 'Madhapur, Hyderabad', created_at: '2026-01-01T00:00:00Z' },
          shop: { id: 'shop_1', name: 'Sri Lakshmi Super Bazaar', status: 'approved' }
        };
      }
      if ((cleanIdent === 'ramesh@balaji.in' || cleanIdent.includes('9440156789') || cleanIdent.includes('9848022334')) && password === 'password123') {
        return {
          access_token: 'mock_token_shop_owner_2',
          token_type: 'bearer',
          user: { id: 'shop_owner_2', name: 'Ramesh Patel', email: 'ramesh@balaji.in', phone: '9440156789', role: 'shopkeeper', address: 'Near Hanuman Temple, Jubilee Hills, Hyderabad', town: 'Jubilee Hills, Hyderabad', created_at: '2026-02-01T00:00:00Z' },
          shop: { id: 'shop_2', name: 'Balaji General Stores', status: 'approved' }
        };
      }
      if ((cleanIdent === 'sairam@kirana.in' || cleanIdent.includes('9988223344') || cleanIdent.includes('9848033445')) && password === 'password123') {
        return {
          access_token: 'mock_token_shop_owner_3',
          token_type: 'bearer',
          user: { id: 'shop_owner_3', name: 'M. Satyanarayana', email: 'sairam@kirana.in', phone: '9988223344', role: 'shopkeeper', address: 'Beside Market Yard, Kothapet, Guntur', town: 'Guntur', created_at: '2026-01-15T00:00:00Z' },
          shop: { id: 'shop_3', name: 'Sai Ram Kirana', status: 'approved' }
        };
      }
      throw err;
    }
  },

  async shopkeeperRegister(payload: {
    owner_name: string;
    shop_name: string;
    email: string;
    phone: string;
    password: string;
    address: string;
    city: string;
    category: string;
  }): Promise<any> {
    return safeFetch('/auth/shopkeeper/register', {
      method: 'POST',
      body: JSON.stringify({
        ...payload,
        shop_address: payload.address,
        shop_category: payload.category
      })
    });
  },

  async adminLogin(email: string, password: string): Promise<any> {
    try {
      return await safeFetch('/auth/admin/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password })
      });
    } catch (err: any) {
      if (err?.status === 401 || err?.status === 403) throw err;
      const clean = email.trim().toLowerCase();
      if ((clean === 'admin@kiranaconnect.in' || clean === '9000000000') && password === 'admin123') {
        return {
          access_token: 'mock_token_admin_1',
          token_type: 'bearer',
          user: {
            id: 'admin_1',
            name: 'Kirana Connect Admin',
            email: 'admin@kiranaconnect.in',
            phone: '9000000000',
            role: 'admin',
            address: 'Kirana Connect Central HQ, Hyderabad',
            town: 'Central HQ'
          }
        };
      }
      throw err;
    }
  },

  async forgotPassword(emailOrPhone: string): Promise<any> {
    return safeFetch('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email_or_phone: emailOrPhone })
    });
  },

  async resetPassword(token: string, newPassword: string): Promise<any> {
    return safeFetch('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, new_password: newPassword })
    });
  },

  // Admin Governance
  async getAdminMetrics(): Promise<any> {
    return safeFetch('/admin/metrics', undefined, {
      platform_gmv: 48950,
      total_orders: 128,
      delivered_orders: 115,
      total_shops: 3,
      approved_shops: 2,
      pending_shops: 1,
      total_customers: 210,
      total_products: 48
    });
  },

  async getAdminShops(): Promise<any[]> {
    return safeFetch<any[]>('/admin/shops', undefined, [
      { id: 'shop_1', name: 'Sri Lakshmi Super Bazaar', owner_name: 'K. Venkatesh Rao', phone: '9848012345', status: 'approved', total_orders: 142 },
      { id: 'shop_2', name: 'Balaji Kirana & General Store', owner_name: 'Ramesh Balaji', phone: '9440156789', status: 'pending', total_orders: 0 },
      { id: 'shop_3', name: 'Annapurna Daily Provisions', owner_name: 'S. Ramanathan', phone: '9989012345', status: 'approved', total_orders: 64 }
    ]);
  },

  async updateAdminShopStatus(shopId: string, status: string): Promise<any> {
    return safeFetch(`/admin/shops/${shopId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  },

  async getAdminUsers(): Promise<any[]> {
    return safeFetch<any[]>('/admin/users', undefined, [
      { id: 'usr_cust_1', name: 'Rahul Sharma', email: 'rahul@gmail.com', phone: '9876543210', role: 'customer' },
      { id: 'usr_shop_1', name: 'K. Venkatesh Rao', email: 'venkat@srilakshmi.in', phone: '9848012345', role: 'shopkeeper', shop_id: 'shop_1' },
      { id: 'usr_shop_2', name: 'Ramesh Balaji', email: 'ramesh@balaji.in', phone: '9440156789', role: 'shopkeeper', shop_id: 'shop_2' }
    ]);
  },

  async resolveComplaint(complaintId: string, resolution: string): Promise<any> {
    return safeFetch(`/admin/complaints/${complaintId}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ resolution })
    });
  },

  // Voice & Wispr Flow
  async getVoiceProviders(): Promise<any> {
    return safeFetch('/voice/providers', undefined, {
      providers: [],
      recommended: 'browser-native'
    });
  },

  async transcribeAudio(audioBase64: string, language: string = 'auto', shopId: string = 'shop_1'): Promise<any> {
    return safeFetch('/voice/transcribe', {
      method: 'POST',
      body: JSON.stringify({
        audio_base64: audioBase64,
        language,
        shop_id: shopId.replace('-', '_')
      })
    });
  },

  // -------------------------------------------------------------
  // Master Product Catalogue APIs
  // -------------------------------------------------------------
  async getCategories(): Promise<any[]> {
    return safeFetch<any[]>('/catalog/categories', undefined, []);
  },

  async getBrands(): Promise<any[]> {
    return safeFetch<any[]>('/catalog/brands', undefined, []);
  },

  async getMasterProducts(params?: {
    query?: string;
    category_id?: string;
    brand_id?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<{ total: number; page: number; limit: number; products: any[] }> {
    const q = new URLSearchParams();
    if (params?.query) q.append('query', params.query);
    if (params?.category_id) q.append('category_id', params.category_id);
    if (params?.brand_id) q.append('brand_id', params.brand_id);
    if (params?.status) q.append('status', params.status);
    if (params?.page) q.append('page', params.page.toString());
    if (params?.limit) q.append('limit', params.limit.toString());

    const url = `/catalog/products?${q.toString()}`;
    return safeFetch(url, undefined, { total: 0, page: 1, limit: 50, products: [] });
  },

  async getMasterProduct(id: string): Promise<any> {
    return safeFetch(`/catalog/products/${id}`);
  },

  async createMasterProduct(data: any): Promise<any> {
    return safeFetch('/catalog/admin/products', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async updateMasterProduct(id: string, updates: any): Promise<any> {
    return safeFetch(`/catalog/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  },

  async deleteMasterProduct(id: string): Promise<any> {
    return safeFetch(`/catalog/admin/products/${id}`, {
      method: 'DELETE'
    });
  },

  getSampleCSVUrl(): string {
    return `${BASE_URL}/catalog/admin/sample-csv`;
  },

  getExportCSVUrl(): string {
    return `${BASE_URL}/catalog/admin/export-csv`;
  },

  async importCatalogCSV(file: File, commit: boolean = false): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    const token = getAuthToken('/catalog/admin/import-csv');
    const headers: Record<string, string> = token && !token.startsWith('mock_token_')
      ? { Authorization: `Bearer ${token}` }
      : {};
    const res = await fetch(`${BASE_URL}/catalog/admin/import-csv?commit=${commit}`, {
      method: 'POST',
      headers,
      body: formData
    });
    if (!res.ok) {
      throw new Error(`CSV import failed with HTTP ${res.status}`);
    }
    return res.json();
  },

  // -------------------------------------------------------------
  // Shop Inventory Management APIs
  // -------------------------------------------------------------
  async getShopInventory(shopId: string, category?: string): Promise<any[]> {
    const normId = shopId.replace('-', '_');
    const url = category
      ? `/inventory/${normId}?category=${encodeURIComponent(category)}`
      : `/inventory/${normId}`;
    return safeFetch<any[]>(url, undefined, []);
  },

  async addShopInventory(shopId: string, payload: {
    master_product_id: string;
    variant_id: string;
    price: number;
    stock_quantity: number;
    is_available?: boolean;
    discount_percent?: number;
    custom_image_url?: string;
  }): Promise<any> {
    const normId = shopId.replace('-', '_');
    return safeFetch(`/inventory/${normId}/select`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async updateShopInventory(inventoryId: string, updates: {
    price?: number;
    stock_quantity?: number;
    is_available?: boolean;
    discount_percent?: number;
    custom_image_url?: string;
  }): Promise<any> {
    return safeFetch(`/inventory/${inventoryId}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  },

  async deleteShopInventory(inventoryId: string): Promise<any> {
    return safeFetch(`/inventory/${inventoryId}`, {
      method: 'DELETE'
    });
  },

  // -------------------------------------------------------------
  // Custom Product Submissions & Reviews
  // -------------------------------------------------------------
  async submitCustomProduct(data: {
    shop_id: string;
    product_name: string;
    category: string;
    subcategory?: string;
    brand?: string;
    unit: string;
    suggested_price: number;
    notes?: string;
  }): Promise<any> {
    return safeFetch('/catalog/custom-request', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async getCustomProductRequests(status?: string): Promise<any[]> {
    const url = status ? `/catalog/custom-requests?status=${status}` : '/catalog/custom-requests';
    return safeFetch<any[]>(url, undefined, []);
  },

  async reviewCustomProduct(reqId: string, status: 'approved' | 'rejected'): Promise<any> {
    return safeFetch(`/catalog/custom-requests/${reqId}?status=${status}`, {
      method: 'PATCH'
    });
  }
};
