import { apiClient } from './api/client'
import { endpoints } from './endpoints'

export const duplicateService = {
  list: () => apiClient.get(endpoints.duplicates.list)
}
