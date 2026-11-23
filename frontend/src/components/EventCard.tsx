import Link from 'next/link';
import type { Event } from '@/types/event';

const eventImages: Record<string, string> = {
  // Each seeded event gets its own artwork so the six cards are visually distinct.
  'evt-101': '/images/events/technology.jpg',
  'evt-102': '/images/events/careers.jpg',
  'evt-103': '/images/events/arts.jpg',
  'evt-104': '/images/events/sports.jpg',
  'evt-105': '/images/events/academic.jpg',
  'evt-106': '/images/events/community.jpg',
};

const categoryImages: Record<string, string> = {
  technology: '/images/events/technology.jpg',
  arts: '/images/events/arts.jpg',
  sports: '/images/events/sports.jpg',
  academic: '/images/events/academic.jpg',
  community: '/images/events/community.jpg',
  careers: '/images/events/careers.jpg',
};

function dateParts(value: string) {
  const date = new Date(value);
  return {
    month: date.toLocaleDateString('en', { month: 'short' }).toUpperCase(),
    day: date.toLocaleDateString('en', { day: '2-digit' }),
    time: date.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }),
  };
}


export default function EventCard({ event }: { event: Event }) {
  const d = dateParts(event.eventDate);
  const image = eventImages[event.id] || categoryImages[event.category.toLowerCase()] || '/images/events/default.jpg';
  return (
    <article className="event-card">
      <div className="event-cover" style={{ backgroundImage: `url(${image})` }}>
        <span className="cover-category">{event.category}</span>
        <div className="date-block"><b>{d.day}</b><span>{d.month}</span></div>
      </div>
      <div className="event-content">
        <div className="event-meta">
          <span className="status"><i className={event.isPublished ? 'published' : 'draft'} />{event.isPublished ? 'Published' : 'Unpublished'}</span>
          <span>{d.time}</span>
        </div>
        <h3>{event.title}</h3><p>{event.description}</p>
        <div className="event-location">⌖ <span>{event.location}</span></div>
        <Link className="details-link" href={`/events/${event.id}`}>View details <span>↗</span></Link>
      </div>
    </article>
  );
}
