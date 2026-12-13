import { apiClient } from './api/client'
import { endpoints } from './endpoints'

export const escalationService = {
  list: () => apiClient.get(endpoints.escalations.list),
  create: (grievanceId, payload) => apiClient.post(endpoints.escalations.create(grievanceId), payload),
  update: (id, payload) => apiClient.patch(endpoints.escalations.update(id), payload)
}
