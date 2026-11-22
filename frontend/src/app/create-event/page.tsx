'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { createEvent } from '@/services/eventService';

export default function CreateEventPage() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [category, setCategory] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    setError('');

    if (
      !title.trim() ||
      !description.trim() ||
      !location.trim() ||
      !eventDate ||
      !category.trim()
    ) {
      setError('Please complete all required fields.');
      return;
    }

    setSubmitting(true);

    try {
      const created = await createEvent({
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        eventDate: new Date(eventDate).toISOString(),
        category: category.trim(),
        isPublished,
      });

      setMessage('Event created successfully.');
      setTimeout(() => router.push(`/events/${created.id}`), 800);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to create event.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-shell create-page">
      <Link href="/events" className="back-link">
        ← Back to events
      </Link>

      <div className="create-header">
        <span className="section-kicker">SHARE SOMETHING HAPPENING</span>
        <h1>
          Create an <em>event.</em>
        </h1>
        <p>Fill in the details below to add an event to campus.</p>
      </div>

      <form className="create-form" onSubmit={submit}>
        <div className="form-row">
          <label>
            Event title
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Intro to Cloud Computing"
              required
            />
          </label>

          <label>
            Category
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. technology"
              required
            />
          </label>
        </div>

        <label>
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tell students what this event is about..."
            rows={5}
            required
          />
        </label>

        <div className="form-row">
          <label>
            Location
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Building, room, or location"
              required
            />
          </label>

          <label>
            Event date & time
            <input
              type="datetime-local"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              required
            />
          </label>
        </div>

        <label className="publish-control">
          <span>
            <strong>Publish event</strong>
            <small>Make this event visible as published.</small>
          </span>
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
          />
        </label>

        {message && (
          <div className="form-message success">{message}</div>
        )}

        {error && (
          <div className="form-message error">{error}</div>
        )}

        <button
          className="primary-button submit-button"
          disabled={submitting}
        >
          {submitting ? 'Creating…' : 'Create event'}
          <span>↗</span>
        </button>
      </form>
    </div>
  );
}