# HealthTrack

Personal health management platform: multi-profile (you + family), medicine + interactions, labs + OCR, diabetes tooling, AI-style advisor & health report, personalized routine, doctor directory + booking + teleconsult, and a precautions engine.

Stack: **Express + MongoDB + Mongoose** (backend) / **React 18 + Vite + Tailwind + Zustand** (frontend).

---

## Run locally (without Docker)

Prereqs: Node 20, a MongoDB instance (Atlas free tier works, or run `mongod` locally).

```bash
# Backend
cd healthtrack-backend
cp .env.example .env            # fill in MONGODB_URI + JWT_SECRET at minimum
npm install
npm run dev                     # http://localhost:5000

# Frontend (new terminal)
cd healthtrack-frontend
cp .env.example .env
npm install
npm run dev                     # http://localhost:3000 (proxies /api → :5000)
```

Optional one-off:
```bash
npm run seed:doctors            # populate 25 sample doctors
npm run migrate:profiles        # one-shot: stamp existing data with primary profiles (idempotent)
```

## Run with Docker

```bash
cp .env.example .env            # at repo root — set JWT_SECRET
docker compose up --build
# frontend → http://localhost   (nginx proxies /api → backend:5000)
# backend  → http://localhost:5000
# mongo    → localhost:27017
```

## Tests

```bash
# Backend — Jest + supertest + mongodb-memory-server (no live DB needed)
cd healthtrack-backend
npm test
npm run test:coverage

# Frontend — Vitest + React Testing Library
cd healthtrack-frontend
npm test
npm run test:coverage
```

## API docs

Swagger UI auto-mounts in non-test environments:
- UI:   http://localhost:5000/api/docs
- Spec: http://localhost:5000/api/docs.json

## Project layout

```
healthtrack-backend/           Express API
  app.js                       Express app (importable for tests)
  server.js                    Boots the app + connects DB + starts cron
  routes/                      Route definitions (annotated with @openapi)
  controllers/                 Request handlers
  models/                      Mongoose schemas
  middleware/                  protect, validator, resolveProfile, errorHandler, upload
  services/                    Pure business logic (interactions, advisor, routine, precautions, …)
  data/                        Local data (drug interactions, biomarkers, foods, eco factors, precaution rules)
  tests/                       Jest + supertest
  swagger.js                   OpenAPI spec generator
  Dockerfile

healthtrack-frontend/          React SPA
  src/api/                     Thin axios wrappers per backend resource
  src/store/                   Zustand stores (auth, profile, health, ui)
  src/components/              Shared UI
  src/pages/                   Top-level routed pages
  src/utils/                   Formatters, validators, constants
  src/test/                    Vitest setup
  Dockerfile + nginx.conf

docker-compose.yml             mongo + backend + frontend
.github/workflows/ci.yml       CI: lint, tests, docker build
```

## Key feature notes

- **Profile scoping** — every domain endpoint accepts `X-Profile-Id` to switch between you and the family member you're caring for. Owner + caregivers can write; view-only shares are read-only.
- **Drug interactions** — curated local dataset (`data/drugInteractions.json`) normalized via Indian brand aliases (`data/drugAliases.json`). Single swap-point in `services/interactionService.js` if you wire a paid API later.
- **Advisor + Health report** — rule-based, isolated in `services/healthAdvisor.js` + `services/healthScore.js` so the rules engine can be swapped for an LLM call without touching controllers.
- **Routine generator** — pure function, `services/routineGenerator.js`. Same swap pattern.
- **Precautions engine** — `services/precautionsService.js` + `data/precautionRules.json` (55 rules across food / lifestyle / monitoring / symptoms-to-watch, keyed by medicine ingredient, auto-detected conditions, or life stage).
- **Teleconsult** — public Jitsi Meet iframe. Join window opens 15 min before and closes 60 min after start.
