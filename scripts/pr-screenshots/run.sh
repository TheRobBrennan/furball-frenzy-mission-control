#!/usr/bin/env bash
set -euo pipefail

BASE="" HEAD_REF="" OUT=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    --base) BASE="$2"; shift 2 ;;
    --head) HEAD_REF="$2"; shift 2 ;;
    --out) OUT="$2"; shift 2 ;;
    *) echo "Unknown argument: $1" >&2; exit 1 ;;
  esac
done
[ -n "$BASE" ] && [ -n "$HEAD_REF" ] && [ -n "$OUT" ] || { echo "Usage: $0 --base <ref> --head <ref> --out <dir>" >&2; exit 1; }

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
HERE="$REPO/scripts/pr-screenshots"
APP_REL="apps/web"
OUT="$(mkdir -p "$OUT" && cd "$OUT" && pwd)"
WORK="$(mktemp -d)"
SERVER_PID=""
cleanup() {
  [ -n "$SERVER_PID" ] && kill "$SERVER_PID" 2>/dev/null || true
  for tree in "$WORK/before" "$WORK/after"; do
    [ -d "$tree" ] && git -C "$REPO" worktree remove --force "$tree" >/dev/null 2>&1 || true
  done
  rm -rf "$WORK"
}
trap cleanup EXIT

CHANGED="$WORK/changed-files.txt"
git -C "$REPO" diff --name-only "$BASE...$HEAD_REF" > "$CHANGED"
SHOT_NAMES="$(node "$HERE/select.mjs" "$HERE/shots.json" < "$CHANGED")"
if [ -z "$SHOT_NAMES" ]; then
  echo "No screenshot mappings match changed files; skipping capture."
  exit 0
fi
echo "Selected screenshots: $SHOT_NAMES"

capture_ref() {
  local label="$1" ref="$2" port="$3"
  local tree="$WORK/$label" app="$WORK/$label/$APP_REL"
  git -C "$REPO" worktree add --detach "$tree" "$ref" >/dev/null
  # The base may predate this capture setup; use the head's configuration and test.
  mkdir -p "$app/e2e" "$tree/scripts/pr-screenshots"
  cp "$REPO/apps/web/e2e/screenshots.spec.ts" "$app/e2e/"
  cp "$HERE/shots.json" "$tree/scripts/pr-screenshots/"
  cp "$HERE/select.mjs" "$tree/scripts/pr-screenshots/"
  (cd "$app" && pnpm install --frozen-lockfile && pnpm build >"$WORK/$label-build.log" 2>&1) \
    || { tail -40 "$WORK/$label-build.log" >&2; exit 1; }
  (cd "$app" && exec pnpm start --port "$port") >"$WORK/$label-server.log" 2>&1 &
  SERVER_PID=$!
  curl -fsS -o /dev/null --retry 60 --retry-connrefused --retry-all-errors --retry-delay 1 "http://localhost:$port/" \
    || { tail -30 "$WORK/$label-server.log" >&2; exit 1; }
  (cd "$app" && CI=true E2E_BASE_URL="http://localhost:$port" PR_SHOTS_LABEL="$label" PR_SHOTS_NAMES="$SHOT_NAMES" PR_SHOTS_OUT="$OUT" pnpm exec playwright test e2e/screenshots.spec.ts --project=desktop-1280 --workers=1)
  kill "$SERVER_PID" 2>/dev/null || true
  wait "$SERVER_PID" 2>/dev/null || true
  SERVER_PID=""
}

capture_ref before "$BASE" 3100
capture_ref after "$HEAD_REF" 3101
ls -1 "$OUT"/*.png
