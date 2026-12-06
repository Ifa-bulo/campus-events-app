import { EventPolicy } from './event-policy';
import { EventRecord } from './event.types';
import { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';

const event: EventRecord = {
  id: 'evt-101', title: 'Robotics Showcase', description: 'Demo',
  location: 'Main Hall', eventDate: '2026-12-10T09:00:00.000Z',
  category: 'technology', isPublished: true, organizerId: 'user-10',
};
const user = (id: string, role: string): AuthenticatedUser => ({
  id, email: `${id}@campus.test`, roles: [role],
});

describe('EventPolicy', () => {
  it('allows ADMIN to manage any event', () => {
    expect(EventPolicy.canManage(user('user-1', 'ADMIN'), event)).toBe(true);
  });
  it('allows an organizer to manage their own event', () => {
    expect(EventPolicy.canManage(user('user-10', 'ORGANIZER'), event)).toBe(true);
  });
  it('denies another organizer from managing the event', () => {
    expect(EventPolicy.canManage(user('user-20', 'ORGANIZER'), event)).toBe(false);
  });
  it('does not allow students to manage events', () => {
    expect(EventPolicy.canManage(user('user-30', 'STUDENT'), event)).toBe(false);
  });
  it('allows students to view published events', () => {
    expect(EventPolicy.canView(user('user-30', 'STUDENT'), event)).toBe(true);
  });
  it('hides unpublished events from students', () => {
    expect(EventPolicy.canView(user('user-30', 'STUDENT'), { ...event, isPublished: false })).toBe(false);
  });
  it('allows organizers to view their own unpublished events', () => {
    expect(EventPolicy.canView(user('user-10', 'ORGANIZER'), { ...event, isPublished: false })).toBe(true);
  });
});
