async function request(path, { method = "GET", token, body } = {}) {
  const response = await fetch(path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    credentials: "same-origin",
    body: body ? JSON.stringify(body) : undefined
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.message || "Request failed")
    error.status = response.status
    throw error
  }

  return data
}

export function register(payload) {
  return request("/api/auth/register", { method: "POST", body: payload })
}

export function login(payload) {
  return request("/api/auth/login", { method: "POST", body: payload })
}

export function logout(token) {
  return request("/api/auth/logout", { method: "POST", token, body: {} })
}

export function getAccounts(token) {
  return request("/api/accounts", { token })
}

export function createAccount(token) {
  return request("/api/accounts", { method: "POST", token, body: {} })
}

export function getBalance(token, accountId) {
  return request(`/api/accounts/balance/${accountId}`, { token })
}

export function submitTransfer(token, payload) {
  return request("/api/transactions", { method: "POST", token, body: payload })
}

export function submitInitialFunds(token, payload) {
  return request("/api/transactions/system/initial-funds", { method: "POST", token, body: payload })
}
