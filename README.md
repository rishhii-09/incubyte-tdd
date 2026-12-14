# EventDesk — Live Event Ticketing

EventDesk is a full-stack event discovery and ticket-booking application for Indian events. Users can find events, book tickets, and manage their bookings; admins can manage event inventory and view sales-capacity analytics. The backend API was developed test-first with Jest and Supertest.

## Live Demo

- **live URL :** (https://incubyte-1rbc11q4f-rishi-patel-09.vercel.app/)
  
 ### Admin Access (Demo Credentials)

To test admin-only features—creating events in **Organizer Studio** and viewing **Analytics & Reports**
| Role | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Admin** | `incubyte@gmail.com` | `tdd123456` | Access **Organizer Studio** (create events) and **Analytics & Reports** |

  
## Table of Contents

- [1. Summary](#1-summary)
- [2. Features](#2-features)
- [3. Tech Stack](#3-tech-stack)
- [4. Architecture and Folder Map](#4-architecture-and-folder-map)
- [5. API Reference](#5-api-reference)
- [6. Business Rules in Brief](#6-business-rules-in-brief)
- [7. Local Setup and Configuration](#7-local-setup-and-configuration)
- [8. Accounts and Demo Data](#8-accounts-and-demo-data)
- [9. Running the Tests](#9-running-the-tests)
- [10. Design Decisions and Trade-offs](#10-design-decisions-and-trade-offs)
- [11. My AI Usage](#11-my-ai-usage)

## 1. Summary

EventDesk separates a React/Vite client from a Node.js/Express API. The API uses Prisma with a persistent SQLite database. The backend was built test-first; the current Jest/Supertest suites exercise authentication, event management, bookings, and seeding. 
## 2. Features
## Screenshots

### Authentication & Event Discovery
| Sign In | Events Dashboard |
| :---: | :---: |
| ![Sign In](screenshots/auth-signin.png) | ![Events Dashboard](screenshots/events-dashboard.png) |

| Sold Out State | Checkout & Payment |
| :---: | :---: |
| ![Sold Out State](screenshots/soldout_state.png) | ![Checkout and Payment](screenshots/checkout-payment.png) |

### User Bookings & Profile
| My Bookings | My Profile & History |
| :---: | :---: |
| ![My Bookings](screenshots/my-bookings.png) | ![My Profile and History](screenshots/my-profile-history.png) |

### Admin Studio & Test Report
| Organizer Studio | Analytics & Reports |
| :---: | :---: |
| ![Organizer Studio](screenshots/admin-organizer-studio.png) | ![Analytics and Reports](screenshots/admin-analytics-reports.png) |

| Backend Test & Coverage Report |
| :---: |
| ![Test Report](screenshots/test-report.png) |
### For Users

- Register and sign in; new registrations receive the `USER` role.
- Browse upcoming events and search by name, venue, category, date range, and ticket-price range.
- Select ticket quantity and complete a two-step demo checkout using UPI, Card, or NetBanking.
- View booking references, payment-method labels, and booking history; cancel confirmed bookings before an event starts.
- View profile and booking totals, print a booking pass, and choose compact or comfortable pass density.

### For Admins

- Create, edit, and delete events in Organizer Studio.
- Add seats to event inventory.
- View upcoming-event inventory and analytics, including capacity, occupancy, category seat fill, and projected revenue at full capacity.
- Access admin pages only while signed in with the `ADMIN` role.

### Everywhere

- Light-mist surfaces, white cards, Terracotta Coral actions, and INR (`en-IN`) price formatting.
- Loading, error, and empty states on data-driven screens, with responsive layouts.
- Shared API error handling; an expired or unauthorized session clears stored credentials and redirects to sign-in.
- Checkout records the selected payment-method label in browser storage. It is a demo only: no payment is processed or charged.

## 3. Tech Stack

The repository is a Node.js/TypeScript project. It does not contain `requirements.txt` or `pyproject.toml`; Python, FastAPI, and pytest are not used.

| Area | Actual tools |
| --- | --- |
| Backend | Node.js, TypeScript, Express 4, Zod 4, `jsonwebtoken`, `bcryptjs` |
| Database | SQLite file, Prisma ORM/client 6 |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7, Lucide icons |
| Testing | Jest 29, ts-jest, Supertest 7 (backend); no frontend test runner is configured |
| Quality / Tooling | TypeScript builds; Oxlint for the frontend; npm scripts and lockfiles |

Dependency versions are declared in [`backend/package.json`](backend/package.json) and [`frontend/package.json`](frontend/package.json).

## 4. Architecture and Folder Map

### Request flow

```text
Browser
  -> HTTP / Express app
  -> routes and middleware (auth, role checks, request validation)
  -> controllers
  -> services (domain rules)
  -> repositories (Prisma queries and transactions)
  -> Prisma schema/client
  -> SQLite database file
```

### Layer responsibilities

| Layer | Owns | Never |
| --- | --- | --- |
| Routes and middleware | URL/method wiring, authentication, role checks, request validation | Domain calculations or database queries |
| Controllers | Translate HTTP input into service calls and choose status/body | Prisma access or business policy |
| Services | Authentication, event, and booking rules; map domain failures | HTTP request/response handling |
| Repositories | Prisma reads/writes and atomic database transactions | HTTP status codes or response formatting |
| Prisma schema | SQLite-backed models, relations, defaults, and unique constraints | Application-level authorization or workflow rules |

### Folder map

```text
.
├── .github/
│   └── copilot-instructions.md
├── prompts/
│   ├── copilot-chat.md
│   ├── planning-claude.md
│   └── README
├── screenshots/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── controllers/
│   │   ├── errors/
│   │   ├── middleware/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   ├── validators/
│   │   ├── app.ts
│   │   ├── app.test.ts
│   │   └── server.ts
│   ├── tests/
│   │   ├── auth.test.ts
│   │   ├── bookings.test.ts
│   │   ├── events.test.ts
│   │   └── seed.test.ts
│   ├── .env.example
│   ├── jest.config.cjs
│   ├── package.json
│   └── README.md
└── frontend/
    ├── src/
    │   ├── api/
    │   ├── assets/
    │   ├── auth/
    │   ├── components/
    │   ├── pages/
    │   ├── utils/
    │   ├── App.tsx
    │   ├── index.css
    │   └── main.tsx
    ├── .env.example
    ├── package.json
    ├── vite.config.ts
    └── README.md
```

`backend/src/app.ts` configures the Express application without starting a listener; `backend/src/server.ts` starts it. The frontend separates API access, auth state, shared components, pages, and UI utilities.

## 5. API Reference

Authenticated routes require `Authorization: Bearer <token>`. Admin routes additionally require the `ADMIN` role. Unless noted, request validation failures return `400`; unexpected server failures return `500`.

| Method | Path | Access | Success status and body | Typical refusals / error codes |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | `201` — `{ user: { id, name, email, role }, token }` (`role` is `USER`) | `400` invalid input; `409` email already exists |
| `POST` | `/api/auth/login` | Public | `200` — `{ user: { id, name, email, role }, token }` | `400` invalid input; `401` invalid email/password |
| `GET` | `/api/events` | Public | `200` — `Event[]`, upcoming events ordered by date | — |
| `GET` | `/api/events/search` | Public | `200` — matching `Event[]`, ordered by date | `400` invalid filters or reversed ranges |
| `POST` | `/api/events` | Admin | `201` — created `Event` | `400` invalid event; `401` unauthenticated; `403` not admin; `409` duplicate `eventCode` |
| `PUT` | `/api/events/:id` | Admin | `200` — updated `Event` | `400` invalid input/capacity; `401`; `403`; `404` event missing; `409` duplicate `eventCode` |
| `DELETE` | `/api/events/:id` | Admin | `204` — no response body | `401`; `403`; `404` event missing |
| `POST` | `/api/events/:id/book` | Authenticated user | `201` — `{ id, userId, eventId, tickets, totalPrice, bookedAt, status }` | `400` invalid quantity, event started, or insufficient seats; `401`; `404` event missing |
| `POST` | `/api/events/:id/add-seats` | Admin | `200` — updated `Event` | `400` invalid seat count; `401`; `403`; `404` event missing |
| `GET` | `/api/bookings/me` | Authenticated user | `200` — `Booking[]`, each with its related `event` | `401` unauthenticated |
| `POST` | `/api/bookings/:id/cancel` | Booking owner | `200` — updated `Booking` with `status: "CANCELLED"` | `400` already cancelled or event started; `401`; `403` not the owner; `404` booking missing |

Event creation and update use the same validated fields: `eventCode`, `name`, `venue`, `category`, `dateTime`, `ticketPrice`, and `seatsAvailable`; `totalSeats` is optional. Update is a full event payload, not a partial patch.

`GET /api/events/search` accepts optional query parameters:

| Parameter | Meaning |
| --- | --- |
| `name` | Name substring |
| `venue` | Venue substring |
| `category` | Category substring |
| `startDate`, `endDate` | Inclusive date/time range |
| `minPrice`, `maxPrice` | Inclusive ticket-price range |

Date and price ranges must be ordered. Unlike `GET /api/events`, the search query does not automatically exclude past events; use `startDate` when an upcoming-only search is needed.

The backend error handler returns an `AppError` message in this JSON envelope (example emitted when inventory is insufficient):

```json
{
  "message": "Not enough seats are available"
}
```

Zod validation errors use `{ "message": "Invalid request data", "errors": [{ "path": "...", "message": "..." }] }`.

## 6. Business Rules in Brief

There is no `PLAN.md`, so this section has no plan-rule IDs.

- Registration always creates a `USER`; the public API has no admin-registration route. Passwords are hashed with bcryptjs.
- Access tokens contain the user ID and role and expire after one hour. Protected API routes verify the token; admin routes require `ADMIN`.
- Event codes and user emails are unique. Event categories are non-empty strings at the API boundary; the frontend offers `Tech`, `Music`, `Design`, and `Food`.
- Event prices must be finite and non-negative. Available seats and total capacity must be non-negative integers, and `totalSeats` cannot be less than `seatsAvailable`.
- A booking requires a positive whole-number ticket count, an event that has not started, and enough inventory. The stored `totalPrice` is the event price at booking time multiplied by the number of tickets.
- Booking creation runs in a Prisma transaction with a conditional seat decrement. The booking is created only if the requested seats can be reserved, preventing concurrent requests from overselling inventory.
- Cancellation is restricted to the booking owner, a confirmed booking, and an event that has not started. The transaction changes status and restores the reserved seats.
- Adding seats is transactional and increases both `seatsAvailable` and `totalSeats`.

## 7. Local Setup and Configuration

Install Node.js and npm first. Run the backend and frontend in separate terminals from the repository root.

### Bash

Backend:

```bash
cd backend
npm ci
cp .env.example .env
# Set JWT_SECRET in .env to a private, random value.
npx prisma migrate dev
npm run seed
npm run dev
```

Frontend, in a second terminal:

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

### PowerShell

Backend:

```powershell
Set-Location backend
npm ci
Copy-Item .env.example .env
# Set JWT_SECRET in .env to a private, random value.
npx prisma migrate dev
npm run seed
npm run dev
```

Frontend, in a second terminal:

```powershell
Set-Location frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

The client runs at `http://localhost:5173`; the API listens on port `5000` by default. The example database URL resolves to the persistent file `backend/prisma/dev.db`. Do not use the test database for local event data.

| Variable | Required | Default | Meaning |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes | `.env.example`: `file:./dev.db`; no application fallback | Prisma SQLite connection URL; relative file paths resolve from the Prisma schema directory. |
| `PORT` | No | `5000` | Express listening port. |
| `JWT_SECRET` | Yes outside tests | No production default; `.env.example` contains a replacement placeholder | Secret used to sign and verify access tokens. The test environment has a test-only fallback. |
| `VITE_API_BASE_URL` | No | `http://localhost:5000/api` | Frontend API base URL. |

## 8. Accounts and Demo Data

Run `npm run seed` from `backend/` after applying migrations. The seed upserts the following local demo accounts and prints the admin credentials:

| Role | Email | Password |
| --- | --- | --- |
| `ADMIN` | `incubyte@gmail.com` | `tdd123456` |
| `USER` | `priya@eventdesk.com` | `User@123` |

The seed also upserts ten sample events across the four UI categories. Re-running it refreshes the demo account names, roles, and passwords; for existing seeded events it updates event details without resetting `seatsAvailable`. These credentials are for local development only. Users can create additional `USER` accounts through `POST /api/auth/register`.

## 9. Running the Tests

Backend commands (run from `backend/`):

```bash
npm test
npm test -- --coverage
npm run build
```

Frontend commands (run from `frontend/`):

```bash
npm run lint
npm run build
```

The backend uses Jest and Supertest with temporary **on-disk** SQLite test databases and migrations. The frontend package has no `npm test` or Vitest script; `npm run build` performs the TypeScript build and Vite production build. There is no backend lint script or Python/pytest suite configured.

### Test summary

| Suite | Latest result |
| --- | --- |
| Backend Jest/Supertest | 5 suites passed; 27 tests passed |
| Backend coverage (run 2026-12-13) | 88.82% statements; 88.05% lines; 60.00% branches; 98.27% functions |
| Frontend tests | Not configured |

Coverage was collected with `npm test -- --coverage` against the current source tree. No coverage report is committed.

## 10. Design Decisions and Trade-offs

- **Atomic inventory:** A conditional decrement and booking insert share a Prisma transaction; cancellation status changes and seat restoration also share a transaction.
- **Capacity tracking:** `totalSeats` is separate from `seatsAvailable`, allowing sold seats and occupancy to be derived for admin analytics.
- **Price snapshots:** `ticketPrice` and `totalPrice` are Prisma `Float` values, not integer minor units. A booking keeps the computed total even if an event price later changes.
- **SQLite-compatible values:** `role` and booking `status` are strings with application-level allowed values; SQLite does not use Prisma enum types here.
- **Date handling:** Event dates are Prisma `DateTime` values; the API accepts date-coercible input and returns JSON dates. The UI formats event dates for the `en-IN` locale.
- **HTTP conventions:** Creation endpoints return `201`, reads and updates return `200`, and successful event deletion returns `204`. Validation/domain errors return JSON messages through shared error middleware.
- **Session storage:** The browser stores JWT session data in `localStorage`; API `401` responses invalidate it and send the user to `/login`.
- **Demo payment:** UPI, Card, and NetBanking are simulated selections. The API does not process payments; the frontend stores the selected payment-method label by booking ID in `localStorage`.

## 11. My AI Usage

### Tools
- **Claude:** Used for upfront architectural planning, defining SOLID layer boundaries, designing the database schema, and mapping out TDD acceptance criteria and edge cases (`prompts/planning-claude.md`).
- **GitHub Copilot (Chat & Inline Agent):** Used inside VS Code as the primary pair programmer for generating Jest/Supertest suites, implementing Express routes/services/repositories, building React + Tailwind UI components, and drafting documentation (`prompts/copilot-chat.md`, `.github/copilot-instructions.md`).

### How They Were Used
- **Architecture & Planning (Claude):** Before writing application code, I used Claude to structure the backend into decoupled layers (`routes -> controllers -> services -> repositories -> Prisma/SQLite`) and list initial test cases for authentication, event management, and seat-concurrency rules.
- **Test-First Implementation (GitHub Copilot):** For each feature slice, I prompted Copilot to generate failing Jest and Supertest integration tests first, verified the red failures in the terminal, and then implemented the minimal Express/Prisma logic to turn the suite green.
- **Frontend & Documentation (GitHub Copilot):** Used Copilot to scaffold the React + TypeScript pages (Events Dashboard, Two-Step Checkout, My Bookings, Organizer Studio, and Analytics) with consistent INR (`en-IN`) formatting and responsive Tailwind layouts, as well as to compile the `README.md` API reference from the codebase.

### What I Decided, Checked, and Changed by Hand
- **Architectural & Trade-off Decisions:** I chose a decoupled repository pattern so business rules in `services/` remain independent of Express HTTP objects and Prisma queries, and enforced transactional seat decrements (`prisma.$transaction`) to prevent overselling under concurrent requests.
- **Manual Code & Contract Verification:** I reviewed every generated endpoint against Zod validators, HTTP status codes (`201`, `400`, `401`, `403`, `404`, `409`), and role guards (`USER` vs. `ADMIN`) to ensure no endpoint leaked sensitive fields or allowed privilege escalation during registration.
- **End-to-End Testing & Debugging:** I manually ran the Jest/Supertest suite with coverage (`88.82%` statements), seeded local demo data (`npm run seed`), and walked through every user and admin flow in the browser to capture the screenshots in `screenshots/` and fix UI edge cases (such as sold-out button states and booking cancellation guards).

### Reflection
- **Impact on Workflow:** Combining Claude for structured upfront planning with GitHub Copilot for in-editor TDD execution significantly accelerated development speed while keeping the codebase modular.
- **Key Takeaway:** AI excels at boilerplate, test scaffolding, and surfacing edge cases (like invalid ticket quantities or date-range ordering), but generated code still requires strict human review—especially around transaction boundaries, error status consistency, and verifying that documentation matches the actual implementation.
