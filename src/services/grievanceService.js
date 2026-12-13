import { apiClient } from './api/client'
import { endpoints } from './endpoints'

export const grievanceService = {
  list: () => apiClient.get(endpoints.grievances.list),
  detail: (id) => apiClient.get(endpoints.grievances.detail(id)),
  updateStatus: (id, payload) => apiClient.patch(endpoints.grievances.status(id), payload),
  addRemark: (id, payload) => apiClient.post(endpoints.grievances.remarks(id), payload)
}
