const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("fm_token");
}

export function setToken(token: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem("fm_token", token);
  }
}

export function clearToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("fm_token");
    localStorage.removeItem("fm_startup_id");
  }
}

export function getActiveStartupId(): number | null {
  if (typeof window === "undefined") return null;
  const val = localStorage.getItem("fm_startup_id");
  return val ? Number(val) : null;
}

export function setActiveStartupId(id: number) {
  if (typeof window !== "undefined") {
    localStorage.setItem("fm_startup_id", String(id));
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(errBody.detail || `Request failed (${res.status})`);
  }

  return res.json() as Promise<T>;
}

export function getPdfReportUrl(startupId: number): string {
  return `${API_BASE}/api/reports/${startupId}/pdf`;
}
