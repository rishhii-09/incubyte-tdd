# StagePass frontend

StagePass is a React, TypeScript, and Vite client for the ticket-booking API. It includes event discovery and checkout, user passes, and an admin-only organizer studio.

## Run locally

1. Start and seed the backend by following [the backend setup guide](../backend/README.md).
2. From `frontend/`, install dependencies and start Vite:

   ```sh
   npm install
   npm run dev
   ```

The client uses `http://localhost:5000/api` by default. To use a different API URL, copy `.env.example` to `.env` and set `VITE_API_BASE_URL`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Type-check and create the production build in `dist/`. |
| `npm run lint` | Run Oxlint. |
| `npm run preview` | Preview the production build locally. |
