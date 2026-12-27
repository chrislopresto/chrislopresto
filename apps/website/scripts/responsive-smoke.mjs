import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.argv[2];
assert.ok(base, 'Worker URL is required');
const output = process.env.RESPONSIVE_SCREENSHOT_DIR;
if (output) await mkdir(output, { recursive: true });

const browser = await chromium.launch({ headless: true });

async function screenshot(page, name) {
  if (output) await page.screenshot({ path: `${output}/${name}.png`, animations: 'disabled' });
}

async function assertNoOverflow(page, route, width) {
  const dimensions = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  assert.ok(
    dimensions.scroll <= dimensions.width + 1,
    `${route} at ${width}px overflows: ${JSON.stringify(dimensions)}`,
  );
}

async function checkLoaded(page) {
  await page.locator('main').waitFor();
  await page.evaluate(() => document.fonts.ready);
}

async function choose(page, scope, name) {
  await scope.getByRole('button', { name, exact: true }).click();
}

try {
  for (const width of [320, 375, 390, 430, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 } });
    const page = await context.newPage();

    await page.goto(base + '/');
    await checkLoaded(page);
    await page.getByRole('heading', { name: 'Chris LoPresto', exact: true }).waitFor();
    const headerHeight = await page.locator('.site-global-header').evaluate((el) => el.getBoundingClientRect().height);
    assert.ok(headerHeight < 110, `Header uses ${headerHeight}px at ${width}px`);
    await assertNoOverflow(page, '/', width);
    const footer = page.locator('footer');
    await footer.getByText('Thanks for swinging by.', { exact: true }).waitFor();
    await footer.getByRole('img', { name: 'Chris LoPresto', exact: true }).waitFor();

    if (width === 390) {
      await screenshot(page, 'home-390-light');
      const menuButton = page.getByRole('button', { name: 'Open navigation menu' });
      await menuButton.click();
      const drawer = page.getByRole('dialog');
      await drawer.getByRole('link', { name: 'Hot Swapping Our Rails Front End in Secret' }).waitFor();
      await drawer.getByRole('link', { name: 'Storybook', exact: true }).waitFor();
      await drawer.getByRole('link', { name: 'Bluesky', exact: true }).waitFor();
      await choose(page, drawer, 'Dark mode');
      await choose(page, drawer, 'Sage + Gold palette');
      await page.waitForFunction(
        () =>
          document.documentElement.dataset.colorMode === 'dark' && document.documentElement.dataset.palette === 'sage',
      );
      await screenshot(page, 'menu-390-dark');
      await drawer.getByRole('button', { name: 'Close navigation menu' }).click();
      await drawer.waitFor({ state: 'hidden' });
      await choose(page, footer, 'Turquoise + Mint palette');
      await choose(page, footer, 'Light mode');
      await page.waitForFunction(
        () =>
          document.documentElement.dataset.palette === 'turquoise' &&
          document.documentElement.dataset.colorMode === 'light',
      );

      await page.keyboard.press('Control+k');
      const search = page.getByPlaceholder('Type a command or search...');
      await search.fill('Teal + Pink');
      await page.getByRole('option', { name: 'Teal + Pink', exact: true }).click();
      await page.waitForFunction(() => document.documentElement.dataset.palette === 'teal');
      await page.reload();
      await page.waitForFunction(() => document.documentElement.dataset.palette === 'teal');
      await choose(page, footer, 'Turquoise + Mint palette');

      await page.getByRole('tab', { name: 'Music', exact: true }).click();
      const musicImage = page.getByRole('tabpanel', { name: 'Music' }).getByRole('img');
      await musicImage.scrollIntoViewIfNeeded();
      await page.waitForFunction(() =>
        [...document.images].some(
          (i) => i.alt.includes('hand-painted upright piano') && i.complete && i.naturalWidth > 0,
        ),
      );
      await screenshot(page, 'bio-music-390');
      await page.getByRole('tab', { name: 'Misc', exact: true }).click();
      await page.getByRole('tabpanel', { name: 'Misc' }).getByRole('img').waitFor();
      assert.ok(page.url().includes('bio=misc'));
    }

    await page.goto(base + '/good-things');
    await checkLoaded(page);
    await page.getByRole('heading', { name: 'Good Things', exact: true }).waitFor();
    await assertNoOverflow(page, '/good-things', width);
    const galleryTop = await page.locator('.things-gallery').evaluate((el) => el.getBoundingClientRect().top);
    if (width < 500) assert.ok(galleryTop < 510, `Gallery begins ${galleryTop}px down at ${width}px`);
    assert.equal((await page.locator('.things-gallery-item').count()) > 5, true);
    if (width === 390 || width === 1280) await screenshot(page, `good-things-${width}`);
    if (width === 390) {
      await page.getByRole('button', { name: 'watches', exact: true }).click();
      await page.waitForURL(/tags=watches/);
      await page.waitForFunction(() => document.querySelectorAll('.things-gallery-item').length === 5);
      await assertNoOverflow(page, '/good-things?tags=watches', width);
    }

    await page.goto(base + '/thoughts');
    await checkLoaded(page);
    await page.getByRole('heading', { name: 'Thoughts', exact: true }).waitFor();
    await assertNoOverflow(page, '/thoughts', width);
    if (width === 390) await screenshot(page, 'thoughts-390');
    await page.goto(base + '/thoughts/hot-swapping-our-rails-front-end-in-secret');
    await page.getByRole('heading', { name: 'Hot Swapping Our Rails Front End in Secret', exact: true }).waitFor();
    await assertNoOverflow(page, '/thoughts/...', width);
    console.log(
      `Responsive Worker routes passed at ${width}px (header ${Math.round(headerHeight)}px; gallery y=${Math.round(galleryTop)}px).`,
    );
    await context.close();
  }
} finally {
  await browser.close();
}
