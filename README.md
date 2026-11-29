# Campus Events Platform

A full-stack campus event management platform built with **NestJS, Next.js, React, and TypeScript**. It supports event discovery, event sessions, event creation, JWT authentication, and resource-level authorization based on user roles and event ownership.

The  authorization update builds on the existing JWT implementation. It does not introduce a second authentication system.

## Key Features

### Event Management
- Browse and search events with category, location, and publication filters.
- Sort and paginate event listings.
- View event details and related sessions.
- Create events through authenticated API requests.
- Update and delete events and sessions with resource ownership enforcement.
- Students can view published events and their sessions only.

### Authentication
- User registration and login.
- Argon2id password hashing.
- JWT access and refresh tokens.
- Refresh-token rotation and hash storage.
- Global JWT authentication guard with `@Public()` exceptions.
- Authenticated user information through `/api/auth/me`.
- Swagger documentation with Bearer token support.

### Authorization (Day 62)
- `ADMIN` can update any event and session.
- `ORGANIZER` can view and update only events they own and manage sessions under those events.
- `STUDENT` can read published events and sessions but cannot create or update events or sessions.
- Event ownership is taken from `req.user.id`; `organizerId` is never accepted from the request body.
- Session updates validate that the session belongs to the event in the URL.
- An organizer accessing another organizer's event receives `404` to conceal resource existence.
- A student attempting to update an existing resource receives `403`.
- Authorization is checked in both the policy-aware guard and the service layer.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Backend | NestJS, Node.js, TypeScript |
| Authentication | JWT, Passport, Argon2id |
| API documentation | Swagger / OpenAPI |
| Validation | class-validator, class-transformer |
| HTTP client | Native Fetch API |

## Project Structure

```text
campus-events/
├── backend/
│   ├── src/
│   │   ├── auth/                 # JWT authentication
│   │   ├── users/                # In-memory user repository
│   │   ├── events/               # Events, sessions and authorization policy
│   │   │   ├── dto/
│   │   │   ├── event-policy.ts
│   │   │   ├── event-authorization.guard.ts
│   │   │   ├── events.controller.ts
│   │   │   └── events.service.ts
│   │   └── common/               # Logger middleware and timing interceptor
│   ├── requests.http             # API and authorization test cases
│   └── .env.example
├── frontend/
│   ├── public/images/events/     # Local event images
│   └── src/
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 20 or later
- npm
- Git

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd campus-events
```

### 2. Configure and start the backend

```bash
cd backend
npm install
cp .env.example .env
```

Set unique secrets in `backend/.env`:

```env
PORT=3001
FRONTEND_ORIGIN=http://localhost:3000
JWT_ACCESS_SECRET=<strong-random-access-secret>
JWT_REFRESH_SECRET=<different-strong-random-refresh-secret>
NODE_ENV=development
DEMO_ROLE_ASSIGNMENTS=admin@campus.test:ADMIN,organizer10@campus.test:ORGANIZER,organizer20@campus.test:ORGANIZER
```

Generate secrets with:

```bash
openssl rand -hex 32
```

Use different values for the access and refresh secrets. The `DEMO_ROLE_ASSIGNMENTS` setting is a local assessment convenience. It is ignored when `NODE_ENV=production`; never use demo role assignment as a production role-management system.

Start the backend:

```bash
npm run start:dev
```

API base URL: `http://localhost:3001/api`  
Swagger UI: `http://localhost:3001/api/docs`

### 3. Register assessment users

Register these four accounts using `POST /api/auth/register` (use your own strong test passwords):

| Email | Assigned role in local development | Sample user ID |
|---|---|---|
| `admin@campus.test` | `ADMIN` | `user-1` |
| `organizer10@campus.test` | `ORGANIZER` | `user-10` |
| `organizer20@campus.test` | `ORGANIZER` | `user-20` |
| `student@campus.test` | `STUDENT` | `user-30` |

The roles are assigned by backend environment configuration, not by a client-supplied registration field. Restarting the backend clears the in-memory accounts; register them again after a restart.

### 4. Configure and start the frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.local.example .env.local
```

Set:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Authorization Rules

| Role | Read events | Create events | Update/delete event/session |
|---|---|---|---|
| `ADMIN` | All events | Yes | Any event/session |
| `ORGANIZER` | Own events only | Yes | Only own events and their sessions |
| `STUDENT` | Published events only | No | No |

### Ownership and status-code behavior

1. The controller obtains the authenticated principal from `req.user`.
2. The policy-aware guard loads the target event.
3. For a session update, the guard verifies that the session exists under the event ID in the URL before checking ownership.
4. `EventPolicy` evaluates role and ownership.
5. The service repeats the authorization check immediately before mutation, protecting the business invariant if another code path calls the service directly.

| Scenario | Expected response |
|---|---:|
| Admin updates any existing event/session | `200 OK` |
| Organizer updates an event/session they own | `200 OK` |
| Organizer attempts another organizer's event/session | `404 Not Found` |
| Student attempts to update an existing event/session | `403 Forbidden` |
| Event or session does not exist | `404 Not Found` |
| Session ID does not belong to the URL event | `404 Not Found` |

Organizers receive only their own events in list/upcoming responses; attempts to fetch another organizer's event are concealed with `404`. Students receive only published events. The `organizerId` property is stored on each event. For newly created events, the service sets it from the authenticated user's ID. The API DTOs do not expose `organizerId` as a client-controlled field.

## API Endpoints

Base URL: `/api`

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| POST | `/auth/refresh` | Public |
| GET | `/auth/me` | Authenticated |
| POST | `/auth/logout` | Authenticated |

### Events and Sessions

| Method | Endpoint | Access / rule |
|---|---|---|
| GET | `/events` | Authenticated; students receive published events only |
| GET | `/events/upcoming` | Authenticated; students receive published events only |
| GET | `/events/:id` | Authenticated; students cannot view unpublished events |
| GET | `/events/:id/sessions` | Follows parent event visibility |
| GET | `/events/:id/sessions/:sessionId` | Follows parent event visibility and parent relationship |
| POST | `/events` | Admin or organizer |
| PATCH | `/events/:id` | Admin or owning organizer |
| DELETE | `/events/:id` | Admin or owning organizer |
| PATCH | `/events/:id/sessions/:sessionId` | Admin or organizer who owns the parent event |
| DELETE | `/events/:id/sessions/:sessionId` | Admin or organizer who owns the parent event |

Send the access token in the request header:

```http
Authorization: Bearer <accessToken>
```

## Testing Authorization

The file `backend/requests.http` contains request examples for the required cases. Open it in VS Code with the REST Client extension, replace or set the token variables, and execute each request.

The assessment scenarios include:

1. Admin updates `evt-102` — `200`.
2. Organizer `user-10` updates own event `evt-101` — `200`.
3. Organizer `user-10` updates `evt-102`, owned by `user-20` — `404`.
4. Student updates `evt-101` — `403`.
5. Organizer `user-10` updates session `ses-201` under `evt-101` — `200`.
6. Organizer `user-10` updates session `ses-203` under `evt-102` — `404`.
7. Student updates a session — `403`.
8. A request references a missing event — `404`.
9. A session ID is paired with the wrong event ID — `404`.

Use the login endpoint to obtain each account's access token. Save screenshots or export the REST Client/Postman results as assessment evidence.

## Build Verification

Backend:

```bash
cd backend
npm run build
```

Frontend:

```bash
cd frontend
npm run build
```

## Current Limitations and Production Considerations

- Events, sessions, users, and refresh-token hashes are held in memory. They are lost when the backend restarts.
- The demo role assignment uses local environment configuration. A production application should use persisted roles and a controlled administrative role-management workflow.
- The frontend demo stores tokens in `localStorage`. A production design should use a hardened token-storage approach, commonly HttpOnly, Secure, SameSite cookies for refresh tokens.
- Logout invalidates the stored refresh token; an already-issued access token remains valid until its short expiry.
- Production deployment should add a persistent database, automated unit/integration tests, rate limiting, audit logging, and security review.

## Learning Outcomes

This project demonstrates full-stack development, REST API design, NestJS modules and services, JWT authentication, role-based authorization, resource ownership policies, service-level business invariants, DTO validation, middleware, guards, interceptors, and frontend/API integration.

**Project status:** Educational project / active development.
