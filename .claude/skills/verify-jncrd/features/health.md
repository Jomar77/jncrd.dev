# Health checks

The API reports liveness (process up) and readiness (database, vector store, resume data loaded, model reachable within 26 hours). The frontend's startup check calls `/api/health` to decide between the real chat and the backup bot. The live site is checked read-only.

## Sub-features

- `health-live` answers `/api/health/live` (and `/api`, `/api/health`) with 200 and no I/O.
- `health-ready` answers `/api/health/ready` 200 `ready`, or 503 naming the failed checks (`database`, `vector_store`, `resume_data`, `llm`).
- `health-live-site` checks `https://jncrd.dev/` and the deployed API's `/health/ready` with GETs only.

## How to get to it (user POV)

- Uptime monitor or Jom: `curl <api>/health/ready`. Visitors hit `/api/health` implicitly when the page loads.

## Driving it with verify.sh

Preconditions:

- Stack launched.

- **Local.** Run `verify.sh doctor`. It prints `live: 200` and `ready: {"status":"unavailable","failed":["resume_data"]}` on an empty database (plus `"llm"` once the fake-key canary fails, about 60 s after start). After a successful `sync-embed` with a real key, `resume_data` is gone.
- **Database down.** `docker stop verify-jncrd-db`, then `curl -s http://172.17.0.1:5501/api/health/ready` returns 503 with `"database"` in `failed`, while `/api/health/live` stays 200. `docker start verify-jncrd-db` restores it (run 29 Dec 2026: `failed: ["database","resume_data"]`).
- **Live site.** Run `verify.sh live`. It saves headers and bodies under `$VERIFY_OUT/<ts>-live/`, reads the API URL from the deployed bundle (or `LIVE_API`), and passes only on home 200 with the app root and ready 200 `"status":"ready"`.

## Gotchas

- `https://jncrd.dev/api/health/ready` returns the SPA's index.html with 200 (Vercel rewrite): never treat that as the API being healthy.
- The canary's first call is 60 s after start; `ready` can look better in the first minute than it will be.
- Some sandbox proxies refuse jncrd.dev; `live` then fails with `cannot reach`, which means unproven.
