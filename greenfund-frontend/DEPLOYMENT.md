# GreenFund Frontend Deployment

This document explains how to build and deploy the `greenfund-frontend` app.

## Prerequisites

- Node.js 18+ (for local builds)
- Docker (for containerized deployment)
- Backend API running or available (e.g., FastAPI at `http://127.0.0.1:8000/api`)

## Environment

- Configure `VITE_API_URL` to point the frontend to your API.
- You can set this via `.env` in local dev or as a build arg in Docker.

### Local Development

```bash
npm ci
npm run dev
```

### Production Build

```bash
npm ci
VITE_API_URL=http://127.0.0.1:8000/api npm run build
```

## Docker

### Build Image

```bash
docker build -t greenfund-frontend:latest --build-arg VITE_API_URL=http://127.0.0.1:8000/api .
```

### Run Container

```bash
docker run --rm -p 8080:80 greenfund-frontend:latest
# App available at http://localhost:8080/
```

### Notes

- The Docker image serves the built app via Nginx.
- History routing is supported via `try_files` to `index.html`.
- For production, configure your reverse proxy to forward `/api` to the backend service.