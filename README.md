# Rodtey Frontend

This is the frontend application for the Rodtey marketplace.

## Running locally

1. Copy the example env file:

```bash
cp .env.example .env
```

2. Update `.env` with your API and socket URLs.

3. Install dependencies and start the app:

```bash
npm install
npm run dev
```

## Environment variables

The frontend uses Vite environment variables:

```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
```

## Build

```bash
npm run build
```

## Notes

- The backend must be running and reachable via `VITE_API_URL`.
- If you deploy to production, set `VITE_API_URL` and `VITE_SOCKET_URL` to your production endpoints.
