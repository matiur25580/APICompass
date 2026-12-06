# APICompass architecture — Milestone 1

## Workspaces
- `apps/web`: React, TypeScript and Vite developer workspace.
- `apps/api`: Express, TypeScript and Mongoose API.
- `docs`: architecture and delivery notes.

## Baseline
- Environment configuration is validated before API startup.
- MongoDB connection and graceful shutdown are explicit.
- Helmet, explicit CORS, bounded JSON parsing and redacted Pino logging are enabled.
- Liveness and readiness endpoints are distinct.
- API errors use a stable response envelope.
- CI checks type safety, tests, production dependency vulnerabilities and builds.
- Docker Compose runs MongoDB, API and static web workspaces.

## Product boundaries
The foundation does not yet contain API catalog records, credentials, API proxying, access approvals, lifecycle reviews or change notices. Those are Milestone 2 domain capabilities. APICompass coordinates API discovery and governance; it is not an API gateway.
