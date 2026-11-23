import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("bc_token")
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const errMsg = (e) =>
  e.response?.data?.message || "Cannot reach the server. Please try again."

export default api