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

    if (width === 390) await screenshot(page, 'home-390-light');

    // The controls are intentionally secondary, but must remain usable in
    // every palette and mode, including narrow phones and the desktop layout.
    for (const appearance of [
      ['Turquoise + Mint palette', 'Light mode', 'turquoise', 'light'],
      ['Turquoise + Mint palette', 'Dark mode', 'turquoise', 'dark'],
      ['Black + White palette', 'Dark mode', 'blackwhite', 'dark'],
    ]) {
      const [paletteName, modeName, palette, mode] = appearance;
      await choose(page, footer, paletteName);
      await choose(page, footer, modeName);
      await page.waitForFunction(
        ([p, m]) => document.documentElement.dataset.palette === p && document.documentElement.dataset.colorMode === m,
        [palette, mode],
      );
      await assertNoOverflow(page, 'footer', width);
      const footerWidth = await footer.evaluate((el) => [el.clientWidth, el.scrollWidth]);
      assert.ok(footerWidth[1] <= footerWidth[0] + 1, 'Footer controls overflow at ' + width);
      if (width === 390 || width === 1280) {
        await footer.scrollIntoViewIfNeeded();
        await screenshot(page, `footer-${width}-${palette}-${mode}`);
      }
      const menuButton = page.getByRole('button', { name: 'Open navigation menu' });
      await menuButton.click();
      const drawer = page.getByRole('dialog');
      await drawer.getByRole('link', { name: 'Hot Swapping Our Rails Front End in Secret' }).waitFor();
      await drawer.getByRole('link', { name: 'Storybook', exact: true }).waitFor();
      await drawer.getByRole('link', { name: 'Bluesky', exact: true }).waitFor();
      const drawerWidth = await drawer.evaluate((el) => [el.clientWidth, el.scrollWidth]);
      assert.ok(drawerWidth[1] <= drawerWidth[0] + 1, 'Drawer controls overflow at ' + width);
      assert.equal(
        await drawer.getByRole('button', { name: modeName, exact: true }).getAttribute('aria-pressed'),
        'true',
      );
      assert.equal(
        await drawer.getByRole('button', { name: paletteName, exact: true }).getAttribute('aria-pressed'),
        'true',
      );
      if (width === 390) {
        await screenshot(page, `menu-${width}-${palette}-${mode}`);
      }
      await drawer.getByRole('button', { name: 'Close navigation menu' }).click();
      await drawer.waitFor({ state: 'hidden' });

      // Each bio uses a compact, distinct original SVG ornament, not
      // a large secondary photo. Exercise wrapping and actual render at all widths.
      for (const [bio, graphic] of [
        ['Software', 'Dot-matrix computer terminal'],
        ['Music', 'Dot-matrix piano keyboard with musical notes'],
        ['Misc', 'Dot-matrix compass rose'],
      ]) {
        await page.getByRole('tab', { name: bio, exact: true }).click();
        const panel = page.getByRole('tabpanel', { name: bio });
        const graphicElement = panel.getByRole('img', { name: graphic, exact: true });
        await graphicElement.waitFor();
        const graphicWidth = await graphicElement.evaluate((el) => el.getBoundingClientRect().width);
        assert.ok(graphicWidth >= 70 && graphicWidth <= 109, `Unexpected bio graphic size: ${graphicWidth}px`);
        await assertNoOverflow(page, `bio ${bio}`, width);
        if (width === 390 && (palette === 'blackwhite' || mode === 'light')) {
          await panel.scrollIntoViewIfNeeded();
          await screenshot(page, `bio-${bio.toLowerCase()}-${width}-${palette}-${mode}`);
        }
      }
      await page.getByRole('tab', { name: 'Software', exact: true }).click();
      await page.getByRole('tabpanel', { name: 'Software' }).waitFor();
    }

    if (width === 390) {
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
      await screenshot(page, 'menu-390-sage-dark');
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
      await page
        .getByRole('tabpanel', { name: 'Music' })
        .getByRole('img', { name: 'Dot-matrix piano keyboard with musical notes' })
        .waitFor();
      await page.getByRole('tab', { name: 'Misc', exact: true }).click();
      await page
        .getByRole('tabpanel', { name: 'Misc' })
        .getByRole('img', { name: 'Dot-matrix compass rose' })
        .waitFor();
      assert.ok(page.url().includes('bio=misc'));
    }
    console.log(`Appearance and bio graphics passed at ${width}px in turquoise light/dark and black-white dark.`);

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
