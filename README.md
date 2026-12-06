# Campus Fair | Campus Events Platform

A full-stack campus event management application built with **Next.js, React, TypeScript, NestJS, and Socket.IO**. The backend provides JWT authentication, resource-level authorization, event/session management, optional poster uploads and email notifications, API rate limiting, and authenticated real-time event updates.

This repository extends the existing Campus Events project to implement the seven-page **Campus Fair API Authorization Architecture** assignment and adds WebSocket functionality as an additional feature.

## Contents

- [Features](#features)
- [Technology](#technology)
- [Architecture](#architecture)
- [Authorization model](#authorization-model)
- [REST API](#rest-api)
- [WebSocket API](#websocket-api)
- [Run locally](#run-locally)
- [Test the authorization rules](#test-the-authorization-rules)
- [Environment variables](#environment-variables)
- [Project structure](#project-structure)
- [Security notes and limitations](#security-notes-and-limitations)

## Features

### Authentication and authorization
- JWT access and refresh tokens, password hashing, and authenticated user context.
- Three roles: `ADMIN`, `ORGANIZER`, and `STUDENT`.
- Event ownership enforced using `req.user.id === event.organizerId`.
- Session authorization inherited from the parent event.
- Separate role-level and resource-level checks.
- `403 Forbidden` for a signed-in student attempting a write operation.
- `404 Not Found` when an organizer attempts to access another organizer's event.
- Server-controlled ownership on event creation. `organizerId` is never accepted from the request body.

### Events and sessions
- Browse, search, filter, sort, and paginate events.
- View event details and sessions according to publication and ownership rules.
- Create events as an administrator or organizer.
- Update and delete events and sessions with service-level policy enforcement.
- Validate that a session belongs to the event ID in the URL.

### Additional capabilities
- Authenticated Socket.IO namespace for live event and session updates.
- Event poster upload using JPEG/PNG, a 5 MB limit, server-generated filenames, and signature checks.
- Private poster access through an authorization-checked endpoint.
- Optional SMTP email notification when an administrator updates another organizer's event.
- Global API rate limiting, stricter login/write/upload limits, request IDs, and structured request timing logs.
- Swagger API documentation.

## Technology

| Layer | Stack |
|---|---|
| Frontend | Next.js 15, React 19, TypeScript |
| Backend | NestJS 10, Node.js, TypeScript |
| Real-time | Socket.IO 4, NestJS WebSocket Gateway |
| Authentication | JWT, Passport, Argon2id |
| Validation | class-validator, class-transformer |
| API docs | Swagger / OpenAPI |
| Rate limiting | @nestjs/throttler |
| Email | Nodemailer (optional SMTP configuration) |
| Upload | Multer memory storage, server-side file signature validation |

## Architecture

The HTTP request pipeline is:

1. Global throttling.
2. Request ID middleware and request logging.
3. Existing JWT authentication guard.
4. Route-level `RolesGuard` for coarse role restrictions.
5. `EventAuthorizationGuard` for route resource checks.
6. DTO validation through the global `ValidationPipe`.
7. Controller delegates to one service method.
8. Service reloads the resource and repeats the policy check before mutation.
9. Gateway publishes the successful update to authorized event-room subscribers.

The controller does not implement ownership rules. `EventPolicy` is a reusable decision layer, and the service remains the final authority for business invariants even if it is called outside an HTTP controller.

## Authorization model

| Action | ADMIN | ORGANIZER | STUDENT |
|---|---|---|---|
| Create event | Allowed | Allowed; becomes owner | `403` |
| View published event and sessions | Allowed | Allowed | Allowed |
| View unpublished event | Allowed | Own events only | `404` |
| Update/delete event | Any event | Own events only | `403` |
| Create/update/delete session | Any event | Sessions under own events only | `403` |
| Upload event poster | Any event | Own events only | `403` |

### Ownership and HTTP responses

Ownership is established only from the authenticated principal: `req.user.id` is compared with the event's server-stored `organizerId`. A client cannot claim ownership by sending an `organizerId` in a request body.

- **403** means the authenticated role is not permitted to perform that action. For example, students cannot update events.
- **404** means the resource does not exist or is intentionally hidden from the caller. An organizer who requests another organizer's event receives the same `404` response as a missing event.
- **401** means authentication is missing or invalid.
- **429** means the client exceeded a configured rate limit.

### Where checks live

- `Roles` decorator and `RolesGuard`: route-level role gate. They do not query events or decide ownership.
- `EventPolicy`: pure `canManage`, `canView`, and assertion methods.
- `EventAuthorizationGuard`: early HTTP resource gate for protected event/session routes.
- `EventsService`: repeats the ownership check before every protected mutation and validates the session-parent relationship.
- `JwtAuthGuard`: existing JWT authentication; it is reused, not replaced.

For a session update, the API finds the parent event, finds the session under that event ID, checks the parent event's ownership, and only then applies allowed DTO fields. A session ID belonging to a different event is concealed with `404`.

## REST API

Base URL: `http://localhost:3001/api`

### Authentication

| Method | Route | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public, 5 requests / 60 seconds |
| POST | `/auth/refresh` | Public |
| GET | `/auth/me` | Authenticated |
| POST | `/auth/logout` | Authenticated |

### Events and sessions

| Method | Route | Access |
|---|---|---|
| GET | `/events` | Authenticated; filtered by visibility |
| GET | `/events/upcoming` | Authenticated; filtered by visibility |
| GET | `/events/:id` | Published, owner, or admin |
| GET | `/events/:id/sessions` | Same visibility as parent event |
| GET | `/events/:id/sessions/:sessionId` | Same visibility and parent check |
| POST | `/events` | Admin or organizer |
| PATCH | `/events/:id` | Admin or owning organizer |
| DELETE | `/events/:id` | Admin or owning organizer |
| PATCH | `/events/:id/sessions/:sessionId` | Admin or owning organizer |
| DELETE | `/events/:id/sessions/:sessionId` | Admin or owning organizer |
| POST | `/events/:id/poster` | Admin or owning organizer; multipart field `file` |
| GET | `/events/:id/poster` | Published event, owner, or admin |
| GET | `/health` | Public; excluded from throttling |

Send the access token as:

```http
Authorization: Bearer <accessToken>
```

Swagger UI: `http://localhost:3001/api/docs`

## WebSocket API

The real-time gateway uses Socket.IO at:

```text
ws://localhost:3001/events
```

The client must authenticate during the Socket.IO handshake with the JWT access token:

```ts
import { io } from 'socket.io-client';

const socket = io('http://localhost:3001/events', {
  transports: ['websocket'],
  auth: { token: accessToken },
});

socket.on('connection:ready', (user) => {
  console.log('Connected as', user.userId);
});

socket.emit('event:join', { eventId: 'evt-101' });

socket.on('event:updated', (event) => {
  // Refresh or update the event view.
});

socket.on('session:updated', (session) => {
  // Refresh or update the session view.
});

socket.on('events:changed', (change) => {
  // Optional broad notification for event-list refresh.
});
```

### Client-to-server messages

| Message | Payload | Behavior |
|---|---|---|
| `event:join` | `{ eventId: string }` | Joins the event room only if the authenticated user may view that event |
| `event:leave` | `{ eventId: string }` | Leaves the event room |

### Server-to-client messages

| Message | Payload |
|---|---|
| `connection:ready` | Authenticated user ID and roles |
| `event:updated` | Updated event, sent to its event room |
| `session:updated` | Updated session, sent to its parent event room |
| `events:changed` | Event-list change notification |
| `exception` | Authentication or room-access error |

The gateway verifies the JWT and resolves the user on connection. Room subscription uses the same `EventPolicy.canView` decision as HTTP event visibility. An unauthenticated or invalid-token connection is disconnected. The backend emits update messages only after the REST service has completed a successful update.

Frontend helper functions are available in `frontend/src/services/realtimeService.ts`. They are provided as a reusable service for event pages to subscribe when a live view is needed; the existing page layouts are preserved.

## Run locally

### Prerequisites

- Node.js 20 or later
- npm
- Git

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd campus-events
```

### 2. Start the backend

```bash
cd backend
npm install
cp .env.example .env
```

Set unique secrets in `backend/.env`. Generate secure values with:

```bash
openssl rand -hex 32
```

Use different values for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.

Start the API:

```bash
npm run start:dev
```

Backend URL: `http://localhost:3001`

### 3. Register the assessment users

Register the following accounts using `POST /api/auth/register`. Use your own strong test passwords.

| Email | Local development role | Expected demo ID |
|---|---|---|
| `admin@campus.test` | `ADMIN` | `user-1` |
| `organizer10@campus.test` | `ORGANIZER` | `user-10` |
| `organizer20@campus.test` | `ORGANIZER` | `user-20` |
| `student@campus.test` | `STUDENT` | `user-30` |

The roles are assigned by the backend's local `DEMO_ROLE_ASSIGNMENTS` environment variable. They are not accepted from registration input and are disabled in production. Since this project currently uses in-memory users, register the accounts again after restarting the backend.

### 4. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.local.example .env.local
```

Set:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
NEXT_PUBLIC_WS_URL=http://localhost:3001/events
```

Run:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Test the authorization rules

Run automated policy tests:

```bash
cd backend
npm test
```

Build the backend:

```bash
npm run build
```

Build the frontend:

```bash
cd ../frontend
npm run build
```

### Required manual API test matrix

Use four different registered users and their own access tokens. The seed events and sessions include:

- `evt-101`, owned by `user-10`
- `evt-102`, owned by `user-20`
- `ses-201` and `ses-202`, under `evt-101`
- `ses-203` and `ses-204`, under `evt-102`

| # | Request scenario | Expected |
|---|---|---:|
| 1 | Admin updates `evt-102` | `200` |
| 2 | Organizer `user-10` updates own `evt-101` | `200` |
| 3 | Organizer `user-10` updates `evt-102` | `404` |
| 4 | Student updates `evt-101` | `403` |
| 5 | Organizer `user-10` updates `ses-201` under `evt-101` | `200` |
| 6 | Organizer `user-10` updates `ses-203` under `evt-102` | `404` |
| 7 | Student updates a session | `403` |
| 8 | Allowed role requests a missing event | `404` |
| 9 | Session ID is paired with the wrong event ID | `404` |

Additional feature checks:

- Upload a valid JPEG/PNG poster to an owned event.
- Verify a 10 MB file is rejected and a renamed executable is rejected.
- Verify a poster for an unpublished event is not visible to a student.
- Make six login attempts within one minute; the sixth should be throttled.
- Update an organizer's event as admin and verify the configured SMTP sandbox receives one notification.
- Connect a student socket and verify joining a published event succeeds while joining an unpublished event fails.
- Update an event/session over REST and verify the subscribed room receives the corresponding WebSocket update.

**Evidence note:** Automated unit tests are included for the policy decisions. The HTTP and WebSocket scenarios above are manual verification steps; capture your own Postman/REST Client screenshots and test results when running the application. No test screenshots or external SMTP delivery are represented as already completed.

## Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | Backend HTTP port (default `3001`) |
| `FRONTEND_ORIGIN` | Allowed frontend origin for HTTP and Socket.IO |
| `JWT_ACCESS_SECRET` | Access-token signing/verification secret |
| `JWT_REFRESH_SECRET` | Refresh-token secret |
| `NODE_ENV` | Runtime environment |
| `DEMO_ROLE_ASSIGNMENTS` | Local-only email-to-role assignments |
| `SMTP_HOST` | Optional SMTP server |
| `SMTP_PORT` | SMTP port (default `587`) |
| `SMTP_USER` | SMTP username |
| `SMTP_PASS` | SMTP password |
| `SMTP_FROM` | Optional sender address |
| `NEXT_PUBLIC_API_BASE_URL` | Frontend REST API URL |
| `NEXT_PUBLIC_WS_URL` | Frontend Socket.IO namespace URL |

## Project structure

```text
campus-events/
├── backend/
│   ├── src/
│   │   ├── auth/                 # JWT authentication and role guards
│   │   ├── common/               # Request logging and timing
│   │   ├── events/               # Events, sessions, policy, REST and gateway
│   │   ├── health/               # Health endpoint
│   │   ├── mail/                 # Optional SMTP notifications
│   │   └── users/                # In-memory user repository
│   ├── requests.http
│   └── .env.example
├── frontend/
│   ├── public/images/events/
│   └── src/
│       ├── app/
│       ├── components/
│       ├── services/             # REST, auth and WebSocket clients
│       └── types/
└── README.md
```

## Security notes and limitations

- **In-memory data:** events, sessions, users, and refresh-token hashes are stored in memory. They reset when the backend restarts. A persistent database is needed for production.
- **WebSocket scaling:** the current Socket.IO gateway uses the default in-process adapter. Multi-instance deployment needs a shared adapter such as Redis.
- **Token storage:** the existing frontend stores access and refresh tokens in `localStorage` for this learning project. A production design should use hardened cookie-based refresh-token storage and review XSS/CSRF protections.
- **Upload validation:** the API checks allowed MIME types and JPEG/PNG file signatures, limits files to 5 MB, and generates filenames. Production should also consider image decoding/re-encoding, malware scanning, storage outside the application host, and quotas.
- **SMTP:** email is optional. If SMTP is not configured, the event update still succeeds and a warning is logged. Use a sandbox inbox for development.
- **Rate limiting:** the default throttler uses in-memory counters. A shared store is needed across multiple backend instances. Configure trusted proxy handling when deploying behind a reverse proxy.
- **Demo roles:** `DEMO_ROLE_ASSIGNMENTS` is a local assessment convenience only and is ignored in production.

## Assignment alignment

This implementation follows the supplied Campus Fair Architecture document: role and ownership rules, event and session parent relationship, service-level policy checks, the 403/404 distinction, and the requested README explanation. Poster upload, email, and throttling are the document's additional sections. Authenticated WebSocket event updates are an extra project enhancement.

