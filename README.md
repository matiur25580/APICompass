# APICompass

Enterprise API lifecycle and developer enablement workspace.

APICompass gives engineering teams a shared place to discover APIs, identify accountable owners, understand versions and lifecycle state, request access, coordinate reviews and communicate breaking changes.

## Technology
- React, TypeScript and Vite
- Node.js, Express and TypeScript
- MongoDB and Mongoose
- Zod configuration validation, Pino structured logging, Helmet and explicit CORS
- Vitest and Supertest
- Docker Compose and GitHub Actions

## Getting started
1. Copy `.env.example` to `.env` and adjust values.
2. Start MongoDB locally or run `docker compose up --build`.
3. Install dependencies with `npm install`.
4. Run `npm run dev` to start the API and web workspaces.

API liveness: `GET /api/health/live`; readiness: `GET /api/health/ready`.

## Milestones
- **Milestone 1 — Engineering foundation:** monorepo, validated configuration, secure API baseline, frontend shell, tests, Docker and CI.
- **Milestone 2 — API catalog and lifecycle:** tenant-scoped API catalog, ownership, version registry, access requests, lifecycle reviews, change notices and audit history.

APICompass is a catalog and coordination system. It does not proxy production API traffic, issue production credentials or guarantee API compatibility.
