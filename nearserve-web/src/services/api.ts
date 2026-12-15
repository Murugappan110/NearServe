const configuredApiUrl = (
  import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '')
).replace(/\/+$/, '');
const API_URL = configuredApiUrl && !configuredApiUrl.endsWith('/api')
  ? `${configuredApiUrl}/api`
  : configuredApiUrl;

export function getToken(): string | null {
  return localStorage.getItem('nearserve_token');
}

export function setToken(token: string | null): void {
  if (token) localStorage.setItem('nearserve_token', token);
  else localStorage.removeItem('nearserve_token');
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!API_URL) {
    throw new Error('VITE_API_URL must be set to the deployed backend API URL.');
  }

  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) {
    const body: { message?: unknown } | null = await response.json().catch(() => null);
    const message = typeof body?.message === 'string' && body.message
      ? body.message
      : `Request failed (HTTP ${response.status})`;
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
