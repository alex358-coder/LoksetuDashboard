import { apiClient } from './api/client'
import { endpoints } from './endpoints'

export const sensitiveService = {
  assignReviewer: (id, payload) => apiClient.put(endpoints.sensitive.reviewer(id), payload),
  addRemark: (id, payload) => apiClient.post(endpoints.sensitive.remarks(id), payload),
  recordDecision: (id, payload) => apiClient.post(endpoints.sensitive.decision(id), payload),
  revealIdentity: (id, payload) => apiClient.post(endpoints.sensitive.reveal(id), payload)
}
