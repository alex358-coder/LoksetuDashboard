import { apiClient } from './api/client'
import { endpoints } from './endpoints'

export const aiService = {
  overview: () => apiClient.get(endpoints.ai.overview)
}
