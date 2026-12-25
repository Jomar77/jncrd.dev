# CI/CD templates

`run-tests.yml` (runs on every push and PR) and `cd.yml` (manual deploy) here are copies of `.github/workflows/`. To reuse in another repo, copy both
into its `.github/workflows/` and edit: `working-directory`, Node/Python versions, test commands,
service names. Workflows show in the Actions UI only after they are on the default branch.

## Run
    # run-tests.yml runs automatically on push/PR
    gh workflow run cd.yml -f target=frontend    # must be run on main; the backend is deployed by hand on the homelab

## Secrets and variables
| Name | Kind | Where | Purpose |
|---|---|---|---|
| `VERCEL_TOKEN` | secret | Environment `production` | Vercel access token |
| `VERCEL_ORG_ID` | variable | Repo | Vercel team/user ID |
| `VERCEL_PROJECT_ID` | variable | Repo | Vercel project ID |

Create GitHub Environment `production` (add required reviewers if the plan supports it).

## Risks
- Alembic migrates on startup, so a backend deploy on the homelab migrates the production DB.
- Vercel Root Directory must be `frontend` in the dashboard (cd.yml runs from repo root); a mismatch is the common failure.
- CI uses Node 20; confirm the Vercel project Node version matches.
- Optional later: post-deploy health check against `/api/health`.

## Verification status
- Verified against current docs: `vercel deploy --prod --yes --token` (remote build is default; no `--prebuilt`).
- `npx vercel@latest` is unpinned; pin a version once a first run succeeds.
- Whole setup is untested until the first manual run after pushing to the default branch.

## Block merges on failing tests
Settings > Rules > Rulesets (or Branch protection) on `main` and `dev`: require status checks
`Lint (eslint)`, `Build (vite)`, `Backend tests (pytest)`, and require branches up to date.

## Verify locally first
    cd backend && PYTHONPATH=.. JWT_SECRET_KEY=local-test-secret-32-bytes-minimum-xx uv run pytest
    cd frontend && npm ci && npm run lint && npm run build
    act -W .github/workflows/run-tests.yml     # optional, needs Docker
