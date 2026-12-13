import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { onUnauthorized } from '../services/api/client'
import { authService } from '../services/authService'
import { readSession, SESSION_KEY, writeStorage } from '../utils/storage'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)

  const clear = useCallback(() => {
    writeStorage(SESSION_KEY, null)
    writeStorage(SESSION_KEY, null, 'sessionStorage')
    setSession(null)
  }, [])

  useEffect(() => onUnauthorized(clear), [clear])

  const login = useCallback(async ({ username, password, remember }) => {
    const result = await authService.login({ username, password })
    writeStorage(SESSION_KEY, result, remember ? 'localStorage' : 'sessionStorage')
    setSession(result)
  }, [])

  const logout = useCallback(async () => {
    await authService.logout().catch(() => null)
    clear()
  }, [clear])

  const value = useMemo(() => ({ officer: session?.officer || null, login, logout }), [session, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
