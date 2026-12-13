export const readStorage = (key, area = 'localStorage') => {
  try {
    return JSON.parse(window[area].getItem(key))
  } catch {
    return null
  }
}

export const writeStorage = (key, value, area = 'localStorage') => {
  try {
    if (value === null) window[area].removeItem(key)
    else window[area].setItem(key, JSON.stringify(value))
  } catch {
    return false
  }
  return true
}

export const SESSION_KEY = 'loksetu.session'

export const readSession = () => readStorage(SESSION_KEY) || readStorage(SESSION_KEY, 'sessionStorage')
