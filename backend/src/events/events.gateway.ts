import {
  ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect,
  SubscribeMessage, WebSocketGateway, WebSocketServer,
} from '@nestjs/websockets';
import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';
import { UsersService } from '../users/users.service';
import { EventsService } from './events.service';
import { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { EventPolicy } from './event-policy';
import { Public } from '../auth/decorators/public.decorator';
import { SkipThrottle } from '@nestjs/throttler';

type AuthSocket = Socket & { data: { user?: AuthenticatedUser } };

@Public()
@SkipThrottle()
@WebSocketGateway({
  namespace: '/events',
  cors: { origin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000' },
})
@Injectable()
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;
  private readonly logger = new Logger(EventsGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly eventsService: EventsService,
  ) {}

  async handleConnection(client: AuthSocket): Promise<void> {
    try {
      const token = client.handshake.auth?.token ||
        (typeof client.handshake.headers.authorization === 'string'
          ? client.handshake.headers.authorization.replace(/^Bearer\s+/i, '') : '');
      if (!token) throw new Error('Missing access token');
      const payload = await this.jwtService.verifyAsync<{ sub: string }> (token, {
        secret: process.env.JWT_ACCESS_SECRET,
        algorithms: ['HS256'],
      });
      const user = this.usersService.findById(payload.sub);
      if (!user) throw new Error('User not found');
      client.data.user = this.usersService.toSafeUser(user);
      client.emit('connection:ready', { userId: user.id, roles: user.roles });
    } catch {
      client.emit('exception', { message: 'Unauthorized WebSocket connection' });
      client.disconnect(true);
    }
  }

  handleDisconnect(client: AuthSocket): void {
    this.logger.debug(`WebSocket disconnected: ${client.id}`);
  }

  @SubscribeMessage('event:join')
  joinEvent(@MessageBody() body: { eventId?: string }, @ConnectedSocket() client: AuthSocket) {
    const user = client.data.user;
    if (!user) return { event: 'exception', data: { message: 'Unauthorized' } };
    try {
      if (!body?.eventId) throw new Error('eventId is required');
      const event = this.eventsService.findOne(body.eventId);
      EventPolicy.assertCanView(user, event);
      client.join(`event:${event.id}`);
      return { event: 'event:joined', data: { eventId: event.id } };
    } catch {
      return { event: 'exception', data: { message: 'Event not found or not visible' } };
    }
  }

  @SubscribeMessage('event:leave')
  leaveEvent(@MessageBody() body: { eventId?: string }, @ConnectedSocket() client: AuthSocket) {
    if (body?.eventId) client.leave(`event:${body.eventId}`);
    return { event: 'event:left', data: { eventId: body?.eventId } };
  }

  publishEventUpdated(event: unknown): void {
    const item = event as { id?: string };
    if (item.id) this.server?.to(`event:${item.id}`).emit('event:updated', event);
    this.server?.emit('events:changed', { type: 'updated', event });
  }

  publishSessionUpdated(eventId: string, session: unknown): void {
    this.server?.to(`event:${eventId}`).emit('session:updated', session);
    this.server?.emit('events:changed', { type: 'session-updated', eventId, session });
  }
}
