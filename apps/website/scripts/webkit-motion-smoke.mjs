import assert from 'node:assert/strict';
import { webkit } from 'playwright';

const base = process.argv[2];
assert.ok(base, 'Worker URL is required');
const browser = await webkit.launch({ headless: true });

async function probe(page, kind) {
  await page.evaluate((kind) => {
    const entries = [];
    window.__motionProbe = entries;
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
    const record = () => {
      if (window.__motionProbe !== entries) return;
      const main = document.querySelector('#main-content');
      const header = document.querySelector('.site-global-header');
      const popup = document.querySelector('.site-menu-popup');
      const root = document.documentElement;
      const bounds = header.getBoundingClientRect();
      const style = getComputedStyle(header);
      entries.push({
        path: location.pathname,
        page: header.querySelector('[data-page-id]').dataset.pageId,
        opacity: Number(getComputedStyle(main).opacity),
        scroll: window.scrollY,
        dockTop: bounds.top,
        wordmarkX: header.querySelector('.site-header-mark').getBoundingClientRect().x,
        bg: style.backgroundColor,
        ink: style.color,
        contrast: kind === 'theme' ? contrast(style.backgroundColor, style.color) : 0,
        drawerContrast:
          kind === 'theme' && popup
            ? contrast(getComputedStyle(popup).backgroundColor, getComputedStyle(popup).color)
            : 0,
        disc: getComputedStyle(header.querySelector('.brand-wordmark-disc')).backgroundColor,
        token: getComputedStyle(root).getPropertyValue('--site-background').trim(),
        drawerBg: popup ? getComputedStyle(popup).backgroundColor : null,
        drawerWidth: popup
          ? Math.max(
              0,
              Math.min(innerWidth, popup.getBoundingClientRect().right) -
                Math.max(0, popup.getBoundingClientRect().left),
            )
          : 0,
      });
      if (entries.length < (kind === 'theme' ? 140 : 240)) requestAnimationFrame(record);
    };
    record();
  }, kind);
}

async function finish(page) {
  return page.evaluate(() => {
    const result = window.__motionProbe;
    window.__motionProbe = null;
    return result;
  });
}

async function direct(page, link, from, to) {
  await link.scrollIntoViewIfNeeded();
  await probe(page, 'route');
  await link.click();
  await page.waitForFunction(
    (to) => document.querySelector('.site-global-header [data-page-id]')?.dataset.pageId === to,
    to,
  );
  await page.waitForFunction(() => getComputedStyle(document.querySelector('#main-content')).opacity === '1');
  const samples = await finish(page);
  const before = samples.filter((s) => s.page === from);
  const after = samples.filter((s) => s.page === to);
  assert.ok(
    before.some((s) => s.opacity < 0.85),
    'WebKit can see outgoing page fading: ' + JSON.stringify(before),
  );
  assert.ok(
    after.some((s) => s.opacity < 0.85),
    'WebKit can see entering page fading: ' + JSON.stringify(after),
  );
  assert.ok(
    samples.every((s) => s.opacity >= 0.54),
    'No blank content',
  );
  assert.ok(after.at(-1).opacity >= 0.99, 'Page settles opaque');
  for (let i = 1; i < after.length; i++)
    assert.ok(after[i].opacity + 0.02 >= after[i - 1].opacity, 'No repeated fade/flash');
  assert.ok(
    samples.every((s) => Math.abs(s.dockTop - samples[0].dockTop) < 2),
    'Header stays docked',
  );
  assert.ok(
    samples.every((s) => Math.abs(s.wordmarkX - samples[0].wordmarkX) < 2),
    'Wordmark anchored',
  );
}

try {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: viewport.width < 1000 ? 2 : 1,
      hasTouch: viewport.width < 1000,
      colorScheme: 'light',
      reducedMotion: 'no-preference',
    });
    const page = await context.newPage();
    // These tests never play or load third-party media. Route behavior and
    // appearance are verified against the real locally built Worker.
    await page.route('**/*', (route) => (route.request().url().startsWith(base) ? route.continue() : route.abort()));
    await page.goto(base + '/');
    await page.waitForFunction(() => document.documentElement.dataset.themeReady === 'true');
    assert.equal(await page.locator('#main-content').evaluate((el) => getComputedStyle(el).opacity), '1');
    await direct(page, page.getByRole('link', { name: 'All Good Things' }), 'home', 'good-things');
    await direct(page, page.locator('.site-global-header .site-home-link'), 'good-things', 'home');
    const bio = page.getByRole('navigation', { name: 'Home sections' }).getByRole('link', { name: 'Bio', exact: true });
    await bio.click();
    await page.waitForURL('**/#bio');
    await page.waitForFunction(() => !document.documentElement.dataset.sectionJump && window.scrollY > 100);
    await probe(page, 'route');
    await page.locator('.site-global-header .site-home-link').click();
    await page.waitForFunction(
      () => location.hash === '' && !document.documentElement.dataset.sectionJump && window.scrollY === 0,
    );
    const overview = await finish(page);
    assert.ok(new Set(overview.map((s) => s.scroll)).size >= 3, 'Home wordmark smoothly scrolls to overview');
    assert.ok(
      overview.every((s) => s.opacity >= 0.99),
      'Home wordmark has no route fade',
    );

    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    const drawer = page.locator('.site-menu-popup');
    await drawer.waitFor();
    await page.waitForFunction(
      () => Math.abs(document.querySelector('.site-menu-popup').getBoundingClientRect().right - innerWidth) < 2,
    );
    const original = await drawer.evaluate((el) => getComputedStyle(el).backgroundColor);
    await probe(page, 'theme');
    await drawer.getByRole('button', { name: 'Dark mode' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.colorMode === 'dark');
    await page.waitForTimeout(300);
    const dark = await finish(page);
    assert.notEqual(dark.at(-1).drawerBg, original, 'Drawer follows color mode');
    assert.ok(new Set(dark.map((s) => s.bg)).size <= 2, 'Mode swaps matching paper and ink atomically');
    assert.ok(new Set(dark.map((s) => s.disc)).size >= 3, 'WebKit samples animated registration colors');
    assert.ok(
      dark.every((s) => s.contrast >= 4.5 && s.drawerContrast >= 4.5),
      'Readable ink throughout mode switch',
    );
    assert.ok(
      dark.every((s) => s.opacity === 1),
      'Theme is not a route fade',
    );
    assert.ok(
      dark.every((s) => Math.abs(s.wordmarkX - dark[0].wordmarkX) < 2),
      'Theme does not move header',
    );
    await probe(page, 'theme');
    await drawer.getByRole('button', { name: 'Sage + Gold palette' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.palette === 'sage');
    await page.waitForTimeout(300);
    const palettePaints = await finish(page);
    assert.ok(new Set(palettePaints.map((s) => s.bg)).size >= 3, 'Palette animates too');
    assert.ok(
      palettePaints.every((s) => s.contrast >= 4.5 && s.drawerContrast >= 4.5),
      'Readable ink throughout palette blend',
    );
    await drawer.getByRole('button', { name: 'Reduced motion' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'reduced');
    await probe(page, 'theme');
    await drawer.getByRole('button', { name: 'Light mode' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.colorMode === 'light');
    await page.waitForTimeout(100);
    assert.ok(
      new Set((await finish(page)).map((s) => s.bg)).size <= 2,
      'Reduced mode changes colors without transitional frames',
    );
    await drawer.getByRole('button', { name: 'Motion on' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'on');
    await drawer.getByRole('button', { name: 'Close navigation menu' }).click();
    await drawer.waitFor({ state: 'hidden' });
    console.log(
      'WebKit motion passed at ' +
        viewport.width +
        'px: exact body/wordmark links, same-page overview, animated themes and Reduced.',
    );
    await context.close();
  }
} finally {
  await browser.close();
}
