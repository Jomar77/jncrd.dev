# TODO: Database Isolation for jncrd.dev

This document outlines the step-by-step checklist and configurations required to separate the `jncrd.dev` database from the shared `auto-apply-jobs` database container, giving `jncrd.dev` its own dedicated Postgres + `pgvector` service.

---

## 🎯 Project Goal
Run an independent PostgreSQL server instance with `pgvector` support specifically for `jncrd.dev` to eliminate dependencies on `auto-apply-jobs`'s Docker container. The integration webhook sync (which runs over HTTP POST) must remain fully operational.

---

## 🗺️ Architectural Transition

### Current Shared Setup
```
┌─────────────────────────┐       ┌────────────────────────┐
│     auto-apply-jobs     │       │       jncrd.dev        │
│    (Postgres Port 5433) │ ───►  │    (FastAPI Backend)   │
│   Database: jobmatchai  │  sync │ Database: jncrd_dev    │
└─────────────────────────┘       └────────────────────────┘
             │                                 │
             └───────────► [Shared DB] ◄───────┘
                     (jobmatchai_db container)
```

### Future Isolated Setup
```
┌─────────────────────────┐       ┌────────────────────────┐
│     auto-apply-jobs     │       │       jncrd.dev        │
│    (Postgres Port 5433) │ ───►  │    (FastAPI Backend)   │
│   Database: jobmatchai  │  sync │ Database: jncrd_dev    │
└─────────────────────────┘       └────────────────────────┘
             │                                 │
     ┌───────▼───────┐                 ┌───────▼───────┐
     │  Dedicated DB │                 │  Dedicated DB │
     │  (Port 5433)  │                 │  (Port 5435)  │
     └───────────────┘                 └───────────────┘
```

---

## 📋 Separation Checklist

### Phase 1: Docker Compose Setup
- [x] **Define Postgres Service**: Add a dedicated database service to docker-compose.yml.
  * **Image**: `pgvector/pgvector:pg16` (retains identical pgvector capabilities).
  * **Container Name**: `jncrd_db`.
  * **Port Mapping**: Map host `5435` to container `5432` (avoids conflict with `auto-apply-jobs` on port `5433`).
  * **Volumes**: Define `jncrd_pgdata` volume to ensure persistent storage across restarts.
- [x] **Link Backend Service**: Add `depends_on` under the `backend` service in `docker-compose.yml` referencing the new `db` service.

#### Expected `docker-compose.yml` Configuration:
```yaml
version: '3.8'

services:
  db:
    image: pgvector/pgvector:pg16
    container_name: jncrd_db
    environment:
      POSTGRES_DB: jncrd_dev
      POSTGRES_USER: jobmatchai
      POSTGRES_PASSWORD: ${DB_PASSWORD:-localdev}
    ports:
      - "5435:5432"
    volumes:
      - jncrd_pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U jobmatchai -d jncrd_dev"]
      interval: 5s
      timeout: 5s
      retries: 5
    restart: unless-stopped

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    env_file:
      - ./backend/.env
    restart: unless-stopped
    depends_on:
      db:
        condition: service_healthy

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    restart: unless-stopped
    depends_on:
      - backend

volumes:
  jncrd_pgdata:
```

---

### Phase 2: Environment Variable Updates
- [x] **Update `.env`**: Modify connection string values in [backend/.env](file:///C:/Users/Jomar/Documents/GitHub/jncrd.dev/backend/.env) to reference port `5435` (or host `db` inside Docker network):
  * **Local Dev**:
    ```env
    DATABASE_URL=postgresql://jobmatchai:localdev@127.0.0.1:5435/jncrd_dev
    VECTOR_DB_URL=postgresql://jobmatchai:localdev@127.0.0.1:5435/jncrd_dev
    ```
  * **Inside Docker Network** (when running via Docker Compose):
    ```env
    DATABASE_URL=postgresql://jobmatchai:localdev@db:5432/jncrd_dev
    VECTOR_DB_URL=postgresql://jobmatchai:localdev@db:5432/jncrd_dev
    ```
- [x] **Update Example Env**: Sync values in `backend/.env.example`.

---

### Phase 3: Database Initialisation & Migrations
- [x] **Spin Up DB Container**:
  ```bash
  docker compose up -d db
  ```
- [x] **Enable pgvector Extension**: Connect to the database using `psql` or PGAdmin and verify the `vector` extension is active:
  ```sql
  \c jncrd_dev;
  CREATE EXTENSION IF NOT EXISTS vector;
  ```
- [x] **Run Startup migrations**: Start the FastAPI backend. Verify that the Alembic auto-migrations (lifespan configuration in [main.py](file:///C:/Users/Jomar/Documents/GitHub/jncrd.dev/backend/main.py)) construct the tables inside the new database container successfully:
  * Check backend logs:
    `Database migrations applied successfully via lifespan startup.`
  * Verify tables `chatbot_visitors`, `chatbot_otps`, `chatbot_daily_usage`, and pgvector embedding tables exist in `jncrd_dev`.

---

### Phase 4: Integration Webhook Verification
- [x] **Verify HTTP Sync Endpoint**: The resume data sync is sent via HTTP POST from `auto-apply-jobs`'s backend to `http://localhost:8000/api/sync/resume`.
- [x] **Trigger a Sync**: Use a test webhook trigger to ensure that payload parsing, chunking, and embedding successfully write vector records into the **new** database on port `5435`:
  ```bash
  # Send test payload to verify sync handler writes to the new db
  # signature and payload can be generated via local tools
  ```

---

### Phase 5: Verification & Testing
- [x] **Run Unit Tests**: Execute Python backend test cases to verify auth logic, rate-limit caps, and chat engines are fully intact:
  ```bash
  cd backend
  $env:PYTHONPATH=".."; uv run pytest
  ```
- [x] **Run Playwright E2E Tests**: Ran frontend playwright integration checks against the dedicated `jncrd_db` (port 5435). `tests/e2e/webhook-data.spec.js` (webhook sync → OTP via Postgres → RAG chat query) passed, confirming the full auth-to-chat flow works against the new isolated database. Command used:
  ```bash
  cd frontend
  npm run test:e2e
  ```
  Note: `tests/e2e/chat.spec.js` › "can type in the chat input" fails independently of this work — the GDPR consent banner (merged in `3ae1ce9`) now gates the chat input behind an "Accept & Continue" click, and the test still looks for a bare `input` before accepting. Unrelated to DB separation; needs its own fix.

---

## 🔄 Reversion / Rollback Plan
If database communication fails or needs to be temporarily unified again, revert connections back to the shared `auto-apply-jobs` container:
1. Stop the local `db` service: `docker compose down db`
2. Revert `DATABASE_URL` and `VECTOR_DB_URL` port to `5433` in [backend/.env](file:///C:/Users/Jomar/Documents/GitHub/jncrd.dev/backend/.env).
3. Restart backend service.
