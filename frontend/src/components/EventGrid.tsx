import EventCard from './EventCard';
import type { Event } from '@/types/event';

export default function EventGrid({ events }: { events: Event[] }) {
  return (
    <div className="event-grid">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}