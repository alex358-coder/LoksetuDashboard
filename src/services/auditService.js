import { apiClient } from './api/client'
import { endpoints } from './endpoints'

export const auditService = {
  list: () => apiClient.get(endpoints.audit.list)
}
