import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:2310/api' });

// Attach token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const login    = (data) => API.post('/auth/login', data);
export const register = (data) => API.post('/auth/register', data);
export const getProfile = ()   => API.get('/auth/profile');

// ─── Invoices ─────────────────────────────────────────────────────────────────
export const getInvoices      = (params) => API.get('/invoices', { params });
export const getInvoiceById   = (id)     => API.get(`/invoices/${id}`);
export const createInvoice    = (data)   => API.post('/invoices', data);
export const updateInvoice    = (id, d)  => API.put(`/invoices/${id}`, d);
export const deleteInvoice    = (id)     => API.delete(`/invoices/${id}`);
export const resendNotification = (id)  => API.post(`/invoices/${id}/resend`);
export const getInvoiceStats  = ()       => API.get('/invoices/stats');

// ─── Products ─────────────────────────────────────────────────────────────────
export const getProducts    = (params) => API.get('/products', { params });
export const createProduct  = (data)   => API.post('/products', data);
export const updateProduct  = (id, d)  => API.put(`/products/${id}`, d);
export const deleteProduct  = (id)     => API.delete(`/products/${id}`);

// ─── Customers ────────────────────────────────────────────────────────────────
export const getCustomers   = (params) => API.get('/customers', { params });
export const createCustomer = (data)   => API.post('/customers', data);
export const updateCustomer = (id, d)  => API.put(`/customers/${id}`, d);
export const deleteCustomer = (id)     => API.delete(`/customers/${id}`);

export default API;
