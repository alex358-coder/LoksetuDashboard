import { createContext, useCallback, useContext, useMemo } from 'react'
import { useApi } from '../hooks/useApi'
import { notificationService } from '../services/notificationService'
import { useApp } from './AppContext'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { refresh, toast } = useApp()
  const { data, error } = useApi(notificationService.list)

  const run = useCallback(
    (request) => request.then(refresh).catch((failure) => toast(failure.message, 'bad')),
    [refresh, toast]
  )

  const value = useMemo(
    () => ({
      notifications: data || [],
      error,
      unread: (data || []).filter((item) => !item.read).length,
      markRead: (id) => run(notificationService.markRead(id)),
      markAllRead: () => run(notificationService.markAllRead())
    }),
    [data, error, run]
  )

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

export const useNotifications = () => useContext(NotificationContext)
