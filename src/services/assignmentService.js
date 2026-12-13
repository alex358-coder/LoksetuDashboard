import { apiClient } from './api/client'
import { endpoints } from './endpoints'

export const assignmentService = {
  assign: (id, payload) => apiClient.put(endpoints.assignments.assign(id), payload)
}
