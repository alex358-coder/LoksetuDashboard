import { apiClient } from './api/client'
import { endpoints } from './endpoints'

export const departmentService = {
  reference: () => apiClient.get(endpoints.departments.reference)
}
