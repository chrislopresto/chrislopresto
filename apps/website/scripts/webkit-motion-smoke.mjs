import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';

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

async function probe(page, kind) {
  await page.evaluate((kind) => {
    const entries = [];
    window.__motionProbe = entries;
    let sampledNative = false;
    let sampledColors = false;
    const read = (deterministic = false) => {
      const main = document.querySelector('#main-content');
      const header = document.querySelector('.site-global-header');
      const popup = document.querySelector('.site-menu-popup');
      const root = document.documentElement;
      const style = getComputedStyle(header);
      const animations = document.getAnimations();
      const native = animations.find(
        (a) => a.animationName === 'site-route-reveal' || a.animationName === 'site-theme-reveal',
      );
      const theme = native?.animationName === 'site-theme-reveal';
      const oldPseudo = theme ? '::view-transition-old(site-theme-before)' : '::view-transition-old(root)';
      const newPseudo = theme ? '::view-transition-new(site-theme-after)' : '::view-transition-new(root)';
      const newTransform = getComputedStyle(root, newPseudo).transform;
      const windowTransform = theme
        ? getComputedStyle(root, '::view-transition-group(site-theme-after)').transform
        : 'none';
      const translateX = (transform) => (transform && transform !== 'none' ? new DOMMatrix(transform).m41 : 0);
      entries.push({
        path: location.pathname,
        page: header.querySelector('[data-page-id]').dataset.pageId,
        opacity: Number(getComputedStyle(main).opacity),
        scroll: window.scrollY,
        dockTop: header.getBoundingClientRect().top,
        wordmarkX: header.querySelector('.site-header-mark').getBoundingClientRect().x,
        bg: style.backgroundColor,
        ink: style.color,
        kind,
        deterministic,
        drawerInk: popup ? getComputedStyle(popup).color : null,
        disc: getComputedStyle(header.querySelector('.brand-wordmark-disc')).backgroundColor,
        drawerBg: popup ? getComputedStyle(popup).backgroundColor : null,
        animation: native?.animationName ?? null,
        nativeTime: native?.currentTime ?? null,
        oldOpacity: getComputedStyle(root, oldPseudo).opacity,
        newOpacity: getComputedStyle(root, newPseudo).opacity,
        newTransform,
        netX: translateX(newTransform) + translateX(windowTransform),
        windowX: translateX(windowTransform),
        viewportWidth: innerWidth,
        windowClip: theme ? getComputedStyle(root, '::view-transition-group(site-theme-after)').overflow : null,
      });
    };
    const seekMidpoint = (animations) => {
      // Sample the real running animations, never synthetic CSS or a
      // screenshot of a fabricated midpoint. Pause all related effects
      // together so foreground/background or paired transforms stay in sync.
      const saved = animations
        .filter((animation) => animation.effect)
        .map((animation) => ({
          animation,
          time: animation.currentTime,
          state: animation.playState,
          duration: Number(animation.effect.getComputedTiming().duration),
        }));
      if (
        !saved.length ||
        saved.some(({ time, duration }) => time === null || !Number.isFinite(duration) || duration <= 0)
      )
        return false;
      try {
        for (const { animation, duration } of saved) {
          animation.pause();
          animation.currentTime = duration / 2;
        }
        read(true);
        return true;
      } finally {
        for (const { animation, time, state } of saved) {
          animation.currentTime = time;
          if (state === 'running') animation.play();
        }
      }
    };
    const record = () => {
      if (window.__motionProbe !== entries) return;
      read();
      // Only the final retry after two unmodified runtime runs missed frames
      // enables deterministic sampling. Keep those samples marked and
      // separate from runtime timestamps/continuity and endpoint assertions.
      if (window.__seekMotionForTest) {
        const animations = document.getAnimations();
        if (!sampledNative) {
          const active = animations.filter(
            (a) =>
              a.playState === 'running' &&
              ['site-route-reveal', 'site-theme-reveal', 'site-theme-window'].includes(a.animationName),
          );
          if (active.some((a) => a.animationName === 'site-route-reveal' || a.animationName === 'site-theme-reveal'))
            sampledNative = seekMidpoint(active);
        }
        if (kind === 'theme' && !sampledColors) {
          const active = animations.filter(
            (a) => a.playState === 'running' && a.transitionProperty?.startsWith('--site-'),
          );
          if (active.some((a) => ['--site-background', '--site-wordmark-disc'].includes(a.transitionProperty)))
            sampledColors = seekMidpoint(active);
        }
      }
      if (entries.length < 240) requestAnimationFrame(record);
    };
    record();
  }, kind);
}

async function finish(page) {
  return page.evaluate(() => {
    const result = window.__motionProbe;
    window.__motionProbe = null;
    // Read computed colors during rAF; do pixel conversion afterward. Calling
    // getImageData repeatedly inside a frame can stall a software compositor,
    // especially at tablet DPR.
    if (result.some((sample) => sample.kind === 'theme')) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const luminance = (color) => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const rgba = ctx.getImageData(0, 0, 1, 1).data;
        const [r, g, b] = [...rgba].slice(0, 3).map((value) => {
          const n = value / 255;
          return n <= 0.04045 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const contrast = (bg, ink) => {
        const a = luminance(bg),
          b = luminance(ink);
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      };
      for (const sample of result) {
        sample.contrast = contrast(sample.bg, sample.ink);
        sample.drawerContrast = sample.drawerBg ? contrast(sample.drawerBg, sample.drawerInk) : 0;
      }
    }
    return result;
  });
}
// Software-composited headless WebKit can drop every mid-animation rAF
// callback under load. Defer only visual-sample misses until the complete
// viewport run has verified all behavior, then retry in a new context.
class MissingVisualSamples extends Error {}
function verifyVisual(errors, condition, message) {
  if (!condition) errors.push(message);
}

function assertCompositor(samples, name, requireIntermediate, visualErrors) {
  const frames = samples.filter((s) => s.animation === name && !s.deterministic);
  const midpoints = samples.filter((s) => s.animation === name && s.deterministic);
  verifyVisual(
    visualErrors,
    new Set(frames.map((s) => s.nativeTime)).size >= 2,
    'Native compositor did not expose multiple samples: ' + JSON.stringify(frames),
  );
  // Frame-rate is hardware/runner dependent. Require a sampled *actual
  // intermediate visual value*, not an arbitrary number of rAF callbacks.
  if (requireIntermediate) {
    const isIntermediate = (sample) =>
      name === 'site-route-reveal'
        ? Number(sample.newOpacity) > 0.01 && Number(sample.newOpacity) < 0.99
        : sample.windowX > 1 && sample.windowX < sample.viewportWidth - 1;
    const runtimeIntermediate = frames.some(isIntermediate);
    const inspectedIntermediate = midpoints.some(isIntermediate);
    if (!runtimeIntermediate && inspectedIntermediate)
      console.log(
        name +
          ': headless rAF missed interpolation; actual native effect midpoint inspected with WAAPI, not a runtime paint sample.',
      );
    verifyVisual(
      visualErrors,
      runtimeIntermediate || inspectedIntermediate,
      'Native compositor did not expose an intermediate value: ' + JSON.stringify(frames),
    );
  }
  for (let i = 1; i < frames.length; i++)
    assert.ok(frames[i].nativeTime >= frames[i - 1].nativeTime, 'One continuous animation');
  if (!requireIntermediate)
    console.log(
      name +
        ' high-density observed frame times: ' +
        [...new Set(frames.map((sample) => sample.nativeTime))].join(', '),
    );
  assert.ok(
    [...frames, ...midpoints].every((sample) => Number(sample.oldOpacity) >= 0.99),
    'Old viewport stays opaque during reveal',
  );
}
function assertNoLiveFade(samples) {
  assert.ok(
    samples.every((s) => s.opacity >= 0.99),
    'No live page fading/blank frames',
  );
  assert.ok(
    samples.every((s) => Math.abs(s.dockTop - samples[0].dockTop) < 2),
    'Header stays docked',
  );
  assert.ok(
    samples.every((s) => Math.abs(s.wordmarkX - samples[0].wordmarkX) < 2),
    'Wordmark anchored',
  );
}

async function direct(page, link, from, to, native = true, requireIntermediate = true, visualErrors = []) {
  await link.scrollIntoViewIfNeeded();
  const beforeIndex = await historyIndex(page);
  const count = (await events(page)).length;
  await probe(page, 'route');
  await link.click();
  await page.waitForFunction(
    (to) => document.querySelector('.site-global-header [data-page-id]')?.dataset.pageId === to,
    to,
  );
  if (native) await waitNative(page, count + 1);
  else await page.waitForTimeout(120);
  await page.waitForFunction(() => window.scrollY === 0);
  const samples = await finish(page);
  assertNoLiveFade(samples);
  assert.equal(await historyIndex(page), beforeIndex + 1, 'Exactly one navigation history entry');
  const sequence = samples.map((s) => s.page).filter((value, i, all) => i === 0 || value !== all[i - 1]);
  assert.deepEqual(sequence, [from, to], 'One route commit, no return to old page');
  if (native) {
    const entry = (await events(page)).at(-1);
    assert.ok(entry.ready, 'Native route snapshot was created');
    assert.equal(entry.to, to === 'home' ? '/' : '/' + to);
    assert.equal(entry.scroll, 0, 'Native snapshot taken after scroll restoration');
    assertCompositor(samples, 'site-route-reveal', requireIntermediate, visualErrors);
  } else assert.equal((await events(page)).length, count, 'Fallback navigates directly without native or WAAPI');
}

async function run(engine, browser, viewport, fallback = false, highDensity = false, inspectMidpoint = false) {
  // CI WebKit is software-composited. At 2048x1536 it may sample only the
  // first and final frame even of a valid native opacity transition.
  // Exercise the same iPad landscape point size at DPR1 for real-time
  // frame progression, and separately verify DPR2 lifecycle/continuity.
  const requireIntermediate = !highDensity;
  const visualErrors = [];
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
    await page.evaluate((inspect) => {
      window.__seekMotionForTest = inspect;
    }, inspectMidpoint);
    assert.equal(await page.locator('#main-content').evaluate((el) => getComputedStyle(el).opacity), '1');
    const bodyLink = page.getByRole('link', { name: 'All Good Things' });
    const wordmark = page.locator('.site-global-header .site-home-link');
    await direct(page, bodyLink, 'home', 'good-things', !fallback, requireIntermediate, visualErrors);
    if (!fallback) {
      const beforeIndex = await historyIndex(page);
      const beforeEvents = (await events(page)).length;
      await page.goBack();
      await page.waitForFunction(() => location.pathname === '/' && window.scrollY > 100);
      await page.waitForTimeout(400);
      assert.equal(await historyIndex(page), beforeIndex - 1, 'Back restores single previous entry');
      assert.ok((await events(page)).length <= beforeEvents + 1, 'Back never loops');
      await direct(page, bodyLink, 'home', 'good-things', true, requireIntermediate, visualErrors);
    }
    await direct(page, wordmark, 'good-things', 'home', !fallback, requireIntermediate, visualErrors);
    const bio = page.getByRole('navigation', { name: 'Home sections' }).getByRole('link', { name: 'Bio', exact: true });
    await bio.click();
    await page.waitForURL('**/#bio');
    await page.waitForFunction(() => !document.documentElement.dataset.sectionJump && window.scrollY > 100);
    const prior = await historyIndex(page);
    const beforeOverview = (await events(page)).length;
    await probe(page, 'route');
    await startScrollWrites(page);
    await wordmark.click();
    await page.waitForFunction(
      () => location.hash === '' && !document.documentElement.dataset.sectionJump && window.scrollY === 0,
    );
    const overview = await finish(page);
    await finishScrollWrites(page, 'smooth');
    verifyVisual(
      visualErrors,
      new Set(overview.map((s) => s.scroll)).size >= 3,
      'Home wordmark intermediate scroll sample missing',
    );
    assertNoLiveFade(overview);
    assert.ok(
      overview.every((s) => s.page === 'home'),
      'Same-page wordmark never commits a route',
    );
    assert.equal(await historyIndex(page), prior + 1);
    assert.equal((await events(page)).length, beforeOverview, 'Same-page wordmark never takes a native snapshot');
    for (let i = 1; i < overview.length; i++)
      assert.ok(overview[i].scroll <= overview[i - 1].scroll + 2, 'Overview scroll never reverses or restarts');

    await bio.click();
    await page.waitForFunction(() => !document.documentElement.dataset.sectionJump && window.scrollY > 100);
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    const drawer = page.locator('.site-menu-popup');
    await drawer.waitFor();
    await page.waitForFunction(
      () => Math.abs(document.querySelector('.site-menu-popup').getBoundingClientRect().right - innerWidth) < 2,
    );
    const original = await drawer.evaluate((el) => getComputedStyle(el).backgroundColor);
    const themeCount = (await events(page)).length;
    await probe(page, 'theme');
    await drawer.getByRole('button', { name: 'Dark mode' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.colorMode === 'dark');
    if (!fallback) await waitNative(page, themeCount + 1);
    else await page.waitForTimeout(250);
    const dark = await finish(page);
    assert.notEqual(dark.at(-1).drawerBg, original, 'Drawer follows color mode');
    assert.ok(new Set(dark.map((s) => s.bg)).size <= 2, 'Matching paper and ink swap atomically');
    if (!fallback) {
      const entry = (await events(page)).at(-1);
      assert.equal(entry.kind, 'theme');
      assert.ok(entry.ready);
      assert.equal(entry.mode, 'dark');
      assertCompositor(dark, 'site-theme-reveal', requireIntermediate, visualErrors);
      const themeFrames = dark.filter((sample) => sample.animation === 'site-theme-reveal');
      verifyVisual(
        visualErrors,
        new Set(themeFrames.map((sample) => sample.newTransform)).size >= 2,
        'Native theme reveal clip viewport samples missing',
      );
      assert.ok(
        themeFrames.every((sample) => Math.abs(sample.netX) < 3),
        'Inverse transforms keep the snapshot text fixed',
      );
      assert.ok(
        themeFrames.every((sample) => sample.windowClip === 'hidden'),
        'Moving snapshot viewport clips inverse-translated bitmap',
      );
    } else {
      assert.equal((await events(page)).length, themeCount);
      if (
        new Set(dark.filter((s) => !s.deterministic).map((s) => s.disc)).size < 3 &&
        new Set(dark.map((s) => s.disc)).size >= 3
      )
        console.log(
          'Headless rAF missed accent interpolation; actual registered-color transition midpoint inspected with WAAPI.',
        );
      verifyVisual(
        visualErrors,
        new Set(dark.filter((s) => !s.deterministic).map((s) => s.disc)).size >= 2 &&
          new Set(dark.map((s) => s.disc)).size >= 3,
        'Unsupported engine accent motion intermediate sample missing',
      );
    }
    assert.ok(
      dark.every((s) => s.contrast >= 4.5 && s.drawerContrast >= 4.5),
      'Readable ink throughout mode switch',
    );
    assertNoLiveFade(dark);
    assert.ok(
      dark.every((sample) => Math.abs(sample.scroll - dark[0].scroll) < 2),
      'Theme reveal does not move current scroll',
    );

    await probe(page, 'theme');
    await drawer.getByRole('button', { name: 'Sage + Gold palette' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.palette === 'sage');
    await page.waitForTimeout(300);
    const palettePaints = await finish(page);
    {
      const observedColors = new Set(palettePaints.filter((s) => !s.deterministic).map((s) => s.bg));
      const allColors = new Set(palettePaints.map((s) => s.bg));
      if (observedColors.size < 3 && allColors.size >= 3)
        console.log(
          'Headless rAF missed palette interpolation; actual registered-color transition midpoint inspected with WAAPI.',
        );
      verifyVisual(
        visualErrors,
        observedColors.size >= 2 && allColors.size >= (requireIntermediate ? 3 : 2),
        'Palette intermediate color sample missing: ' + [...new Set(palettePaints.map((s) => s.bg))].join(', '),
      );
      assert.ok(
        palettePaints.every((s) => s.contrast >= 4.5 && s.drawerContrast >= 4.5),
        'Readable ink throughout palette blend',
      );
    }
    await drawer.getByRole('button', { name: 'Reduced motion' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'reduced');
    const reducedCount = (await events(page)).length;
    await probe(page, 'theme');
    await drawer.getByRole('button', { name: 'Light mode' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.colorMode === 'light');
    await page.waitForTimeout(120);
    assert.ok(new Set((await finish(page)).map((s) => s.bg)).size <= 2, 'Reduced mode is atomic');
    assert.equal((await events(page)).length, reducedCount, 'Reduced mode suppresses native snapshots');
    await drawer.getByRole('button', { name: 'Close navigation menu' }).click();
    await drawer.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => window.scrollY > 100);
    const reducedOverviewCount = (await events(page)).length;
    const reducedOverviewIndex = await historyIndex(page);
    await startScrollWrites(page);
    await wordmark.click();
    await page.waitForFunction(
      () => location.hash === '' && window.scrollY === 0 && !document.documentElement.dataset.sectionJump,
    );
    await finishScrollWrites(page, 'instant');
    assert.equal((await events(page)).length, reducedOverviewCount);
    assert.equal(await historyIndex(page), reducedOverviewIndex + 1);
    await direct(page, bodyLink, 'home', 'good-things', false);
    if (visualErrors.length) throw new MissingVisualSamples(visualErrors.join('\n'));
    console.log(
      engine +
        ' motion passed at ' +
        viewport.width +
        'px' +
        (fallback ? ' (unsupported fallback)' : highDensity ? ' (DPR2 lifecycle, software compositor)' : '') +
        ': exact links, one history commit, back, overview, native theme reveal, palette and Reduced.',
    );
  } finally {
    await context.close();
  }
}

async function runWithVisualRetry(engine, browser, viewport, fallback = false, highDensity = false) {
  const attempts = 3;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      await run(engine, browser, viewport, fallback, highDensity, attempt === attempts);
      return;
    } catch (error) {
      if (!(error instanceof MissingVisualSamples) || attempt === attempts) throw error;
      console.log(
        engine +
          ' ' +
          viewport.width +
          'px: all correctness assertions passed, but headless compositor missed visual samples; retrying fresh context (' +
          (attempt + 1) +
          '/' +
          attempts +
          '): ' +
          error.message.slice(0, 500),
      );
    }
  }
}

const engines = [
  ['WebKit', webkit],
  ['Chromium', chromium],
];
const engineFilter = process.env.MOTION_ENGINE ?? 'all';
assert.ok(
  engineFilter === 'all' || engines.some(([engine]) => engine.toLowerCase() === engineFilter),
  `Unknown motion engine: ${engineFilter}`,
);
for (const [engine, launcher] of engines.filter(
  ([name]) => engineFilter === 'all' || name.toLowerCase() === engineFilter,
)) {
  const browser = await launcher.launch({ headless: true });
  try {
    for (const viewport of [
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1440, height: 900 },
    ]) {
      await runWithVisualRetry(engine, browser, viewport);
    }
    await runWithVisualRetry(engine, browser, { width: 1024, height: 768 }, false, true);
    await runWithVisualRetry(engine, browser, { width: 768, height: 1024 }, true);
  } finally {
    await browser.close();
  }
}
