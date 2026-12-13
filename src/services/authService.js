import { apiClient } from './api/client'
import { endpoints } from './endpoints'

export const authService = {
  login: (credentials) => apiClient.post(endpoints.auth.login, credentials),
  logout: () => apiClient.post(endpoints.auth.logout)
}
