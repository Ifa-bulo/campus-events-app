import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateEventDto } from './dto/create-event.dto';
import { FindEventsQueryDto } from './dto/find-events-query.dto';
import { EventRecord, SessionRecord, PaginatedEvents } from './event.types';
import { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { EventPolicy } from './event-policy';
import { UpdateEventDto } from './dto/update-event.dto';
import { UpdateSessionDto } from './dto/update-session.dto';

const seedEvents: EventRecord[] = [
 {id:'evt-101',organizerId:'user-10',title:'Intro to Cloud Computing',description:'A beginner-friendly workshop exploring cloud concepts and deployment basics.',location:'Engineering Block, Room 2',eventDate:'2026-12-04T09:00:00.000Z',category:'technology',isPublished:true},
 {id:'evt-102',organizerId:'user-20',title:'Campus Innovation Forum',description:'Students share ideas and discuss practical innovation across campus.',location:'Main Hall',eventDate:'2026-12-08T13:00:00.000Z',category:'technology',isPublished:true},
 {id:'evt-103',organizerId:'user-10',title:'Creative Arts Showcase',description:'A campus showcase celebrating student creativity and performances.',location:'Arts Center',eventDate:'2026-12-12T15:00:00.000Z',category:'arts',isPublished:true},
 {id:'evt-104',organizerId:'user-20',title:'Wellness and Sports Day',description:'A day of campus activities focused on movement and wellbeing.',location:'Sports Field',eventDate:'2026-12-16T08:00:00.000Z',category:'sports',isPublished:false},
 {id:'evt-105',organizerId:'user-10',title:'Research Skills Workshop',description:'Practical guidance on research planning and academic resources.',location:'Library, Seminar Room',eventDate:'2026-12-20T10:00:00.000Z',category:'academic',isPublished:true},
 {id:'evt-106',organizerId:'user-20',title:'Student Community Meetup',description:'Connect with students and learn about campus activities.',location:'Student Center',eventDate:'2026-11-25T11:00:00.000Z',category:'community',isPublished:true}
];
const seedSessions: SessionRecord[] = [
 {id:'ses-201',eventId:'evt-101',title:'Cloud Fundamentals',startsAt:'2026-12-04T09:00:00.000Z',endsAt:'2026-12-04T10:00:00.000Z',room:'Engineering Block, Room 2'},
 {id:'ses-202',eventId:'evt-101',title:'Hands-on Cloud Lab',startsAt:'2026-12-04T10:15:00.000Z',endsAt:'2026-12-04T11:30:00.000Z',room:'Engineering Block, Lab 1'},
 {id:'ses-203',eventId:'evt-102',title:'Opening and Student Talks',startsAt:'2026-12-08T13:00:00.000Z',endsAt:'2026-12-08T14:30:00.000Z',room:'Main Hall'},
 {id:'ses-204',eventId:'evt-102',title:'Idea Discussion',startsAt:'2026-12-08T14:45:00.000Z',endsAt:'2026-12-08T16:00:00.000Z',room:'Main Hall'}
];
@Injectable()
export class EventsService {
  private events = [...seedEvents];
  private sessions = [...seedSessions];
  findAll(query: FindEventsQueryDto, user: AuthenticatedUser): PaginatedEvents {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Number(query.limit) || 5);
    let result = this.events.filter(e => ((user.roles ?? []).some(r => r.toUpperCase() === 'ADMIN') || ((user.roles ?? []).some(r => r.toUpperCase() === 'ORGANIZER') && e.organizerId === user.id) || ((user.roles ?? []).some(r => r.toUpperCase() === 'STUDENT') && e.isPublished)) && (!query.category || e.category.toLowerCase().includes(query.category.toLowerCase())) && (!query.location || e.location.toLowerCase().includes(query.location.toLowerCase())) && (query.isPublished === undefined || String(e.isPublished) === query.isPublished.toLowerCase()));
    const sorted = [...result];
    if (query.sortBy) sorted.sort((a,b) => query.sortBy === 'title' ? a.title.localeCompare(b.title) : new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());
    if (query.order === 'desc') sorted.reverse();
    const total = sorted.length; const start = (page - 1) * limit;
    return { items: sorted.slice(start, start + limit), total, page, limit, totalPages: Math.ceil(total / limit) };
  }
  upcoming(user: AuthenticatedUser): EventRecord[] { const today = new Date(); today.setHours(0,0,0,0); return this.events.filter(e => (((user.roles ?? []).some(x => x.toUpperCase() === 'ADMIN')) || ((user.roles ?? []).some(x => x.toUpperCase() === 'ORGANIZER') && e.organizerId === user.id) || ((user.roles ?? []).some(x => x.toUpperCase() === 'STUDENT') && e.isPublished)) && new Date(e.eventDate) >= today); }
  findOne(id: string, user?: AuthenticatedUser): EventRecord { const event = this.events.find(e => e.id === id); if (!event) throw new NotFoundException('Event not found'); if (user) EventPolicy.assertCanView(user, event); return event; }
  findSessions(id: string, user: AuthenticatedUser): SessionRecord[] { const event = this.findOne(id); EventPolicy.assertCanView(user, event); return this.sessions.filter(s => s.eventId === id); }
  findSession(id: string, sessionId: string, user?: AuthenticatedUser): SessionRecord { const event = this.findOne(id, user); if (user) EventPolicy.assertCanView(user, event); const session = this.sessions.find(s => s.eventId === id && s.id === sessionId); if (!session) throw new NotFoundException('Session not found for this event'); return session; }
  create(body: CreateEventDto, user: AuthenticatedUser): EventRecord {
    EventPolicy.assertCanCreate(user);
    // Ownership always comes from the authenticated principal, never the request body.
    const event: EventRecord = { id: `evt-${Date.now()}`, ...body, organizerId: user.id };
    this.events.push(event);
    return event;
  }

  updateEvent(id: string, body: UpdateEventDto, user: AuthenticatedUser): EventRecord {
    const event = this.findOne(id);
    EventPolicy.assertCanManage(user, event);
    Object.assign(event, body);
    return event;
  }

  updateSession(id: string, sessionId: string, body: UpdateSessionDto, user: AuthenticatedUser): SessionRecord {
    const event = this.findOne(id);
    const session = this.findSession(id, sessionId);
    EventPolicy.assertCanManage(user, event);
    // The session was looked up through its parent event, preventing cross-event ID access.
    Object.assign(session, body);
    return session;
  }

  deleteEvent(id: string, user: AuthenticatedUser): { message: string } {
    const event = this.findOne(id);
    EventPolicy.assertCanManage(user, event);
    this.events = this.events.filter((item) => item.id !== id);
    // Remove child sessions when their parent event is deleted.
    this.sessions = this.sessions.filter((session) => session.eventId !== id);
    return { message: 'Event and its sessions deleted successfully' };
  }

  deleteSession(id: string, sessionId: string, user: AuthenticatedUser): { message: string } {
    const event = this.findOne(id);
    const session = this.findSession(id, sessionId);
    EventPolicy.assertCanManage(user, event);
    this.sessions = this.sessions.filter((item) => item.id !== session.id);
    return { message: 'Session deleted successfully' };
  }
}
