# Browser regression checks

All suites exercise the built Worker rather than a development server. They use real Chromium and WebKit where applicable and do not load external music or video content.

## Run locally

- `mise run ci` checks formatting, lint, types and all workspace unit/component tests and builds the site and Storybook.
- `mise run cloudflare:smoke` runs the **full** meaningful browser matrix by default. To run the critical push profile locally, set `SMOKE_PROFILE=critical mise run cloudflare:smoke`.
- `mise exec -- bash scripts/smoke-worker.sh good-things-smoke.mjs` runs one suite. Use `RESPONSIVE_SHARD=small|medium|mobile|wide|all` or `MOTION_ENGINE=webkit|chromium|all` to isolate a shard.

## Push and nightly policies

Push CI uses Chromium only, including the workspace browser tests. Scheduled and manually dispatched workflows run the full smoke matrix, adding WebKit for suites that support it. Nightly results are not hidden: each browser shard and the aggregate check report failure and upload available screenshots. A nightly run does not publish redundant Chromatic builds.

- **Workspace and Worker:** all unit and component tests, lint, types and formatting; build the Worker and Storybook once, then check routes, assets and the 404 response against the exact built Worker.
- **Storybook:** representative canvas and docs appearance, system preference, toolbar globals and site preference isolation on push; all eight palette/mode combinations per browser in full runs.
- **Good Things:** quick layout across six widths and complete interaction at representative phone/desktop widths on push; interactions across six widths in both browsers and full appearance permutations in full runs.
- **Homepage mosaic:** bounds and image/tap geometry on supported widths, plus keyboard, dialog dismissal and focus restoration at representative widths on push; all engine/width cases in full runs.
- **Command palette:** keyboard, scope, anchor, focus, history and Reduced behavior at representative widths; additional engine/width permutations in full runs.
- **Navigation, theme and responsive routes:** representative viewport checks, supported/unsupported transition behavior, route and section outcomes, geometry and preference persistence; additional viewport, DPR and appearance coverage in full runs.
- **Press kit and portrait tuner:** geometry at all four widths, clipboard and tuner interactions at 390px and 1280px, and actual download responses at 390px on push. Full runs repeat every interaction and download check at all four widths.
- **Share metadata:** server-rendered tags, canonical URLs, cards and icon dimensions independent of viewport. Responsive checks retain browser-rendered canonical and OG metadata and favicon assertions.

The tests assert outcomes and durable behavior: route and hash destinations, history, focus, drawer cleanup, geometry, asset decoding, contrast, preference persistence and reduced-motion semantics. They do **not** assert animation durations, frame counts, intermediate compositor opacity/colors, elapsed scroll time or easing curves. These are hardware-dependent, not reliable regression criteria. Browser wait conditions are tied to observable final state and required transition lifecycle, not arbitrary animation sample windows. Exact visual reviews still belong in preview/Chromatic.
