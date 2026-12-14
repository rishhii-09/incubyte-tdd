# EventDesk frontend

**ENTERPRISE & LIVE TICKETING**

EventDesk is a React, TypeScript, and Vite ticketing platform for discovering Indian events by city, managing payment-method receipts, viewing a complete booking ledger, and organizing events. Ticket prices use Indian rupees (`en-IN`) throughout.

The checkout records the selected payment method locally alongside the booking reference. It is a demo flow only and does not charge a payment instrument. Signed-in users can view their account and complete booking history at **My Profile**.

## Run locally

1. Start and seed the backend by following [the backend setup guide](../backend/README.md).
2. From `frontend/`, install dependencies and start Vite:

   ```sh
   npm install
   npm run dev
   ```

The client uses `http://localhost:5000/api` in local development and
`https://incubyte-tdd-1.onrender.com/api` in production by default. To use a
different API URL, copy `.env.example` to `.env` and set `VITE_API_BASE_URL`;
the client adds `/api` when it is missing.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Type-check and create the production build in `dist/`. |
| `npm run lint` | Run Oxlint. |
| `npm run preview` | Preview the production build locally. |


