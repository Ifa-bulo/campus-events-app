const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';

export interface AuthResponse {
  user: { id: string; email: string; roles: string[]; createdAt?: string };
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}
async function authRequest<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_URL}/auth/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(', ') : data.message || 'Authentication request failed');
  return data as T;
}
export async function register(email: string, password: string) {
  return authRequest<{ user: AuthResponse['user'] }>('register', { email, password });
}
export async function login(email: string, password: string) {
  const result = await authRequest<AuthResponse>('login', { email, password });
  localStorage.setItem('campus_access_token', result.accessToken);
  localStorage.setItem('campus_refresh_token', result.refreshToken);
  return result;
}
export function getAccessToken() {
  return typeof window === 'undefined' ? null : localStorage.getItem('campus_access_token');
}
export async function logout() {
  const token = getAccessToken();
  if (token) {
    await fetch(`${API_URL}/auth/logout`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
  }
  localStorage.removeItem('campus_access_token');
  localStorage.removeItem('campus_refresh_token');
}
