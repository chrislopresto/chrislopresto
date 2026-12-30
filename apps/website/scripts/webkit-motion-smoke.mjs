import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
import { fullSmoke as full, smokeEngines } from './smoke-engines.mjs';

const base = process.argv[2];
assert.ok(base, 'Worker URL is required');

async function installProbe(page) {
  await page.evaluate(() => {
    window.__nativeTransitions = [];
    const original = document.startViewTransition;
    if (typeof original !== 'function') return;
    document.startViewTransition = function (...args) {
      const entry = {
        kind: document.documentElement.dataset.themeViewTransition ? 'theme' : 'route',
        from: location.pathname,
        ready: false,
        finished: false,
      };
      window.__nativeTransitions.push(entry);
      const transition = original.apply(this, args);
      transition.ready.then(
        () => {
          entry.ready = true;
          entry.to = location.pathname;
          entry.scroll = window.scrollY;
          entry.mode = document.documentElement.dataset.colorMode;
        },
        () => {
          entry.skipped = true;
        },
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
}

const events = (page) => page.evaluate(() => window.__nativeTransitions);
const historyIndex = (page) => page.evaluate(() => history.state.idx);
async function startScrollWrites(page) {
  await page.evaluate(() => {
    if (!window.__originalScrollTo) {
      window.__originalScrollTo = window.scrollTo;
      window.scrollTo = function (...args) {
        if (window.__scrollWrites) window.__scrollWrites.push(args);
        return window.__originalScrollTo.apply(this, args);
      };
    }
    window.__scrollWrites = [];
  });
}
async function finishScrollWrites(page, behavior) {
  const writes = await page.evaluate(() => {
    const values = window.__scrollWrites;
    window.__scrollWrites = null;
    return values;
  });
  assert.equal(writes.length, 1, 'Wordmark makes exactly one native scroll write: ' + JSON.stringify(writes));
  assert.deepEqual(writes[0][0], { top: 0, behavior });
}
async function waitNative(page, count) {
  await page.waitForFunction(
    (count) => window.__nativeTransitions.length === count && window.__nativeTransitions.at(-1).finished,
    count,
  );
}

// Verify user-visible destinations and browser transition lifecycle, not frame cadence.

async function settledState(page) {
  return page.evaluate(() => {
    const header = document.querySelector('.site-global-header');
    const drawer = document.querySelector('.site-menu-popup');
    const main = document.querySelector('#main-content');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const luminance = (color) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const channels = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((value) => {
        const n = value / 255;
        return n <= 0.04045 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    };
    const contrast = (element) => {
      const style = getComputedStyle(element);
      const values = [style.backgroundColor, style.color].map(luminance).sort((a, b) => a - b);
      return (values[1] + 0.05) / (values[0] + 0.05);
    };
    return {
      page: header.querySelector('[data-page-id]').dataset.pageId,
      top: header.getBoundingClientRect().top,
      wordmarkX: header.querySelector('.site-header-mark').getBoundingClientRect().x,
      opacity: Number(getComputedStyle(main).opacity),
      scroll: window.scrollY,
      background: getComputedStyle(header).backgroundColor,
      drawerBackground: drawer ? getComputedStyle(drawer).backgroundColor : null,
      contrast: contrast(header),
      drawerContrast: drawer ? contrast(drawer) : null,
    };
  });
}

function assertStableShell(before, after) {
  assert.ok(Math.abs(before.top - after.top) < 2, 'Header stays docked');
  assert.ok(Math.abs(before.wordmarkX - after.wordmarkX) < 2, 'Wordmark stays anchored');
  assert.ok(after.opacity >= 0.99, 'Destination is visible');
  assert.ok(after.contrast >= 4.5, 'Header contrast remains readable');
  if (after.drawerContrast !== null) assert.ok(after.drawerContrast >= 4.5, 'Drawer contrast remains readable');
}

async function direct(page, link, to, native = true) {
  await link.scrollIntoViewIfNeeded();
  const before = await settledState(page);
  const beforeIndex = await historyIndex(page);
  const count = (await events(page)).length;
  await link.click();
  await page.waitForFunction(
    (to) => document.querySelector('.site-global-header [data-page-id]')?.dataset.pageId === to,
    to,
  );
  if (native) await waitNative(page, count + 1);
  await page.waitForFunction(() => window.scrollY === 0);
  const after = await settledState(page);
  assertStableShell(before, after);
  assert.equal(after.page, to);
  assert.equal(await historyIndex(page), beforeIndex + 1, 'Exactly one navigation history entry');
  if (native) {
    const entry = (await events(page)).at(-1);
    assert.ok(entry.ready, 'Native route snapshot was created');
    assert.equal(entry.to, to === 'home' ? '/' : '/' + to);
    assert.equal(entry.scroll, 0, 'Native snapshot taken after scroll restoration');
  } else assert.equal((await events(page)).length, count, 'Fallback or Reduced uses no native snapshot');
}

async function run(engine, browser, viewport, fallback = false, highDensity = false) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: highDensity || viewport.width < 1000 ? 2 : 1,
    hasTouch: viewport.width <= 1024,
    colorScheme: 'light',
    reducedMotion: 'no-preference',
  });
  try {
    const page = await context.newPage();
    await page.route('**/*', (route) => (route.request().url().startsWith(base) ? route.continue() : route.abort()));
    if (fallback)
      await page.addInitScript(() =>
        Object.defineProperty(document, 'startViewTransition', { configurable: true, value: undefined }),
      );
    await page.goto(base + '/');
    await page.waitForFunction(() => document.documentElement.dataset.themeReady === 'true');
    await installProbe(page);
    assert.equal(await page.locator('#main-content').evaluate((el) => getComputedStyle(el).opacity), '1');
    const bodyLink = page.getByRole('link', { name: 'All Good Things' });
    const wordmark = page.locator('.site-global-header .site-home-link');
    await direct(page, bodyLink, 'good-things', !fallback);
    if (!fallback) {
      const beforeIndex = await historyIndex(page);
      const beforeEvents = (await events(page)).length;
      await page.goBack();
      await page.waitForFunction(() => location.pathname === '/' && window.scrollY > 100);
      assert.equal(await historyIndex(page), beforeIndex - 1, 'Back restores single previous entry');
      assert.ok((await events(page)).length <= beforeEvents + 1, 'Back never loops');
      await page.waitForFunction(() => window.__nativeTransitions.every((event) => event.finished));
      await direct(page, bodyLink, 'good-things');
    }
    await direct(page, wordmark, 'home', !fallback);
    const bio = page.getByRole('navigation', { name: 'Home sections' }).getByRole('link', { name: 'Bio', exact: true });
    await bio.click();
    await page.waitForURL('**/#bio');
    await page.waitForFunction(() => !document.documentElement.dataset.sectionJump && window.scrollY > 100);
    const prior = await historyIndex(page);
    const beforeOverview = (await events(page)).length;
    const before = await settledState(page);
    await startScrollWrites(page);
    await wordmark.click();
    await page.waitForFunction(
      () => location.hash === '' && !document.documentElement.dataset.sectionJump && window.scrollY === 0,
    );
    await finishScrollWrites(page, 'smooth');
    const overview = await settledState(page);
    assertStableShell(before, overview);
    assert.equal(overview.page, 'home', 'Same-page wordmark never commits a route');
    assert.equal(await historyIndex(page), prior + 1);
    assert.equal((await events(page)).length, beforeOverview, 'Same-page wordmark never takes a native snapshot');

    await bio.click();
    await page.waitForFunction(() => !document.documentElement.dataset.sectionJump && window.scrollY > 100);
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    const drawer = page.locator('.site-menu-popup');
    await drawer.waitFor();
    await page.waitForFunction(
      () => Math.abs(document.querySelector('.site-menu-popup').getBoundingClientRect().right - innerWidth) < 2,
    );
    await drawer.getByRole('button', { name: 'Appearance settings' }).click();
    const light = await settledState(page);
    const themeCount = (await events(page)).length;
    await drawer.getByRole('button', { name: 'Dark mode' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.colorMode === 'dark');
    if (!fallback) await waitNative(page, themeCount + 1);
    else
      await page.waitForFunction(() =>
        document
          .getAnimations()
          .every((a) => a.effect?.getComputedTiming().iterations === Infinity || a.playState !== 'running'),
      );
    const dark = await settledState(page);
    assert.notEqual(dark.drawerBackground, light.drawerBackground, 'Drawer follows color mode');
    assertStableShell(light, dark);
    assert.ok(Math.abs(dark.scroll - light.scroll) < 2, 'Theme choice preserves scroll');
    if (!fallback) {
      const entry = (await events(page)).at(-1);
      assert.equal(entry.kind, 'theme');
      assert.ok(entry.ready);
      assert.equal(entry.mode, 'dark');
    } else assert.equal((await events(page)).length, themeCount);

    await drawer.getByRole('button', { name: 'Sage + Gold palette' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.palette === 'sage');
    await page.waitForFunction(() =>
      document
        .getAnimations()
        .every((a) => a.effect?.getComputedTiming().iterations === Infinity || a.playState !== 'running'),
    );
    const palette = await settledState(page);
    assert.notEqual(palette.background, dark.background, 'Palette choice updates actual colors');
    assertStableShell(dark, palette);
    await drawer.getByRole('button', { name: 'Reduced motion' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'reduced');
    const reducedCount = (await events(page)).length;
    await drawer.getByRole('button', { name: 'Light mode' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.colorMode === 'light');
    assertStableShell(palette, await settledState(page));
    assert.equal((await events(page)).length, reducedCount, 'Reduced mode suppresses native snapshots');
    await drawer.getByRole('button', { name: 'Close navigation menu' }).click();
    await drawer.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => window.scrollY > 100);
    const reducedOverviewIndex = await historyIndex(page);
    await startScrollWrites(page);
    await wordmark.click();
    await page.waitForFunction(
      () => location.hash === '' && window.scrollY === 0 && !document.documentElement.dataset.sectionJump,
    );
    await finishScrollWrites(page, 'instant');
    assert.equal((await events(page)).length, reducedCount);
    assert.equal(await historyIndex(page), reducedOverviewIndex + 1);
    await direct(page, bodyLink, 'good-things', false);
    console.log(
      engine +
        ' navigation/theme behavior passed at ' +
        viewport.width +
        'px' +
        (fallback ? ' (unsupported fallback)' : highDensity ? ' (DPR2)' : '') +
        '.',
    );
  } finally {
    await context.close();
  }
}

const engines = smokeEngines([
  ['WebKit', webkit],
  ['Chromium', chromium],
]);
const engineFilter = process.env.MOTION_ENGINE ?? 'all';
assert.ok(engineFilter === 'all' || engines.some(([engine]) => engine.toLowerCase() === engineFilter));
for (const [engine, launcher] of engines.filter(
  ([name]) => engineFilter === 'all' || name.toLowerCase() === engineFilter,
)) {
  const browser = await launcher.launch({ headless: true });
  try {
    const viewports = full
      ? [
          { width: 390, height: 844 },
          { width: 768, height: 1024 },
          { width: 1024, height: 768 },
          { width: 1440, height: 900 },
        ]
      : [
          { width: 390, height: 844 },
          { width: 1440, height: 900 },
        ];
    for (const viewport of viewports) await run(engine, browser, viewport);
    if (full) await run(engine, browser, { width: 1024, height: 768 }, false, true);
    await run(engine, browser, { width: 768, height: 1024 }, true);
  } finally {
    await browser.close();
  }
}
