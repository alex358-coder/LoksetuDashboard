import { apiClient } from './api/client'
import { endpoints } from './endpoints'

export const slaService = {
  overview: () => apiClient.get(endpoints.sla.overview)
}
