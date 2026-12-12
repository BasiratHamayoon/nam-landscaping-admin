const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1";

export async function apiFetch(endpoint, options = {}) {
  let path = endpoint;

  // Avoid /api/v1/api/v1 double prefix
  if (!path.startsWith("http") && path.startsWith("/api/v1")) {
    path = path.slice(7);
    if (!path.startsWith("/")) path = `/${path}`;
  }

  const url = path.startsWith("http")
    ? path
    : `${API_BASE.replace(/\/$/, "")}${path.startsWith("/") ? "" : "/"}${path}`;

  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers = {
    ...(!isFormData ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
  };

  if (typeof window !== "undefined" && !headers.Authorization) {
    const token =
      localStorage.getItem("maple_admin_token") ||
      localStorage.getItem("token") ||
      localStorage.getItem("adminToken");
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
    credentials: options.credentials || "include",
  };

  const response = await fetch(url, config);
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errorMessage =
      payload?.message || payload?.error?.message || response.statusText || "Request failed";
    const error = new Error(errorMessage);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  // IMPORTANT: return FULL payload {success,data,stats,pagination}
  // Do NOT unwrap payload.data here
  return payload;
}

export default apiFetch;