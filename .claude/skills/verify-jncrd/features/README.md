# jncrd.dev verification map

The maintained source for verifying what a visitor sees on jncrd.dev and what the API does for them. Read this index, then use the matching feature file as the recipe.

## Baseline preconditions

- `verify.sh launch` from the repo root, then `verify.sh doctor` prints `DOCTOR OK`.
- The page is `http://localhost:5173` inside the `verify-jncrd-web` namespace (host `127.0.0.1:5502`); the API is `http://172.17.0.1:5501/api` (docker bridge gateway).
- Database starts empty: no visitors, no resume chunks (`/api/health/ready` names `resume_data`).
- `OPENAI_API_KEY` is fake unless a real one was exported before launch. Paths that call OpenAI are skipped, not faked.
- Never drive an instance this run did not launch, and never the live site beyond `verify.sh live`.

## Driving conventions

- Browser steps go through a Node Playwright script run by `verify.sh` (see `run_browser`). Use the placeholders, button names and headings listed in SKILL.md, not CSS classes.
- The app skips its backend health check when `navigator.webdriver` is set. Drives that need the real health check override it with an init script, as `drive-chat.mjs` does.
- The consent banner (`Accept and continue`) gates the chat; accept it through the UI, not by writing `gdpr_consent` to localStorage, unless the feature under test is not consent.
- Use a fresh email (`verify+<epoch>@example.com`) per journey; visitor rows persist until cleanup.
- API-only steps are `curl` against the API base; record the command, status and body.

## Proof and skip reporting

- Capture each user step (screenshot) and the end state (ARIA snapshot), plus `/api/*` statuses.
- For anything stored, read it back from Postgres with `docker exec verify-jncrd-db psql -U verify -d jncrd_verify -h 127.0.0.1 -At -c '<query>'`.
- Report a path that needs a real OpenAI key as skipped with that reason; do not count a refusal or the backup bot as a real answer.

## Feature entry contract

Each feature file starts with an H1 and one paragraph on the visitor-visible behaviour, then exactly four H2s in order: `Sub-features`, `How to get to it (user POV)`, `Driving it with verify.sh`, `Gotchas`.

## Features

- [Home and static pages](./home-pages.md): hero, sections, consent banner, privacy/OTP policy pages, mobile frame.
- [Chat sign-in and guarded chat](./chat-signin.md): email OTP, verify, question quota, refusals, real answers (key needed).
- [Backup bot](./backup-bot.md): the local fallback chatbot when the API is unreachable.
- [Resume sync webhook](./resume-sync.md): HMAC-signed `POST /api/sync/resume` that fills the chatbot's knowledge.
- [Health checks](./health.md): `/api/health/live`, `/api/health/ready`, and the live-site check.
