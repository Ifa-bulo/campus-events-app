# Campus Events

A full-stack campus event discovery and management application built with **NestJS**, **TypeScript**, and **Next.js**. Browse campus events, filter and sort listings, explore event sessions, and create events through a responsive web interface backed by a REST API.


## Features

### Frontend
- Responsive event discovery dashboard and event cards
- Event details and session browsing
- Create-event form with validation and feedback
- Search by event title
- Filter by category, location, and publication status
- Sorting and pagination
- Loading, error, empty, and not-found states
- Six distinct local event images for seeded events
- Next.js App Router and React; API requests use the Fetch API


### Backend
- NestJS REST API with controller/service/module separation
- In-memory event and session data (no database required for this exercise)
- Event listing, upcoming events, event details, and session endpoints
- Filtering, sorting, and pagination for event listing
- DTO-based create-event validation with `class-validator`
- Global `ValidationPipe` (`whitelist` and `transform`)
- Request logging middleware
- Optional API-key guard for event creation
- Timing interceptor for request execution duration
- `ParseIntPipe` demonstration endpoint


## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript, Fetch API |
| Backend | NestJS, TypeScript, Node.js, Express |
| Validation | `class-validator`, `class-transformer`, NestJS Pipes |
| Request lifecycle | Middleware, Guards, Interceptors, Pipes |
| Data | In-memory seed data |


## Project Structure

```text
campus-events/
├── backend/
│   ├── src/
│   │   ├── common/              # Middleware, guard, interceptor
│   │   ├── events/             # Event API, service, DTOs, sessions
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── .env.example
│   └── README.md
├── frontend/
│   ├── public/images/events/    # Local event artwork
│   ├── src/                    # Next.js application
│   └── .env.local.example
└── README.md
```


## Requirements

- Node.js and npm (a current LTS release recommended)
- Git
- Two terminal windows for running frontend and backend concurrently


## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/campus-events-app.git
cd campus-events-app
```

### 2. Run the backend

```bash
cd backend
npm install
cp .env.example .env
npm run start:dev
```

Backend base URL: `http://localhost:3001`  
API prefix: `http://localhost:3001/api`

### 3. Run the frontend
Open a second terminal from the repository root:


```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Frontend URL: `http://localhost:3000`

The frontend API URL is configured in `frontend/.env.local`:


```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
```

If your backend runs on a different port or host, update this value and restart Next.js.


## API Reference

Base URL: `http://localhost:3001/api`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/events` | List events; supports filtering, sorting, and pagination |
| `GET` | `/events/upcoming` | List upcoming events |
| `GET` | `/events/:id` | Get event details |
| `GET` | `/events/:id/sessions` | List sessions for an event |
| `GET` | `/events/:id/sessions/:sessionId` | Get a specific session belonging to an event |
| `GET` | `/events/page-check?page=2` | Demonstrate `ParseIntPipe` |
| `POST` | `/events` | Create an event; validates request body and optionally checks API key |


### Event list query parameters

The list endpoint supports query options implemented by the API, including category, location, publication status, sorting, and pagination. Example:


```http
GET /api/events?category=technology&page=1&limit=5&sortBy=eventDate&order=asc
```

The service applies filtering, sorting, then pagination. The response includes the items and pagination metadata.

### Create event

`POST /api/events`

Example request body:

```json
{
  "title": "Intro to Cloud Computing",
  "description": "A beginner-friendly campus workshop.",
  "location": "Engineering Block, Room 2",
  "eventDate": "2026-12-04T09:00:00.000Z",
  "category": "technology",
  "isPublished": true
}
```

Validation errors return `400 Bad Request`. When the optional API key is configured, a missing or incorrect key returns `401 Unauthorized`.


## Module 4: NestJS Request Lifecycle

This project demonstrates the following backend concepts:


| Component | Responsibility | Implemented example |
|---|---|---|
| Middleware | Runs early; inspects/logs requests | HTTP method, URL, response status |
| Guard | Controls whether a request can proceed | Optional API-key check on event creation |
| Interceptor | Wraps handler execution | Logs request execution time |
| Pipe | Validates or transforms input | DTO validation and `ParseIntPipe` |
| Controller | Maps routes to operations | Event and session endpoints |
| Service | Executes application logic | In-memory event/session operations |


### Optional API-key guard

To enable the demo guard for `POST /api/events`, set `CLASSROOM_API_KEY` in `backend/.env`:

```env
CLASSROOM_API_KEY=replace-with-a-local-demo-key
PORT=3001
```

Send the key in the request header:


```http
x-api-key: replace-with-a-local-demo-key
```

Leave `CLASSROOM_API_KEY` blank to run the frontend locally without the demo key requirement. **This guard is a learning example, not production authentication. Do not expose secrets in frontend code.**


## Testing

### Check the API

```bash
curl http://localhost:3001/api/events
curl http://localhost:3001/api/events/upcoming
curl http://localhost:3001/api/events/page-check?page=2
```

Invalid integer input should be rejected:

```bash
curl 'http://localhost:3001/api/events/page-check?page=abc'
```

### Test create-event validation

Submit the example JSON above to `POST /api/events`. Then try invalid data (for example an empty title or invalid date) and confirm the API returns `400 Bad Request`.


## Scripts

### Backend (`backend/`)

| Command | Description |
|---|---|
| `npm run start` | Start NestJS |
| `npm run start:dev` | Start NestJS in watch mode |
| `npm run build` | Build the backend |


### Frontend (`frontend/`)

| Command | Description |
|---|---|
| `npm run dev` | Run Next.js development server |
| `npm run build` | Build frontend for production |
| `npm run start` | Start production server after build |


## Data and Limitations

- Events and sessions are stored in memory; data resets when the backend restarts.
- This project is an educational implementation and does not include a persistent database.
- The API-key guard is a demonstration of NestJS guards, not a substitute for real authentication and authorization.
- Configure environment variables locally; do not commit `.env` or `.env.local` files.


## Submission / Demonstration Checklist

- [ ] Start backend and frontend successfully
- [ ] Browse the events dashboard and confirm all six event images render
- [ ] Filter, search, sort, and paginate events
- [ ] Open event details and session pages
- [ ] Create a valid event
- [ ] Confirm invalid event payload returns `400`
- [ ] Confirm invalid `page` query returns `400`
- [ ] Confirm request logs and timing appear in backend terminal
- [ ] If enabled, test the API-key guard with missing and valid keys
- [ ] Capture API testing evidence/screenshots


## License

This repository is an educational project. Add a license file if you intend to distribute or reuse it publicly.
