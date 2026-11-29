import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { EventRecord } from './event.types';

/** Central authorization policy for event-level actions. */
export class EventPolicy {
  private static roles(user: AuthenticatedUser): string[] {
    return (user.roles ?? []).map((role) => role.toUpperCase());
  }

  static assertCanView(user: AuthenticatedUser, event: EventRecord): void {
    const roles = this.roles(user);
    if (roles.includes('ADMIN')) return;
    if (roles.includes('ORGANIZER')) {
      if (event.organizerId === user.id) return;
      throw new NotFoundException('Event not found');
    }
    if (roles.includes('STUDENT') && event.isPublished) return;
    if (roles.includes('STUDENT')) throw new NotFoundException('Event not found');
    throw new ForbiddenException('You are not allowed to view this event');
  }

  static assertCanCreate(user: AuthenticatedUser): void {
    const roles = this.roles(user);
    if (roles.includes('ADMIN') || roles.includes('ORGANIZER')) return;
    throw new ForbiddenException('Only administrators and organizers can create events');
  }

  static assertCanManage(user: AuthenticatedUser, event: EventRecord): void {
    const roles = this.roles(user);
    if (roles.includes('ADMIN')) return;
    if (roles.includes('STUDENT')) {
      throw new ForbiddenException('Students cannot modify events or sessions');
    }
    if (roles.includes('ORGANIZER')) {
      if (event.organizerId !== user.id) {
        // Conceal resources owned by another organizer.
        throw new NotFoundException('Event not found');
      }
      return;
    }
    throw new ForbiddenException('You are not allowed to modify this resource');
  }
}
