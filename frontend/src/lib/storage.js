const sessionKey = "ledger.session"

export function getStoredSession() {
  const raw = localStorage.getItem(sessionKey)

  if (!raw) {
    return { token: "", user: null }
  }

  try {
    return JSON.parse(raw)
  } catch {
    return { token: "", user: null }
  }
}

export function setStoredSession(session) {
  localStorage.setItem(sessionKey, JSON.stringify(session))
}

export function clearStoredSession() {
  localStorage.removeItem(sessionKey)
}
