#!/usr/bin/env bash
# Build, start the production server on a free port, run scripts/seo-check.mjs
# against it, stop the server and exit with the check's exit code.
set -uo pipefail
cd "$(dirname "$0")/.."

# One retry: next/font/google downloads fonts at build time and occasionally fails transiently.
npm run build || npm run build || exit 1

LOG_DIR="${TMPDIR:-/tmp}"
PORT=$(node -e "const s=require('net').createServer().listen(0,()=>{console.log(s.address().port);s.close()})")
LOG="$LOG_DIR/seo-verify-next-$PORT.log"
npx next start -p "$PORT" > "$LOG" 2>&1 &
PID=$!
cleanup() { pkill -P "$PID" 2>/dev/null; kill "$PID" 2>/dev/null; wait "$PID" 2>/dev/null; }
trap cleanup EXIT

for _ in $(seq 60); do
  kill -0 "$PID" 2>/dev/null || { echo "next start exited:"; cat "$LOG"; exit 1; }
  curl -sf "http://localhost:$PORT/robots.txt" > /dev/null && break
  sleep 1
done

node scripts/seo-check.mjs --base "http://localhost:$PORT"
