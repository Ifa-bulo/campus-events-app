import { CanActivate, ExecutionContext, Injectable, NotFoundException } from '@nestjs/common';
import { Request } from 'express';
import { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { EventsService } from './events.service';
import { EventPolicy } from './event-policy';

interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}

/** Policy-aware guard for PATCH /events/:id and PATCH /events/:id/sessions/:sessionId. */
@Injectable()
export class EventAuthorizationGuard implements CanActivate {
  constructor(private readonly eventsService: EventsService) {}

  canActivate(context: ExecutionContext): boolean {
const request = context.switchToHttp().getRequest();
const { id, sessionId } = request.params as {
  id: string;
  sessionId?: string;
};

if (!id) {
  throw new NotFoundException('Event not found');
}

const event = this.eventsService.findOne(id);

if (sessionId) {
  this.eventsService.findSession(id, sessionId);
}
    EventPolicy.assertCanManage(request.user, event);
    return true;
  }
}
