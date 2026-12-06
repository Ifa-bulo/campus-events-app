import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { EventRecord } from './event.types';

/** Pure authorization decisions. This class never reads requests or repositories. */
export class EventPolicy {
  private static roles(user: AuthenticatedUser): string[] {
    return (user.roles ?? []).map((role) => role.toUpperCase());
  }

  static canManage(user: AuthenticatedUser, event: EventRecord): boolean {
    const roles = this.roles(user);
    return roles.includes('ADMIN') ||
      (roles.includes('ORGANIZER') && event.organizerId === user.id);
  }

  static canView(user: AuthenticatedUser, event: EventRecord): boolean {
    const roles = this.roles(user);
    return roles.includes('ADMIN') ||
      (roles.includes('ORGANIZER') && event.organizerId === user.id) ||
      event.isPublished;
  }

  static assertCanView(user: AuthenticatedUser, event: EventRecord): void {
    if (this.canView(user, event)) return;
    throw new NotFoundException('Event not found');
  }

  static assertCanCreate(user: AuthenticatedUser): void {
    const roles = this.roles(user);
    if (roles.includes('ADMIN') || roles.includes('ORGANIZER')) return;
    throw new ForbiddenException('Only administrators and organizers can create events');
  }

  static assertCanManage(user: AuthenticatedUser, event: EventRecord): void {
    const roles = this.roles(user);
    if (roles.includes('STUDENT')) {
      throw new ForbiddenException('Students cannot modify events or sessions');
    }
    if (this.canManage(user, event)) return;
    if (roles.includes('ORGANIZER')) throw new NotFoundException('Event not found');
    throw new ForbiddenException('You are not allowed to modify this resource');
  }
}
