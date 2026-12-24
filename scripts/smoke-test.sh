#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

echo "==> Checking server build (TypeScript typecheck, where configured)..."
# Monorepo-style project: server is plain Node/ESM. If there was a typecheck step,
# run it here. Currently nothing in package.json defines a typecheck for the server.
echo "    (server uses plain JS/ESM, no TS compilation step)"

echo "==> Smoke-testing the API server..."

# Start the server in the background.
npm run dev --prefix server > /tmp/geopoltics-server.log 2>&1 &
SERVER_PID=$!
cleanup() {
  if kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT

echo "    waiting for server to be ready..."
for i in $(seq 1 30); do
  if curl -s http://localhost:5050/api/health >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

if ! curl -s http://localhost:5050/api/health >/dev/null 2>&1; then
  echo "ERROR: server did not start within 30s"
  echo "---- server log ----"
  cat /tmp/geopoltics-server.log
  exit 1
fi

echo "    server is up. Running smoke checks..."

check() {
  local name="$1"
  local method="${2:-GET}"
  local url="${3:-}"
  local body="${4:-}"
  local expect_field="${5:-}"
  local expect_value="${6:-}"

  local response
  if [ -n "$body" ]; then
    response=$(curl -s -X "$method" "$url" -H "Content-Type: application/json" -d "$body")
  else
    response=$(curl -s -X "$method" "$url")
  fi

  if [ -n "$expect_field" ]; then
    if echo "$response" | jq -e ".$expect_field" >/dev/null 2>&1; then
      echo "  ✓ $name"
      return 0
    else
      echo "  ✗ $name — missing or invalid field '$expect_field'"
      echo "    response: $response"
      return 1
    fi
  fi

  # If we got any HTTP response, consider it a pass for endpoint-existence checks.
  if [ -n "$response" ]; then
    echo "  ✓ $name"
    return 0
  fi

  echo "  ✗ $name — empty response"
  return 1
}

FAILED=0

# 1. Health
check "health" GET "http://localhost:5050/api/health" "status"

# 2. Events list
check "events list" GET "http://localhost:5050/api/events" "events" "[]" || FAILED=1

# 3. Personas list
check "personas list" GET "http://localhost:5050/api/personas" "personas" "[]" || FAILED=1

# 4. Governance sources
check "governance sources" GET "http://localhost:5050/api/governance/sources" "pipeline" "[]" || FAILED=1

# 5. Scenario endpoint exists (GET /api/scenarios/:eventId)
# Pick the first event id from the events list.
EVENT_ID=$(curl -s http://localhost:5050/api/events | jq -r '.events[0].id // empty')
if [ -z "$EVENT_ID" ]; then
  echo "  ✗ could not resolve an event id from /api/events"
  FAILED=1
else
  check "scenarios list endpoint" GET "http://localhost:5050/api/scenarios/$EVENT_ID" "scenarios" "[]" || FAILED=1
fi

# 6. Scenario simulation endpoint exists (POST /api/scenarios/simulate)
if [ -n "$EVENT_ID" ]; then
  check "scenario simulate endpoint" POST "http://localhost:5050/api/scenarios/simulate" \
    "{\"eventId\":\"$EVENT_ID\",\"parameters\":{}}" "event" || FAILED=1
fi

# 7. Q&A endpoint exists (POST /api/qa)
check "qa endpoint" POST "http://localhost:5050/api/qa" \
  '{"question":"What is the main issue?"}' "answer" || FAILED=1

# 8. News endpoint exists (Currents requires a key; verify it returns a structured error or articles).
check "news endpoint" GET "http://localhost:5050/api/news" "articles" "[]" || FAILED=1

# 9. Graph search endpoint exists
check "graph search endpoint" GET "http://localhost:5050/api/graph/search?q=shipping" "results" "[]" || FAILED=1

if [ "$FAILED" -gt 0 ]; then
  echo ""
  echo "Smoke tests failed."
  echo "---- server log ----"
  cat /tmp/geopoltics-server.log
  exit 1
fi

echo ""
echo "All smoke checks passed."
echo "---- server log (last 30 lines) ----"
tail -n 30 /tmp/geopoltics-server.log
