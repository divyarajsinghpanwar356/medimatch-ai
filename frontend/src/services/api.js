import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 60000, // 60s for LLM calls
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('medimatch_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('medimatch_token')
      localStorage.removeItem('medimatch_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
}

// ── Patient ──────────────────────────────────────────────────────────────────
export const patientApi = {
  getProfile: () => api.get('/patients/profile'),
  updateProfile: (data) => api.put('/patients/profile', data),
  getTimeline: () => api.get('/patients/timeline'),
}

// ── Cases ────────────────────────────────────────────────────────────────────
export const casesApi = {
  create: (data) => api.post('/cases/', data),
  list: () => api.get('/cases/'),
  get: (id) => api.get(`/cases/${id}`),
  uploadDocument: (caseId, formData) =>
    api.post(`/cases/${caseId}/upload-document`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
}

// ── Doctors ──────────────────────────────────────────────────────────────────
export const doctorsApi = {
  list: (params) => api.get('/doctors/', { params }),
  get: (id) => api.get(`/doctors/${id}`),
  getMyProfile: () => api.get('/doctors/profile/me'),
  updateMyProfile: (data) => api.put('/doctors/profile/me', data),
  getSpecialties: () => api.get('/doctors/specialties'),
}

// ── Matching ─────────────────────────────────────────────────────────────────
export const matchingApi = {
  getMatchedDoctors: (specialty, location) =>
    api.get('/matching/doctors', { params: { specialty, location } }),
}

// ── Appointments ─────────────────────────────────────────────────────────────
export const appointmentsApi = {
  create: (data) => api.post('/appointments/', data),
  listMine: () => api.get('/appointments/'),
  listDoctorAppointments: () => api.get('/appointments/doctor'),
  update: (id, data) => api.put(`/appointments/${id}`, data),
}

// ── Doctor Portal ─────────────────────────────────────────────────────────────
export const portalApi = {
  getCases: () => api.get('/doctor-portal/cases'),
  getCase: (id) => api.get(`/doctor-portal/cases/${id}`),
  getStats: () => api.get('/doctor-portal/stats'),
}

export default api
