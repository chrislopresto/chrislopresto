import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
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
  'Music / Photos',
  'Music / Contact',
  'Thoughts / Talks',
  'Thoughts / Articles',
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

async function probe(page) {
  await page.evaluate(() => {
    const frames = [];
    window.__commandFrames = frames;
    window.__commandHandoffs = [];
    const observer = new MutationObserver(() => {
      const handoff = document.querySelector('[data-command-handoff]');
      if (!handoff) return;
      const state = handoff.dataset.commandHandoff;
      if (window.__commandHandoffs.at(-1)?.state !== state)
        window.__commandHandoffs.push({ state, path: location.pathname, y: scrollY });
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-command-handoff'],
    });
    window.__commandObserver = observer;
    const read = () => {
      if (window.__commandFrames !== frames) return;
      frames.push({
        y: window.scrollY,
        path: location.pathname,
        hash: location.hash,
        dialog: !!document.querySelector('[cmdk-dialog]'),
        sectionJump: !!document.documentElement.dataset.sectionJump,
        opacity: Number(getComputedStyle(document.querySelector('#main-content')).opacity),
        reveal: getComputedStyle(document.documentElement, '::view-transition-new(root)').opacity,
        oldOpacity: getComputedStyle(document.documentElement, '::view-transition-old(root)').opacity,
        animating: document.getAnimations().some((a) => a.animationName === 'site-route-reveal'),
        handoff: document.querySelector('[data-command-handoff]')?.dataset.commandHandoff ?? null,
        handoffOpacity: Number(
          getComputedStyle(document.querySelector('[data-command-handoff]') ?? document.documentElement).opacity,
        ),
      });
      if (frames.length < 240) requestAnimationFrame(read);
    };
    read();
  });
}

async function endProbe(page) {
  return page.evaluate(() => {
    const out = window.__commandFrames;
    window.__commandFrames = null;
    window.__commandObserver?.disconnect();
    return out;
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
  await probe(page);
  if (keyboard) {
    // Use the real keyboard highlight rather than assuming a fuzzy search
    // always starts with the requested result.
    await page.waitForFunction(() => !!document.querySelector('[cmdk-item][aria-selected="true"]'));
    for (let attempt = 0; attempt < 20 && (await option.getAttribute('aria-selected')) !== 'true'; attempt++) {
      const delta = await option.evaluate((target) => {
        const items = [...document.querySelectorAll('[cmdk-item]')].filter((item) => item.getClientRects().length);
        return items.indexOf(target) - items.findIndex((item) => item.getAttribute('aria-selected') === 'true');
      });
      await page.keyboard.press(delta < 0 ? 'ArrowUp' : 'ArrowDown');
      await page.waitForTimeout(30);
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
  const samples = await endProbe(page);
  assert.equal(await historyIndex(page), before + 1, 'Exactly one command navigation history entry');
  assert.equal(
    await page.evaluate(() => window.__commandViewTransitions.length),
    nativeCount,
    'Hash commands do not trigger native viewport capture',
  );
  if (expectHandoff) {
    const held = samples.filter((s) => s.handoff === 'waiting');
    const revealing = samples.filter((s) => s.handoff === 'revealing');
    const handoffs = await page.evaluate(() => window.__commandHandoffs);
    assert.deepEqual(
      handoffs.map((s) => s.state),
      ['waiting', 'revealing'],
      'Visual handoff lifecycle: ' + JSON.stringify({ handoffs, samples }),
    );
    assert.equal(handoffs[0].path, beforePath);
    assert.equal(handoffs[1].path, path);
    assert.ok(Math.abs(handoffs[1].y - (await scrollY(page))) < 2, 'Final anchor position before reveal');
    assert.ok(
      samples.filter((s) => s.path === beforePath && !s.dialog).every((s) => s.handoff === 'waiting'),
      'Old page is never uncovered before commit',
    );
    assert.ok(
      revealing.every((s) => s.path === path && Math.abs(s.y - samples.at(-1).y) < 2),
      'Reveal starts only after final anchor scroll',
    );
    if (held.length && revealing.some((s) => s.handoffOpacity > 0.01 && s.handoffOpacity < 0.99))
      await page.evaluate(() => {
        window.__handoffIntermediate = true;
      });
  } else assert.ok(!samples.some((s) => s.handoff), 'No handoff for same-page or Reduced');

  assert.ok(
    samples.every((s) => s.opacity >= 0.99),
    'No live page opacity flash',
  );
  assert.ok(
    samples.filter((s) => s.sectionJump).every((s) => !s.dialog),
    'Scroll flight starts only after dialog closes',
  );
  assert.ok(
    samples.filter((s) => s.path !== beforePath).every((s) => !s.dialog),
    'Route commits only after dialog closes',
  );
  const routeSequence = samples.map((s) => s.path).filter((v, i, a) => i === 0 || v !== a[i - 1]);
  assert.deepEqual(
    routeSequence,
    beforePath === path ? [path] : [beforePath, path],
    'Single route or same-page navigation',
  );
  if (smooth) {
    const moving = samples.filter((s) => s.sectionJump);
    assert.ok(new Set(moving.map((s) => s.y)).size >= 3, 'Same-page section navigation visibly uses eased scroll');
  } else if (smooth === false && beforePath === path) {
    assert.ok(!samples.some((s) => s.sectionJump), 'Reduced section jump is immediate');
  }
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
    window.__commandIntermediate = false;
    window.__handoffIntermediate = false;
    const original = document.startViewTransition;
    if (typeof original !== 'function') return;
    document.startViewTransition = function (...args) {
      const entry = {
        dialogAtStart: !!document.querySelector('[cmdk-dialog]'),
        handoffAtStart: !!document.querySelector('[data-command-handoff]'),
      };
      window.__commandViewTransitions.push(entry);
      const transition = original.apply(this, args);
      transition.ready.then(
        () =>
          Object.assign(entry, {
            ready: true,
            dialogAtReady: !!document.querySelector('[cmdk-dialog]'),
            handoffAtReady: !!document.querySelector('[data-command-handoff]'),
            to: location.pathname,
            hash: location.hash,
            y: scrollY,
          }),
        () => {},
      );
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
  await chooseSection(page, { query: 'writing', label: 'Thoughts / Articles', path: '/thoughts', anchor: 'articles' });
  await chooseSection(page, { query: 'conferences', label: 'Thoughts / Talks', path: '/thoughts', anchor: 'talks' });

  assert.ok(
    await page.evaluate(() => window.__handoffIntermediate),
    'Observed actual intermediate handoff opacity in a cross-page section selection',
  );
  // Top-level commands also use the same transition; section keyboard Enter was tested above.
  const pageInput = await openPalette(page);
  await pageInput.fill('Contact');
  const contact = page.getByRole('option', { name: 'Contact', exact: true });
  await contact.waitFor();
  await probe(page);
  const beforePage = await historyIndex(page);
  const beforeNative = await page.evaluate(() => window.__commandViewTransitions.length);
  await contact.click();
  await page.waitForURL(base + '/contact');
  await page.waitForFunction(() => window.__commandViewTransitions.at(-1)?.finished);
  await page.waitForFunction(() => document.activeElement?.id === 'main-content');
  const topFrames = await endProbe(page);
  const pageEntry = await page.evaluate(() => window.__commandViewTransitions.at(-1));
  assert.ok(
    !pageEntry.dialogAtStart &&
      pageEntry.handoffAtStart &&
      pageEntry.ready &&
      !pageEntry.dialogAtReady &&
      !pageEntry.handoffAtReady,
    'Old viewport captures held palette while new viewport contains committed destination',
  );
  assert.equal(pageEntry.to, '/contact');
  assert.equal(
    pageEntry.y,
    0,
    'Native capture after Router restores top scroll: ' + JSON.stringify({ pageEntry, topFrames }),
  );
  assert.equal(await historyIndex(page), beforePage + 1);
  assert.equal(await page.evaluate(() => window.__commandViewTransitions.length), beforeNative + 1);
  assert.ok(topFrames.every((sample) => sample.opacity >= 0.99));
  if (topFrames.some((sample) => sample.animating && Number(sample.reveal) > 0.01 && Number(sample.reveal) < 0.99))
    await page.evaluate(() => {
      window.__commandIntermediate = true;
    });
  assert.ok(
    await page.evaluate(() => window.__commandIntermediate),
    'Observed actual intermediate native reveal on top-level command',
  );

  await chooseSection(page, { query: 'conferences', label: 'Thoughts / Talks', path: '/thoughts', anchor: 'talks' });
  const motion = await openPalette(page);
  await motion.fill('Reduced motion');
  await page.getByRole('option', { name: 'Reduced motion', exact: true }).click();
  await page.waitForFunction(() => document.documentElement.dataset.motion === 'reduced');
  await motion.waitFor({ state: 'hidden' });
  await chooseSection(page, {
    query: 'articles',
    label: 'Thoughts / Articles',
    path: '/thoughts',
    anchor: 'articles',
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

for (const [engine, launcher] of [
  ['WebKit', webkit],
  ['Chromium', chromium],
]) {
  const browser = await launcher.launch({ headless: true });
  try {
    for (const viewport of [
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
    ])
      await run(engine, browser, viewport);
  } finally {
    await browser.close();
  }
}
