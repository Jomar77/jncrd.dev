#!/usr/bin/env bash
# Verification harness for jncrd.dev. Run from anywhere:
#   .claude/skills/verify-jncrd/scripts/verify.sh launch|doctor|drive-chat|drive-home|live|cleanup
# Ports 5500-5502, containers/volumes named verify-jncrd-*. Kills only what it started.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(git -C "$HERE" rev-parse --show-toplevel)"
STATE="${VERIFY_STATE:-/tmp/verify-jncrd-state}"      # pids, logs, scratch: removed by cleanup
OUT_ROOT="${VERIFY_OUT:-/tmp/verify-jncrd}"           # evidence: never removed by cleanup
CACHE="${VERIFY_CACHE:-/tmp/verify-jncrd-cache}"      # playwright@1.49.0 for the browser container
PW_IMAGE="${PW_IMAGE:-mcr.microsoft.com/playwright:v1.49.0-noble}"
DB_IMAGE="${DB_IMAGE:-pgvector/pgvector:pg18}"        # what CI and prod run
DB_PORT=5500 API_PORT=5501 WEB_PORT=5502
DB_URL="postgresql://verify:verify@127.0.0.1:${DB_PORT}/jncrd_verify"
# The browser runs in a container; it reaches the host API on the docker bridge gateway.
GW="$(docker network inspect bridge -f '{{(index .IPAM.Config 0).Gateway}}')"
API="http://${GW}:${API_PORT}/api"
LIVE="${LIVE_URL:-https://jncrd.dev}"

say() { printf '[verify-jncrd] %s\n' "$*"; }
die() { say "FAIL: $*"; exit 1; }
new_out() { OUT="$OUT_ROOT/$(date -u +%Y%m%dT%H%M%SZ)-$1"; mkdir -p "$OUT"; echo "$OUT"; }
psql_q() { docker exec verify-jncrd-db psql -U verify -d jncrd_verify -h 127.0.0.1 -At -c "$1"; }

launch() {
  mkdir -p "$STATE"
  docker inspect verify-jncrd-db >/dev/null 2>&1 && die "already launched; run cleanup first"

  say "db: $DB_IMAGE on 127.0.0.1:$DB_PORT (empty volume verify-jncrd-pgdata)"
  docker run -d --name verify-jncrd-db -p 127.0.0.1:${DB_PORT}:5432 \
    -e POSTGRES_DB=jncrd_verify -e POSTGRES_USER=verify -e POSTGRES_PASSWORD=verify \
    -v verify-jncrd-pgdata:/var/lib/postgresql "$DB_IMAGE" >/dev/null
  # Init scripts listen on the unix socket only; TCP answering means init is done.
  for _ in $(seq 60); do psql_q 'select 1' >/dev/null 2>&1 && break; sleep 1; done
  psql_q 'select 1' >/dev/null || die "db not ready"

  say "api: uv run uvicorn backend.main:app on ${GW}:${API_PORT}"
  (cd "$REPO/backend" && uv sync --frozen -q)
  # Every key set explicitly: backend/config.py load_dotenv() never overrides a set var,
  # so a real backend/.env (Resend, OpenAI) can't leak into the run. RESEND_API_KEY=""
  # makes request-otp log the code instead of emailing it (dev mode only).
  cd "$REPO"
  env PYTHONPATH="$REPO" ENVIRONMENT=development \
      DATABASE_URL="$DB_URL" VECTOR_DB_URL="$DB_URL" \
      JWT_SECRET_KEY="verify-only-$(date +%s)-not-a-secret-000000000000" \
      WEBHOOK_SECRET=verify-webhook-secret RESEND_API_KEY= \
      OPENAI_API_KEY="${OPENAI_API_KEY:-sk-verify-fake-no-calls}" \
      LANGSMITH_TRACING=false LANGCHAIN_TRACING_V2=false \
      nohup uv run --project backend uvicorn backend.main:app --host "$GW" --port $API_PORT \
      >"$STATE/api.log" 2>&1 </dev/null &
  echo $! >"$STATE/api.pid"
  for _ in $(seq 60); do
    grep -q "Database migrations applied successfully" "$STATE/api.log" 2>/dev/null \
      && curl -sf -m 5 "$API/health/live" >/dev/null && break
    sleep 1
  done
  curl -sf -m 5 "$API/health/live" >/dev/null || { tail -30 "$STATE/api.log"; die "api not up"; }

  say "web: vite dev in verify-jncrd-web, host 127.0.0.1:$WEB_PORT -> container :5173"
  [ -d "$REPO/frontend/node_modules" ] || (cd "$REPO/frontend" && npm ci --no-audit --no-fund -s)
  # Inside its own network namespace the page is http://localhost:5173, an origin the
  # API's development CORS list allows, without using host port 5173.
  docker run -d --name verify-jncrd-web -p 127.0.0.1:${WEB_PORT}:5173 \
    -v "$REPO/frontend:/app" -w /app -e VITE_API_URL="$API" \
    "$PW_IMAGE" npx vite --host 0.0.0.0 --port 5173 --strictPort >/dev/null
  for _ in $(seq 60); do curl -sf -m 5 "http://127.0.0.1:$WEB_PORT/" >/dev/null && break; sleep 1; done
  curl -sf -m 5 "http://127.0.0.1:$WEB_PORT/" >/dev/null || { docker logs verify-jncrd-web | tail; die "web not up"; }

  if [ ! -d "$CACHE/node_modules/playwright" ]; then
    say "caching playwright@1.49.0 (matches $PW_IMAGE browsers) in $CACHE"
    mkdir -p "$CACHE" && (cd "$CACHE" && npm i -s --no-audit --no-fund playwright@1.49.0 >/dev/null)
  fi
  say "READY  api=$API  web=http://127.0.0.1:$WEB_PORT  log=$STATE/api.log"
}

doctor() {
  local ok=1
  [ -f "$STATE/api.pid" ] && kill -0 "$(cat "$STATE/api.pid")" 2>/dev/null \
    && say "api pid $(cat "$STATE/api.pid") alive (ours)" || { say "api: not started by this harness"; ok=0; }
  [ "$(docker inspect -f '{{.State.Running}}' verify-jncrd-db 2>/dev/null)" = true ] \
    && say "db: $(psql_q 'select version_num from alembic_version') (alembic head)" || { say "db: down"; ok=0; }
  [ "$(docker inspect -f '{{.State.Running}}' verify-jncrd-web 2>/dev/null)" = true ] \
    && curl -sf -m 5 "http://127.0.0.1:$WEB_PORT/" | grep -q '<div id="root">' \
    && say "web: vite serving" || { say "web: down"; ok=0; }
  say "live:  $(curl -s -m 5 -o /dev/null -w '%{http_code}' "$API/health/live")"
  # Expected without a real OpenAI key and synced resume: 503 failed=[resume_data] (+ llm
  # about 60 s after start, when the canary call fails). database/vector_store must not fail.
  local ready; ready="$(curl -s -m 5 "$API/health/ready")"; say "ready: $ready"
  echo "$ready" | grep -q '"database"\|"vector_store"' && { say "db or vector store failing"; ok=0; }
  say "commit $(git -C "$REPO" rev-parse --short HEAD) on $(git -C "$REPO" branch --show-current)"
  [ $ok = 1 ] && say "DOCTOR OK" || die "doctor found problems"
}

run_browser() {  # $1 = script name in scripts/, $2 = evidence dir; extra env via BROWSER_ENV
  cp "$HERE/$1" "$CACHE/$1"
  docker run --rm --name "verify-jncrd-pw-$$" --network container:verify-jncrd-web \
    -v "$CACHE:/s" -v "$2:/out" -v "$STATE:/work" -w /s ${BROWSER_ENV:-} \
    "$PW_IMAGE" node "$1"
}

drive_chat() {
  local out email; out="$(new_out chat-signin)"; email="verify+$(date +%s)@example.com"
  rm -f "$STATE/otp.txt"
  say "drive chat-signin as $email -> $out"
  # The page asks for the code; the dev API logs it instead of emailing. Hand it over.
  ( for _ in $(seq 60); do
      code="$(grep -o "OTP for $email is [0-9]\{6\}" "$STATE/api.log" | tail -1 | grep -o '[0-9]\{6\}$' || true)"
      [ -n "$code" ] && { echo "$code" >"$STATE/otp.txt"; exit 0; }; sleep 1
    done ) & local feeder=$!
  BROWSER_ENV="-e EMAIL=$email" run_browser drive-chat.mjs "$out" || { kill $feeder 2>/dev/null; die "browser drive failed, see $out"; }
  wait $feeder || true
  # Side effects, read back from the database (second view of the stored state).
  {
    echo "chatbot_visitors (email|is_verified|questions_asked):"
    psql_q "select email,is_verified,questions_asked from chatbot_visitors where email='$email'"
    echo "chatbot_otps (email|is_used|failed_attempts):"
    psql_q "select email,is_used,failed_attempts from chatbot_otps where email='$email'"
    echo "chatbot_daily_usage rows: $(psql_q 'select count(*) from chatbot_daily_usage')"
  } >"$out/db.txt"
  sed -E 's/(OTP for [^ ]+ is )[0-9]{6}/\1******/' "$STATE/api.log" >"$out/api.log"
  cat "$out/db.txt"
  grep -q "^$email|t|0$" <(sed -n '/chatbot_visitors/,/chatbot_otps/p' "$out/db.txt") || die "visitor row not verified with 0 questions used"
  grep -q "^$email|t|0$" <(sed -n '/chatbot_otps/,$p' "$out/db.txt") || die "otp not marked used"
  say "PASS chat-signin  evidence: $out"
}

drive_home() {
  local out; out="$(new_out home)"
  say "drive home -> $out"
  run_browser drive-home.mjs "$out" || die "browser drive failed, see $out"
  say "PASS home  evidence: $out"
}

live() {  # read-only GETs; never requests an OTP or posts anything to the live site
  local out; out="$(new_out live)"
  curl -s -m 15 -D "$out/home.headers" -o "$out/home.html" "$LIVE/" \
    || die "cannot reach $LIVE (network or proxy blocks it?)"
  local hs; hs="$(head -1 "$out/home.headers")"; say "home:  $hs"
  echo "$hs" | grep -q ' 200' || die "home not 200"
  grep -q '<div id="root">' "$out/home.html" || die "home page has no app root"
  # $LIVE/api/* is Vercel's SPA rewrite (index.html, 200), never the API. The API URL is
  # baked into the bundle from VITE_API_URL; read it there unless LIVE_API is given.
  local api="${LIVE_API:-}"
  if [ -z "$api" ]; then
    local js; js="$(grep -o '/assets/index-[^"]*\.js' "$out/home.html" | head -1)"
    api="$(curl -s -m 15 "$LIVE$js" | grep -o 'https://[a-zA-Z0-9.-]*/api' | grep -v localhost | head -1)"
  fi
  [ -n "$api" ] || die "API URL not found in the bundle; rerun with LIVE_API=https://<host>/api"
  echo "$api" >"$out/api-url.txt"
  local rs; rs="$(curl -s -m 15 -o "$out/ready.json" -w '%{http_code} %{content_type}' "$api/health/ready")" \
    || die "cannot reach $api"
  say "ready: $api/health/ready -> $rs $(cat "$out/ready.json")"
  grep -q '"status":"ready"' "$out/ready.json" || die "live API not ready (body above names the failed checks)"
  say "PASS live  evidence: $out"
}

cleanup() {
  if [ -f "$STATE/api.pid" ]; then
    local pid; pid="$(cat "$STATE/api.pid")"
    # uv run forks uvicorn; stop the children first, then uv itself.
    pkill -TERM -P "$pid" 2>/dev/null || true; kill "$pid" 2>/dev/null || true
  fi
  docker rm -f verify-jncrd-web verify-jncrd-db >/dev/null 2>&1 || true
  docker ps -aq --filter name=verify-jncrd-pw- | xargs -r docker rm -f >/dev/null
  docker volume rm verify-jncrd-pgdata >/dev/null 2>&1 || true
  rm -f "$STATE"/api.pid "$STATE"/api.log "$STATE"/otp.txt
  rmdir "$STATE" 2>/dev/null || echo "left $STATE (holds files cleanup did not create)"
  say "cleaned up (evidence kept in $OUT_ROOT)"
}

case "${1:-}" in
  launch) launch ;; doctor) doctor ;; drive-chat) drive_chat ;; drive-home) drive_home ;;
  live) live ;; cleanup) cleanup ;;
  *) echo "usage: $0 launch|doctor|drive-chat|drive-home|live|cleanup"; exit 2 ;;
esac
