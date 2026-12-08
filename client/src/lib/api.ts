/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

export class ApiError extends Error {
  code: string;
  status: number;
  constructor(message: string, code = "ERROR", status = 500) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export async function apiFetch<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    ...(init.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
    ...(init.headers as Record<string, string> | undefined),
  };

  const res = await fetch(`/api/v1${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      data?.error?.message || `Request failed (${res.status})`,
      data?.error?.code || "HTTP_ERROR",
      res.status
    );
  }
  return data as T;
}
