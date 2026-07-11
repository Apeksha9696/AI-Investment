# AI Investment Research Agent

A production-ready AI investment research agent built with React, Tailwind CSS, Node.js, and LangGraph.

## What this project includes

- **Backend**: Express API server using LangGraph and Gemini for research and market analysis
- **Frontend**: React + Vite dashboard with live stock financials and AI-generated investment reports
- **Shared workflow**: Local development with separate backend and frontend servers

## Repository structure

- `backend/` — Express server, API routes, configuration, and AI research services
- `frontend/` — React application, Tailwind styles, and UI components
- `package.json` — workspace-level scripts for managing both frontend and backend

## Requirements

- Node.js `>=18.0.0`
- npm

## Install dependencies

From the repository root:

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

Or use the workspace helper script:

```bash
npm run install:all
```

## Environment configuration

The backend loads environment variables from `.env`.

Available variables:

- `NODE_ENV` — application environment (`development`, `production`)
- `PORT` — backend port (default: `5000`)
- `ALLOWED_ORIGINS` — comma-separated origins allowed by CORS
- `RATE_LIMIT_WINDOW_MS` — rate limit window in milliseconds (default: `900000`)
- `RATE_LIMIT_MAX` — maximum requests per window (default: `100`)

Example `.env`:

```env
NODE_ENV=development
PORT=5000
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

## Run the app locally

Start backend only:

```bash
npm run dev:backend
```

Start frontend only:

```bash
npm run dev:frontend
```

Start both together:

```bash
npm run dev
```

## Build frontend

```bash
npm run build:frontend
```

## Backend API

- `GET /api/health` — health check endpoint
- `POST /api/finance/...` — finance-related data routes
- `POST /api/research/...` — AI research report routes

## Notes

- The frontend is served with Vite and React.
- The backend is an Express server with security middleware (`helmet`, CORS, rate limiting) and request logging (`morgan`).
- Adjust CORS origins in `backend/config/appConfig.js` or via `ALLOWED_ORIGINS`.

## License

This repository is private.
