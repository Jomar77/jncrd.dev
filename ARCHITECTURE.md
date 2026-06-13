# jncrd.dev — Backend Architecture & Database Strategy

> **Author:** Documented from the revised design conversation.
> **Purpose:** This document exists to prevent confusion for any developer or AI agent working on this project. Read this before making database or infrastructure changes.

---

## Core Design Decision: Isolated Logical Database

**`jncrd.dev` does NOT run its own separate database container, but it DOES own its own isolated logical database (`jncrd_dev`) inside the shared PostgreSQL server.**

The project connects to the existing PostgreSQL server owned by the [`auto-apply-jobs`](https://github.com/Jomar77/auto-apply-jobs) project, but operates within the `jncrd_dev` database to ensure complete isolation.

This was an explicit decision made to balance cost and architecture:
1. **Cost:** Running a single PostgreSQL server with pgvector saves resources and money.
2. **Architecture:** Creating a logical `jncrd_dev` database ensures zero ORM collisions with the .NET Entity Framework used by `auto-apply-jobs`. It also allows persistent storage of limits and OTPs across server restarts.

### What This Means in Practice

```
┌──────────────────────┐       ┌─────────────────────────────────────┐
│   auto-apply-jobs    │       │           jncrd.dev                 │
│   (.NET Backend)     │       │       (FastAPI Backend)             │
│                      │       │                                     │
│  Owns & manages the  │ ───►  │  Owns & manages the jncrd_dev       │
│  jobmatchai database │webhook│  database on the same server        │
│  on port 5433/5434   │       │                                     │
└──────────────────────┘       └─────────────────────────────────────┘
         │                                    │
         │         ┌──────────────────┐       │
         └────────►│ PostgreSQL Server│◄──────┘
                   │ (port 5434)      │
                   │                  │
                   │ DB: jobmatchai   │ ← auto-apply-jobs tables
                   │                  │
                   │ DB: jncrd_dev    │ ← jncrd.dev tables + vectors
                   └──────────────────┘
```

### Key Points

- **No New Docker Containers:** We do not spin up a separate Postgres container. The `docker-compose.yml` for `jncrd_dev` should not be used in production unless configured specifically for a local instance mirroring the production setup.
- **`DATABASE_URL` and `VECTOR_DB_URL`** in `.env` must point to the `jncrd_dev` logical database (e.g., `postgresql://jobmatchai:localdev@127.0.0.1:5434/jncrd_dev`).
- **`Base.metadata.create_all()`** in `main.py` creates `jncrd.dev`'s own tables (`visitors`, `otp_requests`, `daily_usage`, etc.) inside the `jncrd_dev` database. Because it is a separate database, there is no risk of colliding with `auto-apply-jobs`.

---

## Data Flow: How Resume Data Gets to the Chatbot

```
auto-apply-jobs                          jncrd.dev
─────────────────                        ─────────────────
User edits resume                        
in HireTū UI                            
       │                                 
       ▼                                 
.NET backend parses                      
& stores in its DB                           
       │                                 
       ▼                                 
PortfolioSync webhook ──── POST ────►  /api/sync/resume endpoint
(sends structured                            │
 resume JSON with                            ▼
 HMAC signature)                       sync_embedder.py
                                       - Validates payload
                                       - Chunks resume into sections
                                       - Clears old embeddings
                                       - Embeds into pgvector
                                             │
                                             ▼
                                       resume_vectors collection
                                       (inside jncrd_dev DB)
                                             │
                                             ▼
                                       rag_engine.py reads vectors
                                       when visitors ask questions
                                       via the AI chatbot
```

---

## What jncrd.dev Owns (Its Tables)

These tables are created by `Base.metadata.create_all()` and live inside the `jncrd_dev` logical database:

| Table | Purpose |
|-------|---------|
| `chatbot_visitors` | Stores visitor emails and verification status |
| `chatbot_otps` | Stores OTP codes for email verification |
| `chatbot_daily_usage` | Tracks daily OpenAI API cost (hard cap: $0.50/day) |
| `langchain_pg_embedding` | Stores the pgvector embeddings for the resume data, created by LangChain |
| `langchain_pg_collection`| Stores the collection name (`resume_vectors`) |

---

## Environment Variables

```env
# Points to the isolated jncrd_dev logical database on the shared server
DATABASE_URL=postgresql://jobmatchai:localdev@127.0.0.1:5434/jncrd_dev
VECTOR_DB_URL=postgresql://jobmatchai:localdev@127.0.0.1:5434/jncrd_dev
VECTOR_COLLECTION_NAME=resume_vectors

# Must match the Secret in auto-apply-jobs/appsettings.json > PortfolioSync
WEBHOOK_SECRET=test_secret_for_local_dev
WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS=300

# OpenAI for chat + embeddings
OPENAI_API_KEY=

# Resend for OTP emails (prints to console if empty)
RESEND_API_KEY=

# JWT Secret for Auth Token Generation
JWT_SECRET_KEY=your_jwt_secret_key_here
```

---

## Setup & Running Locally

### 1. Database Setup
You must manually create the isolated database on the existing Postgres server:
```sql
CREATE DATABASE jncrd_dev;
```
*(Optional depending on user permissions: `CREATE EXTENSION vector;` inside `jncrd_dev`)*

### 2. Start Applications
1. Start the `auto-apply-jobs` database container (the Postgres server on port 5434).
2. Start the `jncrd.dev` FastAPI backend — it will automatically run `Base.metadata.create_all()` to build its tables in `jncrd_dev`.
3. Start the `jncrd.dev` Vite frontend.
4. Optionally start the `auto-apply-jobs` .NET backend if you want webhook sync to work.
