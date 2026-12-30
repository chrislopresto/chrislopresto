import assert from 'node:assert/strict';

const profile = process.env.SMOKE_PROFILE ?? 'full';
assert.ok(profile === 'critical' || profile === 'full', 'Invalid smoke profile: ' + profile);
export const fullSmoke = profile === 'full';

// All suites use the same engine policy: critical runs Chromium only;
// complete nightly/manual and default local runs exercise both engines.
export function smokeEngines(engines) {
  const selected = fullSmoke ? engines : engines.filter(([name]) => name.toLowerCase() === 'chromium');
  assert.ok(selected.length > 0, 'No browser selected for smoke profile ' + profile);
  return selected;
}
