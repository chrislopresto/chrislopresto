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
pnpm --filter @chrislopresto/website exec wrangler dev --local --ip 127.0.0.1 --port "$port" >"$log" 2>&1 &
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
# Benchmark: one read-only local Worker and one installed environment for
# all five isolated browser groups. Each group gets its own screenshot directory.
if [[ "${1:-}" == "--shared-groups" ]]; then
  echo "Shared browser groups: $(nproc) logical CPUs"
  log_dir=$(mktemp -d)
  names=(storybook mosaics motion mobile wide)
  pids=()
  run_group() {
    local name="$1" shard="$2" start=$SECONDS
    shift 2
    export RESPONSIVE_SHARD="$shard"
    if [[ -n "${RESPONSIVE_SCREENSHOT_DIR:-}" ]]; then
      export RESPONSIVE_SCREENSHOT_DIR="$RESPONSIVE_SCREENSHOT_DIR/$name"
    fi
    for suite in "$@"; do
      if ! pnpm --filter @chrislopresto/website exec node "scripts/$suite" "$base"; then
        echo "$name failed after $((SECONDS - start))s"
        return 1
      fi
    done
    echo "$name passed in $((SECONDS - start))s"
  }

  run_group storybook all storybook-appearance-smoke.mjs command-subsections-smoke.mjs >"$log_dir/storybook" 2>&1 & pids+=("$!")
  run_group mosaics all share-metadata-smoke.mjs press-kit-smoke.mjs good-things-smoke.mjs home-mosaic-smoke.mjs >"$log_dir/mosaics" 2>&1 & pids+=("$!")
  run_group motion all webkit-motion-smoke.mjs >"$log_dir/motion" 2>&1 & pids+=("$!")
  run_group mobile mobile responsive-smoke.mjs >"$log_dir/mobile" 2>&1 & pids+=("$!")
  run_group wide wide responsive-smoke.mjs >"$log_dir/wide" 2>&1 & pids+=("$!")
  failure=0
  for i in "${!pids[@]}"; do
    if ! wait "${pids[i]}"; then failure=1; fi
    echo "::group::Browser group ${names[i]}"
    cat "$log_dir/${names[i]}"
    echo "::endgroup::"
  done
  rm -rf "$log_dir"
  exit "$failure"
fi

# The default local command stays exhaustive. CI may pass a subset explicitly.
if [[ "$#" -eq 0 ]]; then
  set -- share-metadata-smoke.mjs press-kit-smoke.mjs storybook-appearance-smoke.mjs good-things-smoke.mjs home-mosaic-smoke.mjs command-subsections-smoke.mjs webkit-motion-smoke.mjs responsive-smoke.mjs
fi
for suite in "$@"; do
  [[ "$suite" =~ ^[a-z-]+-smoke\.mjs$ ]] || { echo "Invalid smoke suite: $suite" >&2; exit 1; }
  pnpm --filter @chrislopresto/website exec node "scripts/$suite" "$base"
done
