const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:7777/api/v1";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

let refreshPromise: Promise<boolean> | null = null;

async function tryRefreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiRequest<T>(
  endpoint: string,
  init: RequestInit = {},
  retryOn401 = true
): Promise<T> {
  const normalizedPath = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const headers = new Headers(init.headers);

  if (
    init.body &&
    !(init.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...init,
    headers,
    credentials: "include",
  });

  if (
    response.status === 401 &&
    retryOn401 &&
    !normalizedPath.startsWith("/auth/login") &&
    !normalizedPath.startsWith("/auth/refresh")
  ) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return apiRequest<T>(endpoint, init, false);
    }
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok || payload?.error) {
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status
    );
  }

  return payload as T;
}