// Users API (for admin manage customers)
export const usersAPI = {
  getUsers: (params = {}) => api.get('/users/', { params }),
  getUser: (id) => api.get(`/users/${id}/`),
  deleteUser: (id) => api.delete(`/users/${id}/`),
  updateUser: (id, userData) => api.put(`/users/${id}/`, userData),
};
import axios from 'axios'
import toast from 'react-hot-toast'

// Create axios instance
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  withCredentials: true, // allow sending cookies for session-auth backends
})

// Request interceptor to add auth token
// Helper to read CSRF cookie (e.g., Django 'csrftoken')
const getCookie = (name) => {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop().split(';').shift()
}

api.interceptors.request.use(
  (config) => {
    // Bearer token (JWT) if present
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    const method = (config.method || 'get').toLowerCase()
    const needsCsrf = ['post', 'put', 'patch', 'delete'].includes(method)
    if (needsCsrf) {
      const csrf = getCookie('csrftoken') || getCookie('csrf_token')
      if (csrf) {
        config.headers['X-CSRFToken'] = csrf
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    
    const status = error.response?.status
    const contentType = error.response?.headers?.['content-type'] || ''
    const shouldAttemptRefresh = (status === 401 || status === 403) && !originalRequest._retry

    // If unauthorized, first try alternate auth scheme 'JWT ' or 'Token ' before refresh
    if ((status === 401 || status === 403) && !originalRequest._altTried) {
      const token = localStorage.getItem('access_token')
      if (token) {
        try {
          originalRequest._altTried = true
          originalRequest.headers = originalRequest.headers || {}
          originalRequest.headers.Authorization = `JWT ${token}`
          return api(originalRequest)
        } catch (e) {
          // fall through to refresh logic
        }
        try {
          originalRequest.headers = originalRequest.headers || {}
          originalRequest.headers.Authorization = `Token ${token}`
          return api(originalRequest)
        } catch (e2) {
          // fall through to refresh logic
        }
      }
    }

    if (shouldAttemptRefresh) {
      originalRequest._retry = true
      
      try {
        const refreshToken = localStorage.getItem('refresh_token')
        if (refreshToken) {
          let response
          const candidates = [
            '/api/auth/token/refresh/',
            '/api/token/refresh/',
            '/api/auth/refresh/',
            '/api/jwt/refresh/',
          ]
          let lastErr
          for (const url of candidates) {
            try {
              response = await axios.post(url, { refresh: refreshToken })
              if (response && response.status >= 200 && response.status < 300) break
            } catch (e) {
              lastErr = e
              response = undefined
            }
          }
          if (!response) throw lastErr || new Error('Refresh failed')
          
          const { access } = response.data
          localStorage.setItem('access_token', access)
          
          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${access}`
          return api(originalRequest)
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    // If server returned HTML (likely an auth redirect page), force re-login
    if (typeof contentType === 'string' && contentType.includes('text/html')) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      window.location.href = '/login'
      return Promise.reject(error)
    }
    
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  register: (userData) => api.post('/auth/register/', userData),
  getProfile: () => api.get('/auth/profile/'),
  refreshToken: (refreshToken) => api.post('/auth/token/refresh/', { refresh: refreshToken }),
}

// Product API
export const productAPI = {
  getPublicProducts: (params = {}) => api.get('/public/products/', { params }),
  getProducts: (params = {}) => api.get('/products/', { params }),
  getProduct: (id) => api.get(`/products/${id}/`),
  createProduct: (productData) => {
    // If productData is already FormData, use it directly
    if (productData instanceof FormData) {
      return api.post('/products/', productData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
    }
    
    // Otherwise, create FormData
    const formData = new FormData()
    Object.keys(productData).forEach(key => {
      if (productData[key] !== null && productData[key] !== undefined) {
        formData.append(key, productData[key])
      }
    })
    return api.post('/products/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  updateProduct: (id, productData) => {
    // If productData is already FormData, use it directly
    if (productData instanceof FormData) {
      return api.put(`/products/${id}/`, productData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
    }
    
    // Otherwise, create FormData
    const formData = new FormData()
    Object.keys(productData).forEach(key => {
      if (productData[key] !== null && productData[key] !== undefined) {
        formData.append(key, productData[key])
      }
    })
    return api.put(`/products/${id}/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  deleteProduct: (id) => api.delete(`/products/${id}/`),
  getCategories: () => api.get('/products/categories/'),
}

// Customer API
export const customerAPI = {
  getCustomers: (params = {}) => api.get('/customers/', { params }),
  getCustomer: (id) => api.get(`/customers/${id}/`),
  createCustomer: (customerData) => api.post('/customers/', customerData),
  updateCustomer: (id, customerData) => api.put(`/customers/${id}/`, customerData),
  deleteCustomer: (id) => api.delete(`/customers/${id}/`),
}

// Bill API
export const billAPI = {
  getBills: (params = {}) => api.get('/bills/', { params }),
  getBill: (id) => api.get(`/bills/${id}/`),
  createBill: (billData) => api.post('/bills/', billData),
  updateBill: (id, billData) => api.put(`/bills/${id}/`, billData),
  deleteBill: (id) => api.delete(`/bills/${id}/`),
  getDashboardStats: () => api.get('/dashboard/stats/'),
  getRecentActivity: () => api.get('/dashboard/recent-activity/'),
}

export default api

