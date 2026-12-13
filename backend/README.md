# EventDesk Backend

**ENTERPRISE & LIVE TICKETING**

Express and TypeScript API for EventDesk event listings, authentication, and ticket bookings. Prisma persists data in SQLite.

## Overview and architecture

The backend follows a layered structure:

```text
routes → controllers → services → repositories
```

- `src/routes/` defines endpoints, authentication requirements, and request validation middleware.
- `src/controllers/` translates HTTP requests and responses.
- `src/services/` contains authentication, event, and booking business rules.
- `src/repositories/` contains Prisma database operations.
- `src/errors/` provides the shared `AppError` and Prisma error mapping.
- `src/validators/` defines request schemas with Zod.

Booking creation and cancellation run inside Prisma `$transaction` blocks. Booking uses a conditional atomic seat decrement, so concurrent requests cannot reserve more seats than are available. Each booking stores `totalPrice` calculated from the event's ticket price at booking time; later event price changes do not change that historical total.

`Event.totalSeats` tracks the event's capacity separately from `seatsAvailable`, so analytics can accurately report seats sold, occupancy, and projected revenue. Adding seats increases both values atomically.

## Prerequisites and environment setup

Install Node.js and npm, then run these commands from the repository root in PowerShell:

```powershell
Set-Location backend
npm install
Copy-Item .env.example .env
```

Set a strong, private `JWT_SECRET` in `.env` before using the API outside local development. The example value is only a placeholder.

| Variable | Purpose | Example / default |
| --- | --- | --- |
| `PORT` | Port used by the Express server. | `5000` |
| `DATABASE_URL` | Prisma SQLite connection URL. The example creates `prisma/dev.db`. | `file:./dev.db` |
| `JWT_SECRET` | Secret used to sign and verify JWTs. Required outside tests. | Replace the placeholder in `.env.example` with a strong secret. |
| `JWT_EXPIRES_IN` | Not currently read by the application. Access tokens currently expire after **1 hour**, configured in `src/services/auth.service.ts`. Setting this variable has no effect. | Not supported |

Create/update the SQLite database from the Prisma migrations, then seed the demo accounts and events:

```powershell
npx prisma migrate dev
npm run seed
```

### Seeded login credentials

| Role | Email | Password |
| --- | --- | --- |
| ADMIN | `admin@stagepass.com` | `Admin@123` |
| USER | `priya@stagepass.com` | `User@123` |

The seed also creates ten upcoming Indian events in the `Tech`, `Music`, `Design`, and `Food` categories, including low-seat and sold-out examples. Seeded passwords are for local development only.

## NPM scripts

Run these commands from `backend/`.

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server with `tsx watch`. |
| `npm run build` | Compile the TypeScript backend into `dist/`. |
| `npm start` | Start the compiled server; run `npm run build` first. |
| `npm test` | Run the Jest + Supertest suites (27 tests). |
| `npm test -- --coverage` | Run all 27 Jest + Supertest tests and generate coverage output. |
| `npm run seed` | Upsert the demo accounts and events. |
| `npm run prisma:seed` | Compatibility alias for `npm run seed`. |

## API reference

Send JSON request bodies with `Content-Type: application/json`. Authenticated endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Auth / Role | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a user; new accounts have the `USER` role. Returns a user object and JWT. |
| `POST` | `/api/auth/login` | Public | Authenticate with email and password; returns a user object and JWT. |
| `POST` | `/api/events` | Bearer JWT, `ADMIN` | Create an event. `eventCode` must be unique. |
| `GET` | `/api/events` | Public | List upcoming events. |
| `GET` | `/api/events/search` | Public | Search events using the optional query parameters below. |
| `PUT` | `/api/events/:id` | Bearer JWT, `ADMIN` | Update an event. |
| `DELETE` | `/api/events/:id` | Bearer JWT, `ADMIN` | Delete an event. |
| `POST` | `/api/events/:id/book` | Bearer JWT, signed-in user | Book one or more available tickets for an upcoming event. |
| `POST` | `/api/events/:id/add-seats` | Bearer JWT, `ADMIN` | Increase an event's available seat count. |
| `GET` | `/api/bookings/me` | Bearer JWT, signed-in user | List only the authenticated user's bookings. |
| `POST` | `/api/bookings/:id/cancel` | Bearer JWT, booking owner | Cancel a confirmed booking before the event starts and restore its seats. |

Event search accepts these optional query parameters: `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, and `maxPrice`. Dates should be valid date/time values; price and date ranges must be ordered.

### Book tickets

```http
POST /api/events/<event-id>/book
Authorization: Bearer <user-token>
Content-Type: application/json
```

Request:

```json
{
  "tickets": 2
}
```

The response is `201 Created` and contains the persisted booking, including the price snapshot:

```json
{
  "id": "<booking-id>",
  "userId": "<user-id>",
  "eventId": "<event-id>",
  "tickets": 2,
  "totalPrice": 50,
  "bookedAt": "2026-12-12T12:00:00.000Z",
  "status": "CONFIRMED"
}
```

Tickets must be a positive whole number. The event must be upcoming and have enough available seats.

### Add event seats

```http
POST /api/events/<event-id>/add-seats
Authorization: Bearer <admin-token>
Content-Type: application/json
```

Request:

```json
{
  "seats": 10
}
```

The response is `200 OK` and contains the updated event. The `seatsAvailable` value increases by the requested positive whole number:

```json
{
  "id": "<event-id>",
  "eventCode": "EVT-001",
  "name": "Example Concert",
  "venue": "Example Hall",
  "category": "Music",
  "dateTime": "2027-01-15T19:00:00.000Z",
  "ticketPrice": 25,
  "seatsAvailable": 110
}
```
