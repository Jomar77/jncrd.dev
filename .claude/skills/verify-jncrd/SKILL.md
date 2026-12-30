---
name: verify-jncrd
description: Launch and drive jncrd.dev (Jom's portfolio site with a RAG chatbot) the way a visitor does - Vite/React frontend in a real browser, FastAPI backend on Postgres+pgvector - and capture proof. Use to verify a frontend or backend change in the running app (home page, chat sign-in by email OTP, guarded chat, backup bot, resume-sync webhook, health checks), or to run read-only checks against the live site https://jncrd.dev.
---

# Verify jncrd.dev

Surfaces: the **web UI** (primary, `frontend/`), the **HTTP API** under `/api` (`backend/`), and the live site. One helper does everything:

```bash
S=.claude/skills/verify-jncrd/scripts/verify.sh   # from the repo root
$S launch      # db + api + web from empty data
$S doctor      # is this instance ours and worth driving?
$S drive-chat  # chat sign-in journey (features/chat-signin.md)
$S drive-home  # home + static pages (features/home-pages.md)
$S live        # read-only checks of https://jncrd.dev
$S cleanup     # tear down; evidence stays
```

Read `features/README.md` before driving anything; each feature file is the recipe.

## Launch

`$S launch` (about 10 s once images and deps are cached) starts, from empty data:

| Piece | How | Where |
| --- | --- | --- |
| Postgres 18 + pgvector | container `verify-jncrd-db`, fresh volume `verify-jncrd-pgdata` | `127.0.0.1:5500`, db/user/password `jncrd_verify`/`verify`/`verify` |
| API | `uv run --project backend uvicorn backend.main:app` on the host, PID in `$VERIFY_STATE/api.pid` (default `/tmp/verify-jncrd-state`) | `http://<docker bridge gateway, usually 172.17.0.1>:5501/api` |
| Web | `npx vite` in container `verify-jncrd-web` (Playwright image, repo `frontend/` mounted) | host `127.0.0.1:5502`; inside its namespace `http://localhost:5173` |

Ready means: the API log has `Database migrations applied successfully` (Alembic runs on startup), `/api/health/live` answers 200, and Vite serves `/`. Launch refuses to run twice; `cleanup` first.

Env it sets for the API (all explicit, so a real `backend/.env` cannot leak keys in): `ENVIRONMENT=development` (the default is production: no localhost CORS, OTPs never logged), throwaway `JWT_SECRET_KEY`, `WEBHOOK_SECRET=verify-webhook-secret`, `RESEND_API_KEY=` (empty: the API **logs** the OTP instead of emailing it), `OPENAI_API_KEY=${OPENAI_API_KEY:-sk-verify-fake-no-calls}`, LangSmith tracing off.

**Without a real OpenAI key** (the default): embeddings and answers can't run. Sign-in, guarded refusals, the backup bot, webhook auth and health checks all work; a real chat answer and a successful resume sync are skipped (each feature file says which). To run those, export a real `OPENAI_API_KEY` before `launch` (Jom's key, never written to a file) and expect real spend.

Why the browser and Vite share a container namespace: the API's development CORS list only allows `localhost:5173/5174/3000`. Inside `verify-jncrd-web` the page really is `http://localhost:5173`, so no app change and no host port outside 5500-5599 is needed.

Browser recipe on a box with no local browser (this one): Playwright runs in `mcr.microsoft.com/playwright:v1.49.0-noble` with `--network container:verify-jncrd-web`, using `playwright@1.49.0` cached in `$VERIFY_CACHE` (default `/tmp/verify-jncrd-cache`, installed by `launch`). The drive scripts are plain Node files in `scripts/`. On a machine with a browser and port 5173 free you can instead run `cd frontend && npm run dev` with `VITE_API_URL` set and use `npx playwright` directly, or the repo's own `npm run test:e2e` (those specs mock the API; they are not a substitute for the drives here).

## Doctor

`$S doctor` (read-only) checks: the API PID in the state dir is alive (ours), the db container runs and `alembic_version` has a revision, Vite serves the app root, `/api/health/live` is 200, `/api/health/ready` names no `database` or `vector_store` failure, and prints the commit and branch. Expected without a key and without synced resume data: `ready` is 503 with `failed: ["resume_data"]`, plus `"llm"` about 60 s after start when the canary call fails. That is normal here; anything else is not.

## Drive

- `$S drive-chat` - `scripts/drive-chat.mjs`: consent banner, email, `Send OTP`, code read from the API log, `Verify`, then one prompt-injection question that the API refuses before any OpenAI call. Then reads the rows back from Postgres. Uses a fresh `verify+<epoch>@example.com` each run.
- `$S drive-home` - `scripts/drive-home.mjs`: home at 390 px and 1280 px, `/compliance`, `/otp-compliance`, `/mobile-view`.
- Anything else: copy a drive script, keep `page.goto('http://localhost:5173/...')`, and run it the same way (`run_browser` in `verify.sh` shows the `docker run`). API-only checks are plain `curl` against `http://172.17.0.1:5501/api` (see the feature files).

Stable handles (from the code): heading `Hi, I'm Jomar.`; button `Accept and continue`; placeholders `your@email.com`, `6-digit code`, `Ask me anything about Jomar's resume...`; buttons `Send OTP`, `Verify`, `Send message`; text `N questions remaining`; badge `Backup bot`; test id `ios-device`; iframe title `jncrd.dev mobile`.

## Evidence

Each drive writes to `${VERIFY_OUT:-/tmp/verify-jncrd}/<UTC timestamp>-<feature>/`: numbered screenshots of each step, `page.aria.txt` (ARIA snapshot), `result.json` (every `/api/*` call with status), `db.txt` (the stored rows, read back by `psql`), and `api.log` with OTP codes masked.

Proof standards: drive the real user path (the browser, the real API, the real database), not test endpoints or localStorage shortcuts; capture each step and the end state; check side effects in Postgres, not only the screen. The only stand-ins are the ones production already isolates: email (the API's own dev-mode log replaces Resend) and OpenAI (fake key; only paths that never call it are claimed as proven).

## Live check

`$S live` does GETs only: `https://jncrd.dev/` must be 200 with the app root, then the API's `/health/ready` must be 200 `"status":"ready"`. `https://jncrd.dev/api/*` is Vercel's SPA rewrite (always index.html), so the API URL is read from the deployed bundle (`VITE_API_URL` baked in) or given as `LIVE_API=https://<host>/api`. Never request an OTP, verify, chat or post a webhook on the live site: an OTP sends a real email and a chat spends Jom's OpenAI budget. Some sandboxes' proxies block jncrd.dev; then `live` fails with `cannot reach` and the check is unproven, not failed.

## Cleanup

`$S cleanup` stops the API (children of our recorded PID, then the PID), removes `verify-jncrd-web`, `verify-jncrd-db`, any leftover `verify-jncrd-pw-*` container, the `verify-jncrd-pgdata` volume and the state dir. It never touches `$VERIFY_OUT` and never kills by process name. Run it after every failed attempt too.

## Helpers

| File | Invocation |
| --- | --- |
| `scripts/verify.sh` | `$S launch\|doctor\|drive-chat\|drive-home\|live\|cleanup`. Env: `VERIFY_OUT`, `VERIFY_STATE`, `VERIFY_CACHE`, `OPENAI_API_KEY`, `LIVE_URL`, `LIVE_API`, `PW_IMAGE`, `DB_IMAGE`. Ports 5500-5502 are fixed. |
| `scripts/drive-chat.mjs` | Run by `drive-chat` (needs `EMAIL`, `/work/otp.txt`, `/out`). |
| `scripts/drive-home.mjs` | Run by `drive-home` (writes to `/out`). |

Keep the map honest as the app changes with `/pstack:maintain-verification-skill`.
