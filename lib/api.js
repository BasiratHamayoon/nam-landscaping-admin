const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1"

export async function apiFetch(endpoint, options = {}) {
  const url = endpoint.startsWith("http") ? endpoint : `${API_BASE}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  }

  const config = {
    ...options,
    headers,
    credentials: options.credentials || "include",
  }

  const response = await fetch(url, config)
  let payload = null

  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const errorMessage =
      payload?.message || payload?.error?.message || response.statusText || "Request failed"
    const error = new Error(errorMessage)
    error.status = response.status
    error.payload = payload
    throw error
  }

  return payload?.data !== undefined ? payload.data : payload
}

export default apiFetch