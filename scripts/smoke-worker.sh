#!/usr/bin/env bash
set -euo pipefail

export SMOKE_PROFILE="${SMOKE_PROFILE:-full}"
case "$SMOKE_PROFILE" in
  full|critical) ;;
  *) echo "Invalid smoke profile: $SMOKE_PROFILE" >&2; exit 1 ;;
esac

port="${WORKER_SMOKE_PORT:-8787}"
base="http://127.0.0.1:$port"
log=$(mktemp)
worker_args=()
if [[ -n "${SMOKE_PREBUILT_WORKER:-}" ]]; then
  # CI restores the validated dry-run bundle; no bundling the same Worker again.
  test -s "apps/website/$SMOKE_PREBUILT_WORKER"
  worker_args=("$SMOKE_PREBUILT_WORKER" --no-bundle)
fi
pnpm --filter @chrislopresto/website exec wrangler dev "${worker_args[@]}" --local --ip 127.0.0.1 --port "$port" >"$log" 2>&1 &
worker=$!
cleanup() {
  kill "$worker" 2>/dev/null || true
  wait "$worker" 2>/dev/null || true
  rm -f "$log"
}
trap cleanup EXIT

ready=0
for _ in {1..60}; do
  if curl --silent --fail --max-time 3 "$base/" > /dev/null; then ready=1; break; fi
  if ! kill -0 "$worker" 2>/dev/null; then break; fi
  sleep 1
done
if [[ "$ready" != 1 ]]; then cat "$log"; exit 1; fi
for route in / /music /thoughts /good-things /contact /press-kit /design-system /storybook/ /favicon.ico; do
  echo "Checking $route"
  curl --silent --show-error --fail --location "$base$route" > /dev/null
done
html=$(curl --silent --show-error --fail "$base/")
asset=$(printf '%s' "$html" | grep -oE '/assets/[^"[:space:]<>]+\.(js|css)' | sed -n '1p')
[[ -n "$asset" ]]
curl --silent --show-error --fail "$base$asset" > /dev/null
status=$(curl --silent --output /dev/null --write-out '%{http_code}' "$base/this-route-does-not-exist")
[[ "$status" = 404 ]]
echo 'Worker smoke checks passed.'
# The default local command stays exhaustive. CI passes a subset to each
# runner so expensive browser processes never contend on one machine.
if [[ "$#" -eq 0 ]]; then
  set -- share-metadata-smoke.mjs press-kit-smoke.mjs storybook-appearance-smoke.mjs good-things-smoke.mjs home-mosaic-smoke.mjs command-subsections-smoke.mjs webkit-motion-smoke.mjs responsive-smoke.mjs
fi
for suite in "$@"; do
  [[ "$suite" =~ ^[a-z-]+-smoke\.mjs$ ]] || { echo "Invalid smoke suite: $suite" >&2; exit 1; }
  pnpm --filter @chrislopresto/website exec node "scripts/$suite" "$base"
done
