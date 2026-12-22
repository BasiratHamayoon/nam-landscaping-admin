// lib/api.js
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1";
const FULL_API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://nam-landscaping-backend-kpny.vercel.app/api/v1";

export async function apiFetch(endpoint, options = {}) {
  let path = endpoint;

  // Avoid /api/v1/api/v1 double prefix
  if (!path.startsWith("http") && path.startsWith("/api/v1")) {
    path = path.slice(7);
    if (!path.startsWith("/")) path = `/${path}`;
  }

  const isServer = typeof window === "undefined";
  let url;

  if (path.startsWith("http")) {
    url = path;
  } else if (isServer) {
    // Server-side (SSR / build prerendering) requires full URL
    url = `${FULL_API_URL.replace(/\/+$/, "")}${path.startsWith("/") ? "" : "/"}${path}`;
  } else {
    // Client-side in browser uses the Next.js proxy
    url = `${API_BASE.replace(/\/+$/, "")}${path.startsWith("/") ? "" : "/"}${path}`;
  }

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

  // IMPORTANT: return FULL payload {success, data, stats, pagination}
  return payload;
}

export default apiFetch;