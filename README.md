# jncrd.dev

Jomar's portfolio site: a React frontend and a FastAPI service behind a chatbot
("HeroChat") that answers visitor questions about his resume.

## How it works

The chatbot uses retrieval-augmented generation (RAG): resume data is synced from an
external project via an HMAC-signed webhook, chunked and embedded into Postgres +
pgvector, and retrieved at query time to ground OpenAI's answers. Visitors verify their
email via a one-time passcode before chatting, and are capped on daily questions and
API spend.

## Stack

- **Frontend**: React 19 + TypeScript, Vite, Chakra UI + Emotion, Framer Motion,
  react-router-dom.
- **Backend**: FastAPI, SQLAlchemy, Alembic (auto-migrates on startup), PostgreSQL +
  pgvector via `langchain-postgres`, OpenAI + LangChain for the RAG chain, `uv` for
  Python dependency management.
- **E2E tests**: Playwright.

## Running locally

```bash
# Backend (from the repo root: the app imports itself as the `backend` package)
ENVIRONMENT=development uv run --project backend uvicorn backend.main:app --reload

# Frontend
cd frontend
npm run dev
```

The backend expects a `.env` file (see `backend/.env.example`) with database, OpenAI,
webhook, and JWT secrets. A local Postgres + pgvector instance can be started with
`docker compose up -d db`.

## Testing

```bash
cd backend && PYTHONPATH=.. uv run pytest   # backend unit tests
cd frontend && npm run test:e2e    # Playwright e2e tests
cd frontend && npm run lint        # ESLint (TypeScript + JS)
```

## Deploying

- **Frontend:** Vercel, deployed by `.github/workflows/cd.yml`.
- **API and Postgres:** the homelab box, from `deploy/compose.prod.yml`, applied by hand.
  See `deploy/README.md`. Nothing in CI touches the box.

## Project docs

- `CLAUDE.md`: conventions and workflow for AI-assisted development on this repo.
- `docs/design.md`: frontend design system reference (tokens, components, animations).
- `frontend/src/content/privacy-policy.md`: the privacy policy (NZ Privacy Act 2020), shown on /compliance.
- `docs/dpa_reviews.md`: processor notes.
- `docs/DATABASE_SEPARATION_TODO.md`: history of the database isolation migration.
