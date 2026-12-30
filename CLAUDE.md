# CLAUDE.md

Personal site jncrd.dev with a RAG chatbot that answers visitor questions from resume data synced in by an HMAC-signed webhook.

## Stack
- **Backend** (`backend/`): Python 3.11 (CI), FastAPI, SQLAlchemy, Alembic (migrations run on FastAPI startup), Postgres + pgvector via langchain-postgres, uv. One router per domain in `backend/routers/`.
- **Frontend** (`frontend/`): React 19 + TypeScript, Vite, Chakra UI + Emotion, Framer Motion, react-router-dom. Components PascalCase in `src/components/{layout,sections}/`, routed pages in `src/pages/`.
- **Deploy:** frontend on Vercel (root `frontend`), backend on the homelab; manual `cd.yml` deploys the frontend to Vercel; the backend is deployed by hand on the box.

## Commands
- Backend tests: `cd backend && PYTHONPATH=.. uv run pytest` (the tests import `backend.main`; CI sets `PYTHONPATH` the same way)
- Backend dev, from the repo root: `ENVIRONMENT=development uv run --project backend uvicorn backend.main:app --reload`
- Frontend: `cd frontend && npm run lint && npm run build`
- E2E: `cd frontend && npm run test:e2e` (CI runs only `tests/e2e/chat.spec.js`; the webhook spec needs Postgres and a real OpenAI key)

## Things Claude gets wrong here
- `main` has a ruleset: required checks Lint, Build, Backend tests, and the branch must be up to date. Update the branch (merge main in); never force-push.
- Local dev needs `ENVIRONMENT=development`; it defaults to production.

## Working rules
- **TDD:** write the failing test first, see it fail for the right reason, then implement. Run the full suite before every commit. Never commit with failing tests.
- **Bug fixes:** commit the failing test on its own first, then `touch .claude/test-lock` (blocks test edits, see `.claude/hooks/lock_tests.py`) while you fix the code. Remove the lock after.
- **/yolo:** work PLAN.md's unchecked items in order, one commit per item (conventional commits), tick the item, append to STATUS.md. Before stopping, update SESSION_NOTES.md: done, decisions, what's left, what needs a human.
- **Circuit breakers:** stop the item, note it in STATUS.md and move on if a test fails 3 times on the same fix, a command errors twice in a row, it needs a human decision, or it needs a new dependency.

## Security
- Never read, print or log `.env` files or secret values; reference env vars by name, put new ones in `.env.example`.
- Never force-push, never `rm -rf`, never work outside this repo (`.claude/safety_check.py` blocks the worst).
- Don't edit `.env` files or `.claudeignore`. Don't add dependencies without saying so in the PR.

## Merge policy
- One issue per PR, small diffs, branch from `main`. Use the PR template: Before/After, Proof (test output, screenshots at 390px and 1280px for UI).
- Before merge: CI green (GitHub Actions; a Vercel preview is not a gate) **and** a `reviewer` agent verdict of PASS (`.claude/agents/reviewer.md` with `REVIEW.md`, fresh context, never the session that wrote the code).
- Routine PRs: squash-merge once both hold.
- One-way doors (migrations, auth, secrets/env handling, CORS/CSP/headers, rate limits, deploy/infra config, major dependency upgrades): label `one-way-door`, leave open for Jom.
- A review finding that comes up twice becomes a lint rule or test; if it can't, add one line under "Things Claude gets wrong".
- Keep this file to about one page. Put only what Claude can't see from the code.
