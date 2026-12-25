> **Historical.** The backend moved from Railway to the homelab in Dec 2026, and `cd.yml` no longer deploys it (#16). Kept for the record; don't follow it.

# CI/CD rollout plan (manual-trigger GitHub Actions), rev 2 (evaluator changes applied)

## Goal
CI (tests/lint/build) and CD (deploy) via GitHub Actions, **manual only** (`workflow_dispatch`),
starting with this repo, plus a paste-ready template for other repos.

## Current state
- `.github/workflows/ci.yml` triggers on push/PR to main/dev. Jobs: backend pytest (uv, py3.11,
  PYTHONPATH + JWT_SECRET_KEY env), frontend lint+build (Node 20), Playwright smoke (`chat.spec.js`).
- Backend: Railway via `backend/Dockerfile` (build context is `backend/`, CMD `backend.main:app`).
  Frontend: Vercel; `vercel.json` has only rewrites/headers, so Root Directory is a dashboard setting.
- No CD workflow. No evidence of a staging environment on Railway/Vercel.

## Ground rules
- Do not commit, push, or branch. User's instruction overrides CLAUDE.md "commit per item";
  memory rule: feature work branches from `dev`, not `main`.
- Edit only files under this repo. **Phase 3 (other repos) is excluded**: CLAUDE.md forbids
  commands outside the project dir; the user must separately authorize a root and scope.
- TDD note: YAML has no unit tests. The "test" is validation (YAML parse + structural checks
  below) written before finalizing; the real test is the first manual run after the user pushes.
  Do not add actionlint or any dependency.
- Railway/Vercel CLIs run only in CI, not project dependencies. Note that in STATUS.md.
- Secrets: only `${{ secrets.X }}` passed via `env:`; never echo/print env, never run
  `railway variables` or `vercel env pull`. Confirm `.vercel` is in `.gitignore` (add if missing).

## Phase 1: this repo
1. `ci.yml`: triggers `workflow_dispatch` (inputs `ref` string default "", `run_e2e` boolean
   default true) and `workflow_call` (same inputs declared explicitly). Top-level
   `permissions: contents: read`. Each job `timeout-minutes`. Checkout uses
   `ref: ${{ inputs.ref || github.sha }}`. e2e job gated by `if: inputs.run_e2e`.
   No top-level `concurrency` (CD owns it). Keep one commented block showing how to re-enable
   push/PR triggers. Update the e2e comment that mentions push/PR CI.
2. `cd.yml` (new): `workflow_dispatch` only. Inputs: `target` (backend|frontend|both),
   `run_e2e` boolean default false. Top-level `permissions: contents: read`,
   `concurrency: {group: cd, cancel-in-progress: false}`.
   - Job `ci`: `uses: ./.github/workflows/ci.yml`, `with: {ref: ${{ github.sha }}, run_e2e: ${{ inputs.run_e2e }}}`; no secrets.
   - Guard: deploy jobs `if: github.ref == 'refs/heads/main'` (production only from main).
   - Single GitHub Environment `production` (jobs declare `environment: production`) so
     approval and environment secrets work. No staging option.
   - Job `deploy-backend` (`needs: ci`, target backend|both): checkout same SHA,
     `working-directory: backend` (Dockerfile context), `npm i -g @railway/cli`, then
     `railway up --service "$RAILWAY_SERVICE" --ci`. Env: `RAILWAY_TOKEN` (project token,
     scoped to one project+environment, stored as the `production` environment secret),
     `RAILWAY_SERVICE` from repo variable. Verify flags against current Railway docs.
   - Job `deploy-frontend` (`needs: ci`, target frontend|both): use remote build,
     `npx vercel deploy --prod --yes --token "$VERCEL_TOKEN"`; `VERCEL_ORG_ID` and
     `VERCEL_PROJECT_ID` as repo variables, `VERCEL_TOKEN` as environment secret.
     Working dir: repo root if the Vercel Root Directory is set to `frontend` in the dashboard,
     else `frontend/`. Default to repo root and leave a comment; the user confirms the setting.
3. Validate: parse both files with Python `yaml.safe_load`; assert no `push`/`pull_request`
   active triggers, every deploy job has `needs: ci`, `environment`, and no secret is
   echoed; confirm run commands match CLAUDE.md "How to run".
4. Docs: put required secrets/variables, trigger commands (`gh workflow run cd.yml -f target=both`),
   and the risks below into a short `docs/ci-templates/README.md` (no separate CI_CD.md).

## Phase 2: template (trimmed)
`docs/ci-templates/` holds copies of the finished `ci.yml` and `cd.yml` (generic header comments
marking the few lines to change: working-directory, versions, service names) and the README.
Per-stack templates only when a second repo needs one.

## Acceptance criteria
- Both workflows parse; validation script passes; no active auto triggers.
- Deploys run the SHA CI tested; production only from main.
- README lists every secret and variable by name.
- Workflows appear in the Actions UI only after the user pushes to the default branch; the
  first manual run is the real verification.

## Risks (document in README)
- Alembic migrates on startup, so a deploy migrates production DB; only the Environment
  approval gates it. Required reviewers on Environments need a paid plan for private repos.
- Railway project token only deploys to its own environment; use least-privilege tokens.
- Vercel Root Directory mismatch is the common failure; confirm before first run.
- Confirm CI Node 20 matches the Vercel project Node version.
- Optional later: post-deploy health check against `/api/health`.
