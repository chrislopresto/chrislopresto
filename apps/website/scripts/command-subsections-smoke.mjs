import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
import { smokeEngines } from './smoke-engines.mjs';
import { mkdir } from 'node:fs/promises';

const base = process.argv[2];
assert.ok(base, 'Worker URL is required');
const screenshots = process.env.RESPONSIVE_SCREENSHOT_DIR;
if (screenshots) await mkdir(screenshots, { recursive: true });
const labels = [
  'Home / Bio',
  'Home / Music',
  'Home / Good Things',
  'Home / Thoughts',
  'Home / Bio / Software',
  'Home / Bio / Music',
  'Home / Bio / Miscellaneous',
  'Music / Performances',
  'Music / Recordings',
  'Music / Gear',
  'Music / Technology',
  'Music / Background',
  'Music / Photos',
  'Music / Contact',
  'Thoughts / Talks',
];
const historyIndex = (page) => page.evaluate(() => history.state.idx);
const scrollY = (page) => page.evaluate(() => window.scrollY);

async function openPalette(page, via = 'keyboard') {
  if (via === 'drawer') {
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await page.getByRole('button', { name: 'Search or run a command' }).click();
  } else {
    await page.keyboard.press(via === 'meta' ? 'Meta+k' : 'Control+k');
  }
  const input = page.getByPlaceholder('Type a command or search...');
  await input.waitFor();
  await page.waitForFunction(
    () => document.activeElement?.getAttribute('placeholder') === 'Type a command or search...',
  );
  return input;
}

async function observeHandoff(page) {
  await page.evaluate(() => {
    window.__commandHandoffs = [];
    const observer = new MutationObserver(() => {
      const handoff = document.querySelector('[data-command-handoff]');
      if (!handoff) return;
      const state = handoff.dataset.commandHandoff;
      if (window.__commandHandoffs.at(-1)?.state !== state)
        window.__commandHandoffs.push({ state, path: location.pathname });
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-command-handoff'],
    });
    window.__commandObserver = observer;
  });
}

async function finishHandoff(page) {
  return page.evaluate(() => {
    window.__commandObserver?.disconnect();
    return window.__commandHandoffs;
  });
}

async function chooseSection(
  page,
  { via = 'keyboard', query, label, path, anchor, category = anchor, smooth, keyboard = false },
) {
  const before = await historyIndex(page);
  const beforePath = await page.evaluate(() => location.pathname);
  const nativeCount = await page.evaluate(() => window.__commandViewTransitions.length);
  const native = await page.evaluate(() => document.documentElement.dataset.motion === 'on');
  const input = await openPalette(page, via);
  await input.fill(query);
  const option = page.getByRole('option', { name: label, exact: true });
  await option.waitFor();
  await observeHandoff(page);
  if (keyboard) {
    // Use the real keyboard highlight rather than assuming a fuzzy search
    // always starts with the requested result.
    await page.waitForFunction(() => !!document.querySelector('[cmdk-item][aria-selected="true"]'));
    for (let attempt = 0; attempt < 20 && (await option.getAttribute('aria-selected')) !== 'true'; attempt++) {
      const delta = await option.evaluate((target) => {
        const items = [...document.querySelectorAll('[cmdk-item]')].filter((item) => item.getClientRects().length);
        return items.indexOf(target) - items.findIndex((item) => item.getAttribute('aria-selected') === 'true');
      });
      const previous = await page.locator('[cmdk-item][aria-selected="true"]').getAttribute('id');
      await page.keyboard.press(delta < 0 ? 'ArrowUp' : 'ArrowDown');
      await page.waitForFunction(
        (previous) => document.querySelector('[cmdk-item][aria-selected="true"]')?.id !== previous,
        previous,
      );
    }
    assert.equal(await option.getAttribute('aria-selected'), 'true', 'Keyboard selects matching scoped entry');
    await page.keyboard.press('Enter');
  } else {
    await option.click();
  }
  await input.waitFor({ state: 'hidden' });
  await page.waitForURL(base + path + '#' + anchor);
  await page.waitForFunction(
    (anchor) => !document.documentElement.dataset.sectionJump && document.activeElement?.id === anchor,
    anchor,
  );
  await page.waitForFunction(
    (category) =>
      document.querySelector('.site-category-dock [data-category-id]')?.getAttribute('data-category-id') === category,
    category,
  );
  const expectHandoff = beforePath !== path && native;
  if (expectHandoff) await page.waitForFunction(() => !document.querySelector('[data-command-handoff]'));
  const handoffs = await finishHandoff(page);
  assert.equal(await historyIndex(page), before + 1, 'Exactly one command navigation history entry');
  assert.equal(
    await page.evaluate(() => window.__commandViewTransitions.length),
    nativeCount,
    'Hash commands do not trigger native viewport capture',
  );
  if (expectHandoff) {
    assert.deepEqual(
      handoffs.map((entry) => entry.state),
      ['waiting', 'revealing'],
      'Cross-page section uses one handoff lifecycle',
    );
    assert.equal(handoffs[0].path, beforePath);
    assert.equal(handoffs[1].path, path);
    // Handoff mutations are not painted frames. Test the actual final anchor
    // after cleanup below, not the scroll position sampled during the reveal.
  } else assert.deepEqual(handoffs, [], 'No handoff for same-page or Reduced');
  assert.equal(await page.locator('[cmdk-dialog]').count(), 0, 'Command dialog closes after navigation');
  assert.equal(await page.locator('[data-command-handoff]').count(), 0, 'Handoff is cleaned up');
  assert.equal(await page.locator('#main-content').evaluate((element) => getComputedStyle(element).opacity), '1');
  if (smooth === false && beforePath === path)
    assert.equal(await page.evaluate(() => document.documentElement.dataset.sectionJump), undefined);
  const landing = await page.evaluate((anchor) => {
    const target = document.getElementById(anchor);
    const margin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const remaining = document.documentElement.scrollHeight - innerHeight - window.scrollY;
    const rect = target.getBoundingClientRect();
    return { top: rect.top, margin, remaining, height: innerHeight };
  }, anchor);
  assert.ok(
    Math.abs(landing.top - landing.margin) < 45 ||
      (landing.remaining < 5 && landing.top < landing.height && landing.top >= 0),
    'Correct section landing: ' + JSON.stringify(landing),
  );
}

async function run(engine, browser, viewport) {
  const context = await browser.newContext({
    viewport,
    hasTouch: viewport.width < 500,
    reducedMotion: 'no-preference',
    colorScheme: 'light',
  });
  const page = await context.newPage();
  await page.route('**/*', (route) => (route.request().url().startsWith(base) ? route.continue() : route.abort()));
  await page.goto(base + '/');
  await page.waitForFunction(() => document.documentElement.dataset.themeReady === 'true');
  await page.evaluate(() => {
    window.__commandViewTransitions = [];
    const original = document.startViewTransition;
    if (typeof original !== 'function') return;
    document.startViewTransition = function (...args) {
      const entry = {
        dialogAtStart: !!document.querySelector('[cmdk-dialog]'),
        handoffAtStart: !!document.querySelector('[data-command-handoff]'),
      };
      window.__commandViewTransitions.push(entry);
      const transition = original.apply(this, args);
      transition.finished.then(
        () => {
          entry.finished = true;
        },
        () => {
          entry.finished = true;
        },
      );
      return transition;
    };
  });
  const input = await openPalette(page, 'meta');
  for (const label of labels)
    await page.getByRole('option', { name: label, exact: true }).waitFor({ state: 'attached' });
  assert.equal(await page.getByRole('option', { name: 'Thoughts / Articles', exact: true }).count(), 0);
  // A prefix match in a later group must beat weak fuzzy matches in Pages.
  // Upstream cmdk #422 fixes the reordering by registering group element refs.
  const initialPalette = await page.evaluate(() => document.documentElement.dataset.palette);
  await input.fill('sage');
  const sage = page.getByRole('option', { name: 'Sage + Gold', exact: true });
  await sage.waitFor();
  await page.waitForFunction(() => {
    const first = document.querySelector('[cmdk-group]:not([hidden]) [cmdk-item]');
    const selected = document.querySelector('[cmdk-item][aria-selected="true"]');
    return first === selected && first?.textContent?.trim() === 'Sage + Gold';
  });
  await page.keyboard.press('Enter');
  await input.waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.documentElement.dataset.palette === 'sage');
  const restoredInput = await openPalette(page, 'meta');
  if (initialPalette !== 'sage') {
    const paletteLabels = { teal: 'Teal + Pink', turquoise: 'Turquoise + Mint', blackwhite: 'Black + White' };
    const paletteLabel = paletteLabels[initialPalette];
    assert.ok(paletteLabel, 'Expected a known initial palette');
    await restoredInput.fill(paletteLabel);
    await page.getByRole('option', { name: paletteLabel, exact: true }).click();
    await restoredInput.waitFor({ state: 'hidden' });
    await page.waitForFunction((palette) => document.documentElement.dataset.palette === palette, initialPalette);
    await openPalette(page, 'meta');
  }
  await input.fill('Music');
  for (const label of ['Music', 'Home / Music', 'Home / Bio / Music', 'Music / Gear', 'Music / Contact']) {
    await page.getByRole('option', { name: label, exact: true }).waitFor({ state: 'attached' });
  }
  if (screenshots)
    await page.screenshot({
      path: screenshots + '/command-sections-' + engine + '-' + viewport.width + '.png',
      animations: 'disabled',
    });
  await input.fill('Contact');
  await page.getByRole('option', { name: 'Contact', exact: true }).waitFor();
  await page.getByRole('option', { name: 'Music / Contact', exact: true }).waitFor();
  await page.keyboard.press('Escape');
  await input.waitFor({ state: 'hidden' });
  assert.equal(await historyIndex(page), 0);

  await chooseSection(page, { query: 'gear', label: 'Music / Gear', path: '/music', anchor: 'gear', keyboard: true });
  await chooseSection(page, {
    query: 'recordings',
    label: 'Music / Recordings',
    path: '/music',
    anchor: 'recordings',
    smooth: true,
    keyboard: true,
  });
  // Opening from the drawer on a scrolled page must not restore its old
  // scroll after selecting a new section.
  await chooseSection(page, {
    via: 'drawer',
    query: 'equipment',
    label: 'Music / Gear',
    path: '/music',
    anchor: 'gear',
    smooth: true,
  });
  await chooseSection(page, {
    query: 'MainStage',
    label: 'Music / Technology',
    path: '/music',
    anchor: 'technology',
    keyboard: true,
  });
  await chooseSection(page, {
    query: 'Rutgers',
    label: 'Music / Background',
    path: '/music',
    anchor: 'background',
  });
  const beforeEscape = await scrollY(page);
  const idx = await historyIndex(page);
  const drawerInput = await openPalette(page, 'drawer');
  await drawerInput.fill('photos');
  await page.keyboard.press('Escape');
  await drawerInput.waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Open navigation menu');
  assert.ok(Math.abs((await scrollY(page)) - beforeEscape) < 2, 'Escape from drawer command restores prior scroll');
  assert.equal(await historyIndex(page), idx);

  await chooseSection(page, {
    query: 'software bio',
    label: 'Home / Bio / Software',
    path: '/',
    anchor: 'software',
    category: 'bio',
  });
  await chooseSection(page, {
    query: 'music bio',
    label: 'Home / Bio / Music',
    path: '/',
    anchor: 'bio-music',
    category: 'bio',
    smooth: true,
  });
  await chooseSection(page, { query: 'conferences', label: 'Thoughts / Talks', path: '/thoughts', anchor: 'talks' });

  // Top-level commands also use the same transition; section keyboard Enter was tested above.
  const pageInput = await openPalette(page);
  await pageInput.fill('Contact');
  const contact = page.getByRole('option', { name: 'Contact', exact: true });
  await contact.waitFor();
  const beforePage = await historyIndex(page);
  const beforeNative = await page.evaluate(() => window.__commandViewTransitions.length);
  await contact.click();
  await page.waitForURL(base + '/contact');
  await page.waitForFunction(() => window.__commandViewTransitions.at(-1)?.finished);
  await page.waitForFunction(() => document.activeElement?.id === 'main-content');
  const pageEntry = await page.evaluate(() => window.__commandViewTransitions.at(-1));
  assert.ok(
    !pageEntry.dialogAtStart && pageEntry.handoffAtStart,
    'Navigation releases the live command dialog before requesting a native transition',
  );
  assert.equal(await page.evaluate(() => location.pathname), '/contact');
  assert.equal(await scrollY(page), 0, 'Final navigation restores top scroll');
  assert.equal(await page.locator('[cmdk-dialog]').count(), 0, 'Top-level command dialog closes');
  assert.equal(await historyIndex(page), beforePage + 1);
  assert.equal(await page.evaluate(() => window.__commandViewTransitions.length), beforeNative + 1);
  assert.equal(await page.locator('#main-content').evaluate((element) => getComputedStyle(element).opacity), '1');
  assert.equal(await page.locator('[data-command-handoff]').count(), 0, 'Top-level handoff is cleaned up');

  await chooseSection(page, { query: 'conferences', label: 'Thoughts / Talks', path: '/thoughts', anchor: 'talks' });
  const motion = await openPalette(page);
  await motion.fill('Reduced motion');
  await page.getByRole('option', { name: 'Reduced motion', exact: true }).click();
  await page.waitForFunction(() => document.documentElement.dataset.motion === 'reduced');
  await motion.waitFor({ state: 'hidden' });
  await chooseSection(page, {
    query: 'gear',
    label: 'Music / Gear',
    path: '/music',
    anchor: 'gear',
    smooth: false,
  });
  await chooseSection(page, {
    query: 'miscellaneous bio',
    label: 'Home / Bio / Miscellaneous',
    path: '/',
    anchor: 'misc',
    category: 'bio',
  });
  await chooseSection(page, {
    query: 'good things preview',
    label: 'Home / Good Things',
    path: '/',
    anchor: 'good-things',
    smooth: false,
  });

  // Still expose existing command groups; top-level Contact remains distinct.
  const finalInput = await openPalette(page);
  await finalInput.fill('Contact');
  await page.getByRole('option', { name: 'Contact', exact: true }).click();
  await page.waitForURL(base + '/contact');
  await finalInput.waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.activeElement?.id === 'main-content');
  console.log(
    engine +
      ' command subsections passed at ' +
      viewport.width +
      'px: all entries, aliases, keyboard, drawer search/Escape, cross-page anchors, scoped bio, focus, history and Reduced.',
  );
  await context.close();
}

for (const [engine, launcher] of smokeEngines([
  ['WebKit', webkit],
  ['Chromium', chromium],
])) {
  const browser = await launcher.launch({ headless: true });
  try {
    const viewports = [
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
    ];
    for (const viewport of viewports) await run(engine, browser, viewport);
  } finally {
    await browser.close();
  }
}
