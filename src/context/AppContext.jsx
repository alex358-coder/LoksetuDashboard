import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { simulation } from '../services/api/simulation'
import { readStorage, writeStorage } from '../utils/storage'

const AppContext = createContext(null)
const PREFERENCES_KEY = 'loksetu.preferences'

export function AppProvider({ children }) {
  const [preferences, setPreferences] = useState(() => ({ sidebarCollapsed: false, pageSize: 10, ...readStorage(PREFERENCES_KEY) }))
  const [tables, setTables] = useState({})
  const [version, setVersion] = useState(0)
  const [toasts, setToasts] = useState([])
  const [failing, setFailing] = useState(false)
  const toastId = useRef(0)

  const updatePreferences = useCallback((changes) => {
    setPreferences((current) => {
      const next = { ...current, ...changes }
      writeStorage(PREFERENCES_KEY, next)
      return next
    })
  }, [])

  const setTable = useCallback((key, updater) => {
    setTables((current) => ({ ...current, [key]: updater(current[key]) }))
  }, [])

  const refresh = useCallback(() => setVersion((value) => value + 1), [])

  const dismissToast = useCallback((id) => setToasts((items) => items.filter((item) => item.id !== id)), [])

  const toast = useCallback((message, tone = 'good') => {
    const id = ++toastId.current
    setToasts((items) => [...items, { id, message, tone }])
    setTimeout(() => dismissToast(id), 4500)
  }, [dismissToast])

  const simulateFailure = useCallback((value) => {
    simulation.failRequests = value
    setFailing(value)
    refresh()
  }, [refresh])

  const value = useMemo(
    () => ({ preferences, updatePreferences, tables, setTable, version, refresh, toasts, toast, dismissToast, failing, simulateFailure }),
    [preferences, updatePreferences, tables, setTable, version, refresh, toasts, toast, dismissToast, failing, simulateFailure]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => useContext(AppContext)
