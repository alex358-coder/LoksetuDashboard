import { useCallback, useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'

export function useApi(request, key = '') {
  const { version } = useApp()
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState({ data: null, error: null, key })

  useEffect(() => {
    let active = true
    request()
      .then((data) => active && setState({ data, error: null, key }))
      .catch((error) => active && setState({ data: null, error: error.message, key }))
    return () => {
      active = false
    }
  }, [key, version, attempt])

  const retry = useCallback(() => {
    setState((current) => ({ ...current, data: null, error: null }))
    setAttempt((value) => value + 1)
  }, [])

  const stale = state.key !== key
  return { data: stale ? null : state.data, error: stale ? null : state.error, loading: stale || (!state.data && !state.error), retry }
}
