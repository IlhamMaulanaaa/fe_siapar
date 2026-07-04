import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/admin/login'
    }
    return Promise.reject(error)
  }
)

export const authService = {
  login: (data) => api.post('/auth/login', data)
}

export const buildingService = {
  getAll: () => api.get('/buildings'),
  getById: (id) => api.get(`/buildings/${id}`),
  create: (data) => api.post('/buildings', data),
  update: (id, data) => api.put(`/buildings/${id}`, data),
  delete: (id) => api.delete(`/buildings/${id}`),
  getApars: (id) => api.get(`/buildings/${id}/apars`)
}

export const floorService = {
  getByBuilding: (buildingId) => api.get(`/buildings/${buildingId}/floors`),
  create: (data) => api.post('/floors', data),
  update: (id, data) => api.put(`/floors/${id}`, data),
  delete: (id) => api.delete(`/floors/${id}`)
}

export const aparPointService = {
  getByFloor: (floorId) => api.get(`/floors/${floorId}/points`),
  create: (data) => api.post('/apar-points', data),
  update: (id, data) => api.put(`/apar-points/${id}`, data),
  delete: (id) => api.delete(`/apar-points/${id}`)
}

export const aparService = {
  getAll: () => api.get('/apars'),
  getByCode: (code) => api.get(`/apars/${code}`),
  create: (data) => api.post('/apars', data),
  update: (id, data) => api.put(`/apars/${id}`, data),
  delete: (id) => api.delete(`/apars/${id}`)
}

export const inspectionService = {
  create: (data) => api.post('/inspections', data),
  getByApar: (id) => api.get(`/apars/${id}/inspections`)
}

export const damageReportService = {
  create: (formData) => api.post('/damage-reports', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAll: () => api.get('/damage-reports'),
  updateStatus: (id, status, handlerId) => {
    const params = { status }
    if (handlerId !== null && handlerId !== undefined) {
      params.handlerId = handlerId
    }
    return api.patch(`/damage-reports/${id}/status`, null, { params })
  },
  delete: (id) => api.delete(`/damage-reports/${id}`)
}

export const dashboardService = {
  getSummary: () => api.get('/dashboard/summary'),
  getRiskAnalysis: () => api.get('/dashboard/risk-analysis')
}

export const educationService = {
  getArticles: (category) => api.get('/education', { params: { category } })
}

export const evacuationService = {
  getSimulations: (context) => api.get('/evacuation-simulations', { params: { context } })
}

export default api
