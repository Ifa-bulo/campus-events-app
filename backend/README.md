# Campus Events API — Module 4 update


## New backend concepts implemented
- **LoggerMiddleware** logs request method, URL, timestamp, and final response status.
- **ApiKeyGuard** protects `POST /api/events` when `CLASSROOM_API_KEY` is configured. If the variable is blank, the guard is intentionally bypassed for local frontend/demo use.
- **TimingInterceptor** logs request start and duration without changing the response body.
- **ValidationPipe** is global in `main.ts` (`whitelist` and `transform`) and validates `CreateEventDto` before the controller/service receives it.
- **ParseIntPipe** is demonstrated by `GET /api/events/page-check?page=2`; invalid numeric input returns `400`.

## Run
```bash
npm install
cp .env.example .env
npm run start:dev
```
API base URL: `http://localhost:3001/api`

## Test
```http
GET http://localhost:3001/api/events
GET http://localhost:3001/api/events/page-check?page=2
GET http://localhost:3001/api/events/page-check?page=hello
POST http://localhost:3001/api/events
Content-Type: application/json

{
  "title": "Intro to Cloud Computing",
  "description": "A beginner-friendly campus workshop.",
  "location": "Engineering Block, Room 2",
  "eventDate": "2026-12-04T09:00:00.000Z",
  "category": "technology",
  "isPublished": true
}
```
When `CLASSROOM_API_KEY` is set, add `x-api-key: <configured value>` to the POST request. A missing/wrong key returns `401`. Invalid DTO data returns `400`.
