import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { EventsService } from './events.service';
import { EventPolicy } from './event-policy';

interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}

@Injectable()
export class EventAuthorizationGuard implements CanActivate {
  constructor(private readonly eventsService: EventsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const id = Array.isArray(request.params.id)
      ? request.params.id[0]
      : request.params.id;

    const sessionId = Array.isArray(request.params.sessionId)
      ? request.params.sessionId[0]
      : request.params.sessionId;

    if (!id) {
      throw new BadRequestException('Invalid event ID');
    }

    const event = await this.eventsService.findOne(id);

    if (!event) {
      throw new BadRequestException('Event not found');
    }

    if (sessionId) {
      await this.eventsService.findSession(id, sessionId);
    }

    EventPolicy.assertCanManage(request.user, event);
    return true;
  }
}
