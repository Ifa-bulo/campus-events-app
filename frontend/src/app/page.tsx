'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import EventGrid from '@/components/EventGrid';
import { getUpcomingEvents } from '@/services/eventService';
import type { Event } from '@/types/event';

export default function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    getUpcomingEvents().then(setEvents).catch(() => setFailed(true)).finally(() => setLoading(false));
  }, []);
  return <div className="page-shell">
    <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> YOUR CAMPUS, YOUR MOMENTS</div><h1>Make campus life<br/><em>unforgettable.</em></h1><p>Discover workshops, meet new people, and find the moments that make your campus experience extraordinary.</p><Link className="primary-button" href="/events">Explore events <span>↗</span></Link><div className="hero-note"><span className="note-icon">✦</span> Something exciting is always happening.</div></div><div className="hero-art"><div className="art-circle circle-one"/><div className="art-circle circle-two"/><div className="art-card"><div className="art-top"><span>✦ CAMPUS SPOTLIGHT</span><span>01 / 03</span></div><div className="art-large">Ideas<br/><i>in motion.</i></div><div className="art-bottom"><span>Learn. Connect. Create.</span><span className="art-arrow">↗</span></div><div className="art-floating floating-a">✧ &nbsp; Find your people</div><div className="art-floating floating-b">✳ &nbsp; Make it happen</div></div></div></section>
    <section className="section-heading"><div><span className="section-kicker">THE CAMPUS CALENDAR</span><h2>Coming up <span>next.</span></h2><p>Explore the events happening around campus.</p></div><Link className="text-link" href="/events">All events <span>↗</span></Link></section>
    {loading ? <div className="state-box">Loading upcoming events…</div> : failed ? <div className="state-box error">Sign in to view campus events. <Link href="/login">Sign in here</Link>.</div> : events.length === 0 ? <div className="state-box">No events found. Check back later!</div> : <EventGrid events={events.slice(0,3)}/>}
    <section className="bottom-cta"><div><span className="section-kicker">DON'T MISS OUT</span><h2>There's more to<br/>campus than class.</h2></div><Link href="/events" className="primary-button">Find your next event <span>↗</span></Link></section>
  </div>;
}
