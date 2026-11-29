import type { Event, Session, PaginatedEvents } from '@/types/event';
import { getAccessToken } from '@/services/authService';
const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
async function request<T>(path: string, init?: RequestInit): Promise<T> {
 const token = getAccessToken();
 const headers = new Headers(init?.headers);
 if (token) headers.set('Authorization', `Bearer ${token}`);
 const response = await fetch(`${API_URL}${path}`, { cache: 'no-store', ...init, headers });
 if (!response.ok) { let message = `Request failed (${response.status})`; try { const data = await response.json(); message = data.message || message; } catch {} throw new Error(Array.isArray(message) ? message.join(', ') : message); }
 return response.json();
}
export function getEvents(params?: URLSearchParams): Promise<PaginatedEvents> { return request(`/events${params?.toString() ? `?${params}` : ''}`); }
export function getUpcomingEvents(): Promise<Event[]> { return request('/events/upcoming'); }
export function getEventById(id: string): Promise<Event> { return request(`/events/${encodeURIComponent(id)}`); }
export function getEventSessions(id: string): Promise<Session[]> { return request(`/events/${encodeURIComponent(id)}/sessions`); }
export function getSessionById(eventId: string, sessionId: string): Promise<Session> { return request(`/events/${encodeURIComponent(eventId)}/sessions/${encodeURIComponent(sessionId)}`); }
export function createEvent(event: Omit<Event, 'id'>): Promise<Event> {
 const token = getAccessToken();
 return request('/events', {
   method: 'POST',
   headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
   body: JSON.stringify(event),
 });
}
