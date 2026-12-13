import { apiClient } from './api/client'
import { endpoints } from './endpoints'

export const analyticsService = {
  dashboard: () => apiClient.get(endpoints.analytics.dashboard)
}
