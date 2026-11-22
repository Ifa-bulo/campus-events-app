# Campus Events Application

A Campus Events application with a NestJS API and a Next.js frontend, built to the provided Day 56 API exercise and frontend student guide.

## Project folders
- `backend/` — NestJS API, in-memory event/session data, filtering, sorting, pagination, validation.
- `frontend/` — Next.js App Router frontend using TypeScript and native Fetch.

## Start the backend
```bash
cd backend
npm install
npm run start:dev
```
API base: `http://localhost:3001/api`

## Start the frontend
In a second terminal:
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```
Open `http://localhost:3000`.

The frontend's `.env.local` should contain:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
```
Restart Next.js after changing this environment file.

## API routes
- `GET /api/events` — list, filter, sort, paginate
- `GET /api/events/upcoming` — events dated today or later
- `GET /api/events/:id` — event detail
- `GET /api/events/:id/sessions` — sessions for event
- `GET /api/events/:id/sessions/:sessionId` — session detail under its event
- `POST /api/events` — create event

List query parameters: `category`, `location`, `isPublished`, `sortBy` (`eventDate` or `title`), `order` (`asc` or `desc`), `page`, `limit`.

## Frontend pages
- `/` — home/dashboard and upcoming events
- `/events` — event listing with filters, title search, sorting, pagination
- `/events/:id` — event details and its sessions
- `/events/:id/sessions/:sessionId` — session details
- `/create-event` — create event form

## Notes
- Data storage is in memory; restarting the backend resets created events.
- API and frontend are separate processes. Backend defaults to port 3001 so the Next.js frontend can use port 3000.
- No database is required for this exercise.
