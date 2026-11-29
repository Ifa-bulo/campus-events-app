# Campus Events API

NestJS REST API for the Campus Events Platform. Includes JWT authentication, event/session management, role-based authorization, and resource ownership enforcement.

## Authorization summary
- `ADMIN`: can view and update all events and sessions.
- `ORGANIZER`: can create events and can view/update only events they own and sessions belonging to those events.
- `STUDENT`: can view published events and sessions; cannot create or update events/sessions.
- Ownership is derived from the authenticated JWT principal (`req.user.id`), never from request input.
- Organizer access to another organizer's event is concealed with `404`; student update attempts on existing resources return `403`.
- Session updates validate that the session belongs to the event in the route.

See the root `README.md` for setup, test accounts, endpoints, and the Day 62 test checklist.
