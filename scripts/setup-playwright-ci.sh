#!/usr/bin/env bash
set -euo pipefail

# The lockfile determines the Playwright revision; its installer verifies the
# browser cache and downloads any missing binaries. Both engines are required.
workspace=(pnpm --filter @chrislopresto/website exec)
"${workspace[@]}" playwright install chromium webkit

verify_browsers() {
  "${workspace[@]}" node --input-type=module -e '
    import { chromium, webkit } from "playwright";
    for (const engine of [chromium, webkit]) {
      const browser = await engine.launch({ headless: true });
      await browser.close();
      console.log(engine.name() + " launched");
    }
  '
}

# GitHub-hosted Ubuntu runners may already contain the required OS libraries.
# If the image changes, use Playwright's official installer and fail if either
# engine still cannot launch. Do not silently skip browser coverage.
if ! verify_browsers; then
  "${workspace[@]}" playwright install-deps chromium webkit
  verify_browsers
fi
