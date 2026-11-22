'use client';

import { useEffect, useMemo, useState } from 'react';
import EventGrid from '@/components/EventGrid';
import { getEvents } from '@/services/eventService';
import type { PaginatedEvents } from '@/types/event';

export default function EventsPage() {
  const [data, setData] = useState<PaginatedEvents | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [published, setPublished] = useState('');
  const [sortBy, setSortBy] = useState('eventDate');
  const [order, setOrder] = useState('asc');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');

    const params = new URLSearchParams({
      page: String(page),
      limit: '6',
      sortBy,
      order,
    });

    if (category) params.set('category', category);
    if (location) params.set('location', location);
    if (published) params.set('isPublished', published);

    getEvents(params)
      .then(setData)
      .catch((error) =>
        setError(error.message || 'Unable to load events'),
      )
      .finally(() => setLoading(false));
  }, [category, location, published, sortBy, order, page]);

  const filtered =
    useMemo(
      () =>
        data?.items.filter((event) =>
          event.title.toLowerCase().includes(search.toLowerCase()),
        ) ?? [],
      [data, search],
    );

  return (
    <div className="page-shell events-page">
      <div className="page-title">
        <div>
          <span className="section-kicker">EXPLORE CAMPUS</span>
          <h1>
            All <em>events.</em>
          </h1>
          <p>Find something worth showing up for.</p>
        </div>

        <span className="total-pill">
          {data?.total ?? '—'} events
        </span>
      </div>

      <div className="filter-panel">
        <label className="search-field">
          <span>⌕</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search event titles..."
          />
        </label>

        <label className="filter-field">
          <span>Category</span>
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All categories</option>
            <option value="technology">Technology</option>
            <option value="arts">Arts</option>
            <option value="sports">Sports</option>
            <option value="academic">Academic</option>
            <option value="community">Community</option>
          </select>
        </label>

        <label className="filter-field">
          <span>Location</span>
          <input
            value={location}
            onChange={(event) => {
              setLocation(event.target.value);
              setPage(1);
            }}
            placeholder="Any location"
          />
        </label>

        <label className="filter-field">
          <span>Publication</span>
          <select
            value={published}
            onChange={(event) => {
              setPublished(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All</option>
            <option value="true">Published</option>
            <option value="false">Unpublished</option>
          </select>
        </label>

        <label className="filter-field">
          <span>Sort by</span>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            <option value="eventDate">Event date</option>
            <option value="title">Title</option>
          </select>
        </label>

        <button
          className="order-button"
          onClick={() => setOrder((current) => (current === 'asc' ? 'desc' : 'asc'))}
          title="Toggle sort order"
        >
          {order === 'asc' ? '↑ Asc' : '↓ Desc'}
        </button>
      </div>

      {loading ? (
        <div className="state-box">Loading events…</div>
      ) : error ? (
        <div className="state-box error">
          {error}. Check the backend API.
        </div>
      ) : filtered.length === 0 ? (
        <div className="state-box">No events found. Check back later!</div>
      ) : (
        <EventGrid events={filtered} />
      )}

      <div className="pagination">
        <span>
          Page {data?.page || 1} of {data?.totalPages || 1}
        </span>

        <div>
          <button
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
          >
            ← Previous
          </button>

          <button
            disabled={page >= (data?.totalPages || 1) || loading}
            onClick={() => setPage((current) => current + 1)}
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}