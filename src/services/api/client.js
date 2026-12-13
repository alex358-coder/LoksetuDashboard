import axios from 'axios'
import { readSession } from '../../utils/storage'

const baseURL = import.meta.env.VITE_API_BASE_URL || ''

export const usingMocks = !import.meta.env.VITE_API_BASE_URL

const mockRequest = async (config) => {
  const { mockAdapter } = await import('./mockAdapter')
  return mockAdapter(config)
}

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  ...(import.meta.env.VITE_API_BASE_URL ? {} : { adapter: mockRequest })
})

apiClient.interceptors.request.use((config) => {
  const session = readSession()
  if (session?.token) config.headers.Authorization = `Bearer ${session.token}`
  return config
})

let unauthorizedHandler = null

export const onUnauthorized = (handler) => {
  unauthorizedHandler = handler
}

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401 && readSession()) unauthorizedHandler?.()
    return Promise.reject(new Error(error.response?.data?.message || 'The request could not be completed. Try again.'))
  }
)
