// Lightweight fetch wrapper mirroring an axios instance.
// Centralizes base URL, auth header, JSON handling for TanStack Query hooks.

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
}

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "/api";

function buildUrl(path: string, params?: ApiRequestOptions["params"]) {
  const origin = typeof window === "undefined" ? "http://localhost" : window.location.origin;
  const url = new URL(path.startsWith("http") ? path : `${BASE_URL}${path}`, origin);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined) url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
}

function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try { return localStorage.getItem("access_token"); } catch { return null; }
}

async function request<T = unknown>(method: string, path: string, opts: ApiRequestOptions = {}): Promise<T> {
  const { body, params, headers, ...rest } = opts;
  const finalHeaders = new Headers(headers);
  if (!finalHeaders.has("Content-Type") && body !== undefined) finalHeaders.set("Content-Type", "application/json");
  const token = getAuthToken();
  if (token && !finalHeaders.has("Authorization")) finalHeaders.set("Authorization", `Bearer ${token}`);

  const res = await fetch(buildUrl(path, params), {
    method,
    headers: finalHeaders,
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    ...rest,
  });

  const contentType = res.headers.get("content-type") ?? "";
  const data: unknown = contentType.includes("application/json")
    ? await res.json().catch(() => null)
    : await res.text().catch(() => null);

  if (!res.ok) {
    const message = data && typeof data === "object" && "message" in data && typeof (data as { message: unknown }).message === "string"
      ? (data as { message: string }).message
      : res.statusText || "Request failed";
    throw new ApiError(message, res.status, data);
  }
  return data as T;
}

export const api = {
  get: <T = unknown>(path: string, opts?: ApiRequestOptions) => request<T>("GET", path, opts),
  post: <T = unknown>(path: string, body?: unknown, opts?: ApiRequestOptions) => request<T>("POST", path, { ...opts, body }),
  put: <T = unknown>(path: string, body?: unknown, opts?: ApiRequestOptions) => request<T>("PUT", path, { ...opts, body }),
  patch: <T = unknown>(path: string, body?: unknown, opts?: ApiRequestOptions) => request<T>("PATCH", path, { ...opts, body }),
  delete: <T = unknown>(path: string, opts?: ApiRequestOptions) => request<T>("DELETE", path, opts),
};