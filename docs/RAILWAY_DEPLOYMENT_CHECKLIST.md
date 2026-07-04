# Railway Deployment Checklist

Code-side pre-flight fixes are done (see commit history). Everything below needs a
decision, a secret, or an external account — none of it can be done from the repo alone.

## Before you deploy

- [x] **Finish the DB-separation work on `dev`.** `docker-compose.yml`, `backend/.env.example`,
      `backend/main.py`, `routers/auth.py`, `tests/test_auth.py` were committed in `a5f915b`.
      The outstanding Playwright e2e pass from `docs/DATABASE_SEPARATION_TODO.md` has now been
      run against the dedicated `jncrd_db` (port 5435) and passed — see that doc for details.
- [x] **Resend sending domain.** `otp.jncrd.dev` is already verified in Resend (added
      ~13 days before 2026-07-04, per the Resend dashboard). `backend/routers/auth.py` sent
      OTP emails from that domain with a leftover `Acme <...>` placeholder display name —
      updated to `jncrd.dev <noreply@otp.jncrd.dev>`.
- [x] **Frontend hosting: Vercel.** Decided — the frontend deploys to Vercel, not Railway.
      Set `VITE_API_URL` in the Vercel project's environment variables to the backend's
      **public** Railway URL (e.g. `https://api.jncrd.dev/api`) — private networking isn't
      available to browser clients. Add the Vercel deployment's origin(s) (production domain
      and, if used, preview deployment URLs) to the `origins` list in `backend/main.py` so
      CORS allows them.

## Railway setup

- [x] **Project + Postgres created.** Project `jncrd.dev` exists in the "Jomar's Projects"
      workspace with a `Postgres` service (`ghcr.io/railwayapp-templates/postgres-ssl:18`).
      Confirmed the `vector` extension (pgvector 0.8.4) is available on this image — no
      custom image needed.
- [ ] **Enable the `pgvector` extension.** Not yet run — this is a schema-changing DDL
      statement, so run it yourself rather than via automation:
      ```bash
      railway connect Postgres
      ```
      then in the psql shell:
      ```sql
      CREATE EXTENSION IF NOT EXISTS vector;
      ```
      Verify with `SELECT extname, extversion FROM pg_extension WHERE extname = 'vector';`.
- [x] **Backend service created and wired to GitHub.** Service `backend` added via
      `railway add --repo Jomar77/jncrd.dev --branch main --service backend` — this worked
      without a dashboard step since the Railway GitHub App already had repo access from
      other projects. Configured `source.rootDirectory = backend`, `build.builder =
      DOCKERFILE`, `build.dockerfilePath = backend/Dockerfile` (dockerfilePath is relative
      to the **repo root**, not rootDirectory — don't nest it under `backend/` again).
- [ ] Set these variables on the backend service:
  | Variable | Value |
  |---|---|
  | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
  | `VECTOR_DB_URL` | same as above, **but rewrite the scheme** to `postgresql+psycopg://` (langchain-postgres needs psycopg3) |
  | `VECTOR_COLLECTION_NAME` | `resume_vectors` |
  | `OPENAI_API_KEY` | your real key |
  | `RESEND_API_KEY` | your real key |
  | `WEBHOOK_SECRET` | shared secret with `auto-apply-jobs` (not the local `test_secret_for_local_dev` value) |
  | `WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS` | `300` (or your preference) |
  | `JWT_SECRET_KEY` | generate a strong random value — do **not** ship the code default |
- [ ] Set `deploy.healthcheckPath` to `/api/health` (endpoint already exists in `main.py`).
- [ ] Add your custom domain (`railway domain api.jncrd.dev --service backend`) and create
      the returned CNAME record with your DNS provider.
- [ ] **Keep the backend service at 1 replica.** The OTP-cleanup loop and slowapi rate
      limiter are in-process/in-memory — running more than one instance will give each
      replica its own rate-limit counters and OTP cleanup timer, causing inconsistent
      behavior.

## After the backend is live

- [ ] Point `auto-apply-jobs`'s resume-sync webhook at the new public backend URL, using
      the same `WEBHOOK_SECRET` you set above.
- [ ] Watch the first deploy's logs closely (`railway logs --service backend`) — if
      Alembic migrations fail on startup, the app now logs the full traceback (previously
      just a one-line print) and falls back to `create_all`, which won't match your
      migration history going forward. Fix the underlying migration issue rather than
      relying on that fallback long-term.
- [ ] Confirm CORS works from the real frontend origin — allowed origins are now
      `https://jncrd.dev` and `https://www.jncrd.dev` (the previous entry was missing the
      scheme and would never have matched).
- [ ] If you add more frontend origins (e.g. a Railway preview domain), add them to the
      `origins` list in `backend/main.py`.
