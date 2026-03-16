import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
})

console.log(api);
// ── Attach Bearer token on every request ────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ── Handle 401 Unauthorized globally ────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.replace('/login')
    }
    return Promise.reject(error)
  }
)

// ════════════════════════════════════════════════════════
// AUTH
// ════════════════════════════════════════════════════════
export const authAPI = {
  register: (data)  => api.post('/register', data),
  login:    (data)  => api.post('/login', data),
  logout:   ()      => api.post('/logout'),
  me:       ()      => api.get('/me'),
}

// ════════════════════════════════════════════════════════
// PUBLIC — CATEGORIES
// ════════════════════════════════════════════════════════
export const categoryAPI = {
  getAll: () => api.get('/categories'),
}

// ════════════════════════════════════════════════════════
// PUBLIC — PRODUCTS
// ════════════════════════════════════════════════════════
export const productAPI = {
  getAll:  (params) => api.get('/products', { params }),
  getOne:  (slug)   => api.get(`/products/${slug}`),
}

// ════════════════════════════════════════════════════════
// CART (auth required)
// ════════════════════════════════════════════════════════
export const cartAPI = {
  get:    ()                     => api.get('/cart'),
  add:    (product_id, quantity) => api.post('/cart', { product_id, quantity }),
  update: (id, quantity)         => api.put(`/cart/${id}`, { quantity }),
  remove: (id)                   => api.delete(`/cart/${id}`),
}

// ════════════════════════════════════════════════════════
// ORDERS (auth required)
// ════════════════════════════════════════════════════════
export const orderAPI = {
  place:  (data) => api.post('/orders', data),
  getAll: ()     => api.get('/orders'),
  getOne: (id)   => api.get(`/orders/${id}`),
}

// ════════════════════════════════════════════════════════
// ADMIN
// ════════════════════════════════════════════════════════
export const adminAPI = {
  // Dashboard
  stats: () => api.get('/admin/dashboard/stats'),

  // Categories
  getCategories:    ()          => api.get('/admin/categories'),
  createCategory:   (formData)  => api.post('/admin/categories', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateCategory:   (id, formData) => api.post(`/admin/categories/${id}?_method=PUT`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteCategory:   (id)        => api.delete(`/admin/categories/${id}`),

  // Products
  getProducts:    (params)      => api.get('/admin/products', { params }),
  createProduct:  (formData)    => api.post('/admin/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateProduct:  (id, formData) => api.post(`/admin/products/${id}?_method=PUT`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteProduct:  (id)          => api.delete(`/admin/products/${id}`),

  // Orders
  getOrders:         (params)   => api.get('/admin/orders', { params }),
  getOrder:          (id)       => api.get(`/admin/orders/${id}`),
  updateOrderStatus: (id, status) => api.patch(`/admin/orders/${id}/status`, { status }),
}

export default api