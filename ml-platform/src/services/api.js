import axios from 'axios'

const api = axios.create({
  baseURL: 'https://neuralflow-nagj.onrender.com',
  timeout: 120000,
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('nf_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('nf_token')
      localStorage.removeItem('nf_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authService = {
  login: (email, password) => api.post('/api/auth/login', { email, password }),
  register: (name, email, password) => api.post('/api/auth/register', { name, email, password }),
  me: () => api.get('/api/auth/me'),
}

export const datasetService = {
  upload: (file, onProgress) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/api/datasets/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: e => onProgress?.(Math.round((e.loaded * 100) / e.total)),
    })
  },
  preview: (id) => api.get(`/api/datasets/${id}/preview`),
  list: () => api.get('/api/datasets/'),
  delete: (id) => api.delete(`/api/datasets/${id}`),
}

export const experimentService = {
  run: (payload) => api.post('/api/experiments/run', payload),
  results: (id) => api.get(`/api/experiments/${id}/results`),
  history: () => api.get('/api/experiments/history'),
  delete: (id) => api.delete(`/api/experiments/${id}`),
}

export default api
