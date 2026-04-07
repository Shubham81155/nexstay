import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Auth Services
export const authService = {
  login: (username, password) => 
    apiClient.post('/auth/login', { username, password }),
  logout: () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
  }
}

// Customer Services
export const customerService = {
  getAll: () => apiClient.get('/customers/'),
  getById: (id) => apiClient.get(`/customers/${id}`),
  create: (data) => apiClient.post('/customers/', data),
  update: (id, data) => apiClient.put(`/customers/${id}`, data),
  delete: (id) => apiClient.delete(`/customers/${id}`)
}

// Room Services
export const roomService = {
  getAll: () => apiClient.get('/rooms/'),
  getAvailable: () => apiClient.get('/rooms/available'),
  getById: (id) => apiClient.get(`/rooms/${id}`),
  create: (data) => apiClient.post('/rooms/', data),
  update: (id, data) => apiClient.put(`/rooms/${id}`, data),
  delete: (id) => apiClient.delete(`/rooms/${id}`)
}

// Booking Services
export const bookingService = {
  getAll: () => apiClient.get('/bookings/'),
  getById: (id) => apiClient.get(`/bookings/${id}`),
  create: (data) => apiClient.post('/bookings/', data),
  update: (id, data) => apiClient.put(`/bookings/${id}`, data),
  delete: (id) => apiClient.delete(`/bookings/${id}`),
  checkout: (id) => apiClient.post(`/bookings/${id}/checkout`)
}

// Payment Services
export const paymentService = {
  getAll: () => apiClient.get('/payments/'),
  getById: (id) => apiClient.get(`/payments/${id}`),
  create: (data) => apiClient.post('/payments/', data),
  delete: (id) => apiClient.delete(`/payments/${id}`)
}

// Service Services
export const serviceService = {
  getAll: () => apiClient.get('/services/'),
  getById: (id) => apiClient.get(`/services/${id}`),
  create: (data) => apiClient.post('/services/', data),
  update: (id, data) => apiClient.put(`/services/${id}`, data),
  delete: (id) => apiClient.delete(`/services/${id}`)
}

// Service Usage Services
export const serviceUsageService = {
  getAll: () => apiClient.get('/service-usage/'),
  getByBookingId: (bookingId) => apiClient.get(`/service-usage/booking/${bookingId}`),
  create: (data) => apiClient.post('/service-usage/', data),
  delete: (id) => apiClient.delete(`/service-usage/${id}`)
}

// Staff Services
export const staffService = {
  getAll: () => apiClient.get('/staff/'),
  getById: (id) => apiClient.get(`/staff/${id}`),
  create: (data) => apiClient.post('/staff/', data),
  update: (id, data) => apiClient.put(`/staff/${id}`, data),
  delete: (id) => apiClient.delete(`/staff/${id}`)
}

// Report Services
export const reportService = {
  getDashboardStats: () => apiClient.get('/reports/dashboard-stats'),
  getBookingsReport: (startDate, endDate) => 
    apiClient.get('/reports/bookings', { params: { start_date: startDate, end_date: endDate } }),
  getRevenueReport: (startDate, endDate) => 
    apiClient.get('/reports/revenue', { params: { start_date: startDate, end_date: endDate } }),
  getOccupancyReport: () => apiClient.get('/reports/occupancy'),
  getServicesReport: () => apiClient.get('/reports/services')
}

export default apiClient
