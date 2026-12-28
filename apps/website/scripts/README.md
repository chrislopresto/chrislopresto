# Browser regression checks

All suites exercise the built Worker rather than a development server. They use real Chromium and WebKit where applicable and do not load external music or video content.

## Run locally

- `mise run ci` checks formatting, lint, types and all workspace unit/component tests and builds the site and Storybook.
- `mise run cloudflare:smoke` runs the **full** meaningful browser matrix by default. To run the critical push profile locally, set `SMOKE_PROFILE=critical mise run cloudflare:smoke`.
- `mise exec -- bash scripts/smoke-worker.sh good-things-smoke.mjs` runs one suite. Use `RESPONSIVE_SHARD=small|medium|mobile|wide|all` or `MOTION_ENGINE=webkit|chromium|all` to isolate a shard.

## Push and nightly policies

Push CI runs the same representative coverage and quick geometry across all supported viewport widths; the scheduled daily and manually dispatched workflow runs the full browser matrix. Nightly results are not hidden: each browser shard and the aggregate check report failure and upload available screenshots. A nightly run does not publish redundant Chromatic builds.

| Suite                | Critical push                                                                                                                                                                                    | Full/nightly                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Workspace checks     | All unit and component tests, lint, types and formatting                                                                                                                                         | Same                                                                                     |
| Worker               | Every site route, built asset, 404 response, Worker and Storybook build                                                                                                                          | Same                                                                                     |
| Storybook            | Representative canvas and docs in both browsers; live system preference, toolbar globals and site preference isolation                                                                           | All eight palette/mode combinations per browser                                          |
| Good Things          | Quick layout across six widths in both engines, full interactions on WebKit phone and Chromium desktop, image decode/size, actual dialog close and focus, direct URLs/history                    | Full interactions across all six widths in both engines and full appearance permutations |
| Homepage mosaic      | All three galleries' content, image/tap geometry on all four engine/width cases; full keyboard, dismissal, restored focus and media-free link behavior on WebKit phone and Chromium desktop      | Complete interaction on all four cases                                                   |
| Command palette      | Complete keyboard, scope, anchor, focus, history and Reduced behavior on WebKit phone and Chromium tablet                                                                                        | Both widths in both engines                                                              |
| Navigation and theme | Both engines, representative viewport and unsupported-engine fallback; real transition ready/finished and one history entry; final scroll, colors, contrast, Reduced                             | Additional viewport sizes and DPR2                                                       |
| Responsive routes    | Full checks on 390px and 1280px; quick route/header and overflow checks at other sizes; shared hero art direction, motion preferences, palette contrast, anchors and legacy preference migration | Full interaction/content/appearance matrix across five widths                            |

The tests assert outcomes and durable behavior: route and hash destinations, history, focus, drawer cleanup, geometry, asset decoding, contrast, preference persistence and reduced-motion semantics. They do **not** assert animation durations, frame counts, intermediate compositor opacity/colors, elapsed scroll time or easing curves. These are hardware-dependent, not reliable regression criteria. Browser wait conditions are tied to observable final state and required transition lifecycle, not arbitrary animation sample windows. Exact visual reviews still belong in preview/Chromatic.
