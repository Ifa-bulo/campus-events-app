export interface EventRecord {
  id: string;
  title: string;
  description: string;
  location: string;
  eventDate: string;
  category: string;
  isPublished: boolean;
  organizerId: string;
  posterFile?: string;
}
export interface SessionRecord {
  id: string;
  eventId: string;
  title: string;
  startsAt: string;
  endsAt: string;
  room: string;
}
export interface PaginatedEvents {
  items: EventRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
