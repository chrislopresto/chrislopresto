#!/usr/bin/env bash
set -euo pipefail

case "${1:-}" in
  critical) engines=(chromium) ;;
  full) engines=(chromium webkit) ;;
  *) echo "Expected critical or full browser profile" >&2; exit 1 ;;
esac

# Browser revisions come directly from the frozen pnpm lockfile. Cache hits
# avoid downloading binaries, and Playwright installs missing exact revisions.
workspace=(pnpm --filter @chrislopresto/website exec)
"${workspace[@]}" playwright install "${engines[@]}"

verify_browsers() {
  "${workspace[@]}" node --input-type=module -e '
    import { chromium, webkit } from "playwright";
    const available = { chromium, webkit };
    for (const name of process.argv.slice(1)) {
      const browser = await available[name].launch({ headless: true });
      await browser.close();
      console.log(name + " launched");
    }
  ' "${engines[@]}"
}

# Hosted Ubuntu images already support Chromium. A full nightly run also
# needs WebKit libraries; install official dependencies whenever necessary.
# A failed retry fails the job rather than silently skipping an engine.
if ! verify_browsers; then
  "${workspace[@]}" playwright install-deps "${engines[@]}"
  verify_browsers
fi
