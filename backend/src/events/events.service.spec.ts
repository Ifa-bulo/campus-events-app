import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { EventsService } from './events.service';
import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';

const principal = (id: string, role: string): AuthenticatedUser => ({
  id, email: `${id}@campus.test`, roles: [role],
});

describe('EventsService authorization invariants', () => {
  let service: EventsService;
  beforeEach(() => {
    service = new EventsService({ findById: () => undefined } as unknown as UsersService,
      { sendEventUpdated: async () => undefined } as unknown as MailService);
  });

  it('allows an administrator to update another organizer event', () => {
    expect(service.updateEvent('evt-102', { title: 'Admin edit' }, principal('user-1', 'ADMIN')).title)
      .toBe('Admin edit');
  });

  it('allows the owner to update their event', () => {
    expect(service.updateEvent('evt-101', { title: 'Owner edit' }, principal('user-10', 'ORGANIZER')).title)
      .toBe('Owner edit');
  });

  it('conceals another organizer event with 404', () => {
    expect(() => service.updateEvent('evt-102', { title: 'No access' }, principal('user-10', 'ORGANIZER')))
      .toThrow(NotFoundException);
  });

  it('rejects student event updates with 403', () => {
    expect(() => service.updateEvent('evt-101', { title: 'No access' }, principal('user-30', 'STUDENT')))
      .toThrow(ForbiddenException);
  });

  it('allows an owner to update a session under their event', () => {
    expect(service.updateSession('evt-101', 'ses-201', { room: 'New room' }, principal('user-10', 'ORGANIZER')).room)
      .toBe('New room');
  });

  it('conceals a session ID paired with the wrong parent event', () => {
    expect(() => service.updateSession('evt-101', 'ses-203', { room: 'Wrong parent' }, principal('user-1', 'ADMIN')))
      .toThrow(NotFoundException);
  });

  it('never changes ownership from update DTO data', () => {
    const updated = service.updateEvent('evt-101', { title: 'Safe update' } as any, principal('user-10', 'ORGANIZER'));
    expect(updated.organizerId).toBe('user-10');
  });
});
