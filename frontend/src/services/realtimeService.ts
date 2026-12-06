import { io, type Socket } from 'socket.io-client';

export type RealtimeEventHandlers = {
  onEventUpdated?: (event: unknown) => void;
  onSessionUpdated?: (session: unknown) => void;
  onEventsChanged?: (change: unknown) => void;
};

const SOCKET_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001/events';

/** Create an authenticated Socket.IO connection to the Campus Fair events namespace. */
export function connectEventUpdates(token: string, handlers: RealtimeEventHandlers = {}): Socket {
  const socket = io(SOCKET_URL, {
    transports: ['websocket'],
    auth: { token },
    reconnection: true,
    reconnectionAttempts: 5,
  });
  if (handlers.onEventUpdated) socket.on('event:updated', handlers.onEventUpdated);
  if (handlers.onSessionUpdated) socket.on('session:updated', handlers.onSessionUpdated);
  if (handlers.onEventsChanged) socket.on('events:changed', handlers.onEventsChanged);
  return socket;
}

export function subscribeToEvent(socket: Socket, eventId: string): void {
  socket.emit('event:join', { eventId });
}

export function unsubscribeFromEvent(socket: Socket, eventId: string): void {
  socket.emit('event:leave', { eventId });
}
