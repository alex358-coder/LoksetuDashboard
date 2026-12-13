import { apiClient } from './api/client'
import { endpoints } from './endpoints'

export const notificationService = {
  list: () => apiClient.get(endpoints.notifications.list),
  markRead: (id) => apiClient.patch(endpoints.notifications.read(id)),
  markAllRead: () => apiClient.patch(endpoints.notifications.readAll)
}
