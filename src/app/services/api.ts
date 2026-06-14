import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';

// Backend API base URL — change this to your backend server URL
// When running XAMPP backend: http://localhost:3001/api
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Create axios instance
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request interceptor — attach JWT token ────────────────────────────────────
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('nc_access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor — handle token refresh ───────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 403 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('nc_refresh_token');
        if (refreshToken) {
          const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
          localStorage.setItem('nc_access_token', data.data.accessToken);
          localStorage.setItem('nc_refresh_token', data.data.refreshToken);
          if (original.headers) original.headers.Authorization = `Bearer ${data.data.accessToken}`;
          return apiClient(original);
        }
      } catch {
        localStorage.removeItem('nc_access_token');
        localStorage.removeItem('nc_refresh_token');
        window.dispatchEvent(new CustomEvent('auth:logout'));
      }
    }
    return Promise.reject(error);
  }
);

// ── API Response type ─────────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: { page: number; limit: number; total: number; pages: number };
}

// ── Helper to extract data ────────────────────────────────────────────────────
const get = async <T>(url: string, params?: Record<string, unknown>): Promise<T> => {
  const { data } = await apiClient.get<ApiResponse<T>>(url, { params });
  return data.data as T;
};

const post = async <T>(url: string, body?: unknown): Promise<T> => {
  const { data } = await apiClient.post<ApiResponse<T>>(url, body);
  return data.data as T;
};

const put = async <T>(url: string, body?: unknown): Promise<T> => {
  const { data } = await apiClient.put<ApiResponse<T>>(url, body);
  return data.data as T;
};

const del = async <T>(url: string): Promise<T> => {
  const { data } = await apiClient.delete<ApiResponse<T>>(url);
  return data.data as T;
};

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: async (email: string, password: string) => {
    const { data } = await apiClient.post<ApiResponse<{ accessToken: string; refreshToken: string; user: unknown }>>('/auth/login', { email, password });
    if (data.data?.accessToken) {
      localStorage.setItem('nc_access_token', data.data.accessToken);
      localStorage.setItem('nc_refresh_token', data.data.refreshToken);
    }
    return data.data;
  },
  register: (body: unknown) => post('/auth/register', body),
  me: () => get('/auth/me'),
  logout: async () => {
    try { await apiClient.post('/auth/logout'); } catch {}
    localStorage.removeItem('nc_access_token');
    localStorage.removeItem('nc_refresh_token');
  },
  changePassword: (body: { current_password: string; new_password: string }) => put('/auth/change-password', body),
};

// ── Rooms ─────────────────────────────────────────────────────────────────────
export const roomsApi = {
  getAll: (params?: Record<string, unknown>) => get<unknown[]>('/rooms', params),
  getOne: (id: string) => get(`/rooms/${id}`),
  create: (body: unknown) => post('/rooms', body),
  update: (id: string, body: unknown) => put(`/rooms/${id}`, body),
  delete: (id: string) => del(`/rooms/${id}`),
  available: (params: { check_in?: string; check_out?: string; type?: string }) => get('/rooms/search/available', params),
};

// ── Guests ────────────────────────────────────────────────────────────────────
export const guestsApi = {
  getAll: (params?: Record<string, unknown>) => get<unknown[]>('/guests', params),
  getOne: (id: string) => get(`/guests/${id}`),
  create: (body: unknown) => post('/guests', body),
  update: (id: string, body: unknown) => put(`/guests/${id}`, body),
  delete: (id: string) => del(`/guests/${id}`),
};

// ── Bookings ──────────────────────────────────────────────────────────────────
export const bookingsApi = {
  getAll: (params?: Record<string, unknown>) => get<unknown[]>('/bookings', params),
  getOne: (id: string) => get(`/bookings/${id}`),
  create: (body: unknown) => post('/bookings', body),
  update: (id: string, body: unknown) => put(`/bookings/${id}`, body),
  delete: (id: string) => del(`/bookings/${id}`),
  checkIn: (id: string) => put(`/bookings/${id}`, { status: 'checked_in' }),
  checkOut: (id: string) => put(`/bookings/${id}`, { status: 'checked_out' }),
};

// ── Orders ────────────────────────────────────────────────────────────────────
export const ordersApi = {
  getAll: (params?: Record<string, unknown>) => get<unknown[]>('/orders', params),
  create: (body: unknown) => post('/orders', body),
  updateStatus: (id: string, status: string, extra?: Record<string, unknown>) =>
    put(`/orders/${id}/status`, { status, ...extra }),
  cancel: (id: string) => del(`/orders/${id}`),
};

// ── Menu ──────────────────────────────────────────────────────────────────────
export const menuApi = {
  getAll: (params?: { type?: string }) => get<unknown[]>('/menu', params),
  create: (body: unknown) => post('/menu', body),
  update: (id: string, body: unknown) => put(`/menu/${id}`, body),
  delete: (id: string) => del(`/menu/${id}`),
};

// ── Inventory ─────────────────────────────────────────────────────────────────
export const inventoryApi = {
  getAll: (params?: Record<string, unknown>) => get<unknown[]>('/inventory', params),
  create: (body: unknown) => post('/inventory', body),
  update: (id: string, body: unknown) => put(`/inventory/${id}`, body),
  delete: (id: string) => del(`/inventory/${id}`),
};

// ── Procurement ───────────────────────────────────────────────────────────────
export const procurementApi = {
  getAll: (params?: Record<string, unknown>) => get<unknown[]>('/procurement', params),
  create: (body: unknown) => post('/procurement', body),
  update: (id: string, body: unknown) => put(`/procurement/${id}`, body),
  delete: (id: string) => del(`/procurement/${id}`),
};

// ── Transactions ──────────────────────────────────────────────────────────────
export const transactionsApi = {
  getAll: (params?: Record<string, unknown>) => get<unknown[]>('/transactions', params),
  create: (body: unknown) => post('/transactions', body),
};

// ── Messages ──────────────────────────────────────────────────────────────────
export const messagesApi = {
  getAll: () => get<unknown[]>('/messages'),
  send: (body: { name: string; email: string; phone?: string; subject: string; message: string }) => post('/messages', body),
  markRead: (id: string) => put(`/messages/${id}/read`, {}),
  reply: (id: string, reply_text: string) => post(`/messages/${id}/reply`, { reply_text }),
  delete: (id: string) => del(`/messages/${id}`),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationsApi = {
  getAll: () => get<unknown[]>('/notifications'),
  create: (body: unknown) => post('/notifications', body),
  delete: (id: string) => del(`/notifications/${id}`),
};

// ── Laundry ───────────────────────────────────────────────────────────────────
export const laundryApi = {
  getAll: (params?: Record<string, unknown>) => get<unknown[]>('/laundry', params),
  create: (body: unknown) => post('/laundry', body),
  update: (id: string, body: unknown) => put(`/laundry/${id}`, body),
  delete: (id: string) => del(`/laundry/${id}`),
};

// ── Recreation ────────────────────────────────────────────────────────────────
export const recreationApi = {
  getAll: () => get<unknown[]>('/recreation'),
  create: (body: unknown) => post('/recreation', body),
  update: (id: string, body: unknown) => put(`/recreation/${id}`, body),
};

// ── Conference ────────────────────────────────────────────────────────────────
export const conferenceApi = {
  halls: { getAll: () => get<unknown[]>('/conference/halls'), update: (id: string, body: unknown) => put(`/conference/halls/${id}`, body) },
  bookings: { getAll: () => get<unknown[]>('/conference/bookings'), create: (body: unknown) => post('/conference/bookings', body), delete: (id: string) => del(`/conference/bookings/${id}`) },
};

// ── Stadium ───────────────────────────────────────────────────────────────────
export const stadiumApi = {
  venues: { getAll: () => get<unknown[]>('/stadium/venues') },
  events: {
    getAll: () => get<unknown[]>('/stadium/events'),
    create: (body: unknown) => post('/stadium/events', body),
    update: (id: string, body: unknown) => put(`/stadium/events/${id}`, body),
    delete: (id: string) => del(`/stadium/events/${id}`),
  },
};

// ── Tours ─────────────────────────────────────────────────────────────────────
export const toursApi = {
  packages: { getAll: () => get<unknown[]>('/tours/packages') },
  bookings: {
    getAll: () => get<unknown[]>('/tours/bookings'),
    create: (body: unknown) => post('/tours/bookings', body),
    update: (id: string, body: unknown) => put(`/tours/bookings/${id}`, body),
    delete: (id: string) => del(`/tours/bookings/${id}`),
  },
};

// ── Supermarket ───────────────────────────────────────────────────────────────
export const supermarketApi = {
  getAll: () => get<unknown[]>('/supermarket'),
  lookup: (barcode: string) => get(`/barcode/lookup/${barcode}`, { context: 'supermarket' }),
  create: (body: unknown) => post('/supermarket', body),
  update: (id: string, body: unknown) => put(`/supermarket/${id}`, body),
  delete: (id: string) => del(`/supermarket/${id}`),
  generateBarcode: () => get('/barcode/generate'),
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const usersApi = {
  getAll: () => get<unknown[]>('/users'),
  create: (body: unknown) => post('/users', body),
  update: (id: string, body: unknown) => put(`/users/${id}`, body),
  delete: (id: string) => del(`/users/${id}`),
};

// ── Reports ───────────────────────────────────────────────────────────────────
export const reportsApi = {
  revenue: (params?: { date_from?: string; date_to?: string }) => get('/reports/revenue', params),
  occupancy: () => get('/reports/occupancy'),
};

// ── Audit ─────────────────────────────────────────────────────────────────────
export const auditApi = {
  getAll: (params?: Record<string, unknown>) => get<unknown[]>('/audit', params),
};

// ── Settings ──────────────────────────────────────────────────────────────────
export const settingsApi = {
  get: () => get<Record<string, string>>('/settings'),
  update: (body: Record<string, string>) => put('/settings', body),
};

// ── PDF ───────────────────────────────────────────────────────────────────────
export const pdfApi = {
  generateReceipt: async (data: unknown): Promise<void> => {
    const response = await apiClient.post('/pdf/receipt', data, { responseType: 'blob' });
    const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'receipt.pdf'; a.click();
    URL.revokeObjectURL(url);
  },
  generateInvoice: async (data: unknown): Promise<void> => {
    const response = await apiClient.post('/pdf/invoice', data, { responseType: 'blob' });
    const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'invoice.pdf'; a.click();
    URL.revokeObjectURL(url);
  },
};

// ── Web Push ──────────────────────────────────────────────────────────────────
export const pushApi = {
  getVapidKey: () => get<{ publicKey: string }>('/push/vapid-key'),
  subscribe: (subscription: PushSubscriptionJSON) => post('/push/subscribe', subscription),
  unsubscribe: () => del('/push/unsubscribe'),
  send: (body: { user_id: string; title: string; body: string }) => post('/push/send', body),
};

// ── WebSocket client ──────────────────────────────────────────────────────────
export class WebSocketClient {
  private ws: WebSocket | null = null;
  private listeners = new Map<string, ((data: unknown) => void)[]>();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  constructor(private url: string = `ws://localhost:3001/ws`) {}

  connect(token?: string): void {
    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log('🔌 WebSocket connected');
        this.reconnectAttempts = 0;
        // Authenticate
        if (token) {
          this.send({ type: 'auth', token });
        }
        this.emit('connected', {});
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          this.emit(message.type, message.payload || message);
          // Also emit 'message' for all events
          this.emit('message', message);
        } catch (e) {
          console.error('WS parse error:', e);
        }
      };

      this.ws.onclose = () => {
        console.log('🔌 WebSocket disconnected');
        this.emit('disconnected', {});
        this.reconnect(token);
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.emit('error', error);
      };
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
    }
  }

  private reconnect(token?: string): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Max reconnect attempts reached. WebSocket offline.');
      return;
    }
    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    setTimeout(() => this.connect(token), delay);
  }

  send(message: Record<string, unknown>): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  joinRoom(room: string): void {
    this.send({ type: 'join_room', room });
  }

  leaveRoom(room: string): void {
    this.send({ type: 'leave_room', room });
  }

  on(event: string, callback: (data: unknown) => void): void {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback: (data: unknown) => void): void {
    const cbs = this.listeners.get(event);
    if (cbs) this.listeners.set(event, cbs.filter(c => c !== callback));
  }

  private emit(event: string, data: unknown): void {
    this.listeners.get(event)?.forEach(cb => cb(data));
  }

  disconnect(): void {
    this.reconnectAttempts = this.maxReconnectAttempts; // Prevent reconnect
    this.ws?.close();
  }

  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

// Singleton WebSocket client
export const wsClient = new WebSocketClient();

// ── Web Push registration ─────────────────────────────────────────────────────
export const registerServiceWorker = async (): Promise<void> => {
  if (!('serviceWorker' in navigator)) {
    console.log('Service workers not supported');
    return;
  }
  try {
    const registration = await navigator.serviceWorker.register('/sw.js');
    console.log('✅ Service worker registered');

    // Get VAPID public key from backend
    const { publicKey } = await pushApi.getVapidKey();
    if (!publicKey) return;

    // Subscribe to push
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });

    // Send subscription to backend
    await pushApi.subscribe(subscription.toJSON());
    console.log('✅ Push notifications enabled');
  } catch (error) {
    console.error('Service worker registration failed:', error);
  }
};

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  return new Uint8Array(Array.from(rawData, c => c.charCodeAt(0)));
}

// ── Master data APIs ──────────────────────────────────────────────────────────
export const masterDataApi = {
  categories: {
    getAll: () => get<unknown[]>('/categories'),
    create: (body: unknown) => post('/categories', body),
    update: (id: string, body: unknown) => put(`/categories/${id}`, body),
    delete: (id: string) => del(`/categories/${id}`),
  },
  units: {
    getAll: () => get<unknown[]>('/units'),
    create: (body: unknown) => post('/units', body),
    update: (id: string, body: unknown) => put(`/units/${id}`, body),
    delete: (id: string) => del(`/units/${id}`),
  },
  suppliers: {
    getAll: () => get<unknown[]>('/suppliers'),
    create: (body: unknown) => post('/suppliers', body),
    update: (id: string, body: unknown) => put(`/suppliers/${id}`, body),
    delete: (id: string) => del(`/suppliers/${id}`),
  },
  departments: {
    getAll: () => get<unknown[]>('/departments'),
    create: (body: unknown) => post('/departments', body),
    update: (id: string, body: unknown) => put(`/departments/${id}`, body),
    delete: (id: string) => del(`/departments/${id}`),
  },
};

export default apiClient;
