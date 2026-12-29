# Resume sync webhook

The job-application app (HireTu, `auto-apply-jobs`) posts Jomar's resume to `POST /api/sync/resume`, signed with HMAC-SHA256. The API chunks and embeds it into pgvector; that is what the chatbot answers from and what clears `resume_data` in readiness. There is no UI; the "user" is the sending service.

## Sub-features

- `sync-auth` rejects missing headers (401), a bad signature (401), a timestamp older than 300 s (401) and a non-integer timestamp (400).
- `sync-schema` rejects an invalid payload (400) and `version` other than 1 (400).
- `sync-embed` embeds a valid payload and returns `Resume data synced and embedded.` (needs a real OpenAI key).

## How to get to it (user POV)

- HireTu's sync job, or by hand: `POST http://172.17.0.1:5501/api/sync/resume` with headers `X-Webhook-Signature: sha256=<hex>` and `X-Webhook-Timestamp: <unix seconds>`.

## Driving it with verify.sh

Preconditions:

- Stack launched (`WEBHOOK_SECRET=verify-webhook-secret`), doctor OK.

- **Sign and send.** Build the body, then:
  `ts=$(date +%s); sig=$(printf '%s' "$body" | openssl dgst -sha256 -hmac verify-webhook-secret | awk '{print $NF}'); curl -s -w ' %{http_code}\n' -X POST http://172.17.0.1:5501/api/sync/resume -H 'Content-Type: application/json' -H "X-Webhook-Timestamp: $ts" -H "X-Webhook-Signature: sha256=$sig" --data "$body"`.
  Body shape: `{"version":1,"data":{"profile":{"name","jobTitle","summary","avoidIndustries":[],"workType"},"workHistory":[{"company","title","summary","startDate","endDate"}],"achievements":[{"title","body","tags":[],"skills":[]}],"techDepths":[{"technology","detail"}],"softSkills":[{"name","evidence"}],"interviewStories":[{"situation","task","action","result","tags":[]}],"skillProfiles":[{"name","skills":[],"yearsExperience":0}]}}` (see `backend/sync_embedder.py`).
- **Auth paths (no key needed).** Change one byte of `sig`: 401 `Invalid webhook signature.`. Use `ts=$(( $(date +%s) - 1000 ))` with a matching signature: 401 `...too old...`. Drop both headers: 401 `Missing webhook headers.`. Sign a full valid body with `"version":2`: 400 `Unsupported payload version: 2` (the schema is checked first, so `{"version":2,"data":{}}` gives 400 `Invalid payload schema` instead). These four were run on 29 Dec 2026.
- **Embed (key needed).** With a real `OPENAI_API_KEY`: 200 `{"status":"success",...}`, then `docker exec verify-jncrd-db psql -U verify -d jncrd_verify -h 127.0.0.1 -At -c 'select count(*) from langchain_pg_embedding'` is above 0 and `/api/health/ready` no longer lists `resume_data`. With the fake key it returns 500 `Failed to process and embed resume (ref <id>)`, which is the expected skip.

## Gotchas

- Sign the exact bytes you send: `--data "$body"` with the same string, no `jq` re-formatting in between.
- `frontend/tests/e2e/webhook-data.spec.js` drives this path too but needs Postgres and a real key; it is not in CI.
- Never post to the live API: it replaces the chatbot's real knowledge.
