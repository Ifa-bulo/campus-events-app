# Campus Events — Full-Stack Application with JWT Authentication

A full-stack campus events platform built with **NestJS, TypeScript, Next.js and React**. It supports event discovery, event details, sessions, filtering, sorting, pagination, event creation, and a JWT authentication flow.

## Features

### Campus events
- Browse events and upcoming events.
- View event details and associated sessions.
- Filter by category, location and publication status.
- Sort by event date or title; paginate results.
- Create events after authentication.
- Six distinct local event images in `frontend/public/images/events`.

### Authentication (Day 61)
- Register with email and password.
- Hash passwords using Argon2id.
- Reject duplicate email addresses with `409 Conflict`.
- Login issues a 15-minute access token and 7-day refresh token.
- Access and refresh tokens use separate secrets and HS256.
- Refresh tokens are stored only as Argon2 hashes and rotate on refresh.
- Passport JWT strategy validates Bearer access tokens and attaches the safe user to `req.user`.
- Global `APP_GUARD` protects routes by default; `@Public()` marks only register, login and refresh public. Event API routes, `/auth/me` and logout require a valid access token.
- Logout clears the stored refresh-token hash.
- Swagger UI supports Bearer authentication.

## Project structure

```text
campus-events/
├── backend/
│   ├── src/
│   │   ├── auth/        # DTOs, service, controller, JWT strategy and guard
│   │   ├── users/       # in-memory user repository for this exercise
│   │   ├── events/      # event API and business logic
│   │   ├── common/      # request middleware and timing interceptor
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── requests.http
│   └── .env.example
└── frontend/
    ├── public/images/events/
    └── src/
        ├── app/         # Next.js App Router pages
        ├── components/
        ├── services/
        └── types/
```

## Requirements
- Node.js 20 or later recommended.
- npm.
- Two terminals for backend and frontend.

## Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Replace both JWT secret placeholders with different, long random values. For example, generate each independently with:

```bash
openssl rand -hex 32
```

Never commit `.env` or real secrets.

Start the API:

```bash
npm run start:dev
```

API base URL: `http://localhost:3001/api`  
Swagger: `http://localhost:3001/api/docs`

## Frontend setup

In another terminal:

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Frontend API configuration:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
```

## Authentication endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Verify credentials and issue token pair |
| POST | `/api/auth/refresh` | Public | Verify and rotate refresh token |
| GET | `/api/auth/me` | Protected | Return authenticated user |
| POST | `/api/auth/logout` | Protected | Clear refresh-token hash |

### Register

```json
{ "email": "student@example.com", "password": "StrongPass123" }
```

The response returns safe user details only. It never returns `passwordHash` or `refreshHash`. Roles are assigned by the server (`student`); client-submitted roles are rejected by the global validation pipe.

### Login

```json
{ "email": "student@example.com", "password": "StrongPass123" }
```

The response contains `user`, `accessToken`, `refreshToken`, `tokenType` and `expiresIn`. Unknown email and incorrect password both return the same `401 Unauthorized` message.

### Protected request

```http
Authorization: Bearer <accessToken>
```

### Refresh

```json
{ "refreshToken": "<refreshToken>" }
```

A successful refresh issues a new token pair and replaces the stored Argon2 refresh hash. The previous refresh token can no longer be reused.

### Logout

Send `POST /api/auth/logout` with a valid access token. This clears the refresh hash. An already-issued access token remains valid until it expires; immediate access-token revocation would require additional server-side state.

## Event API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/events` | List, filter, sort and paginate events |
| GET | `/api/events/upcoming` | Upcoming events |
| GET | `/api/events/:id` | Event details |
| GET | `/api/events/:id/sessions` | Sessions for an event |
| GET | `/api/events/:id/sessions/:sessionId` | One session belonging to the event |
| POST | `/api/events` | Create event (JWT protected) |

The `page-check` route remains as a learning demonstration of `ParseIntPipe`.

## Testing

Use `backend/requests.http` with the VS Code REST Client extension, or use Postman/Thunder Client. Test at least:

1. Register a valid user.
2. Register the same email again (409).
3. Register invalid email/password (400).
4. Submit an extra `roles` field (400).
5. Login with correct credentials (200).
6. Login with wrong password and unknown email (same 401).
7. Call `/auth/me` without a token (401).
8. Call `/auth/me` with a valid token (200).
9. Tamper with or expire an access token (401).
10. Refresh with the current refresh token (200).
11. Reuse the old refresh token after rotation (401).
12. Refresh after logout (401).

## Important implementation scope and limitations

- The uploaded project did not contain a database or existing user repository. To keep this assessment runnable without introducing an unrelated database, the user repository is implemented in memory. **Registered users and refresh hashes are lost when the backend restarts.** Replace `UsersService` with your course project's persistent user repository before production.
- The browser demo stores access and refresh tokens in `localStorage` for straightforward classroom integration. For production, prefer secure, HttpOnly, SameSite cookies for refresh tokens and a considered access-token storage strategy; protect against XSS and CSRF as appropriate.
- This is an educational assessment implementation, not a production identity platform.
- Do not put secrets in `NEXT_PUBLIC_` variables or commit `.env`.

## Build checks

```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```
