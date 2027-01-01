import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, webkit } from 'playwright';
import { fullSmoke as full, smokeEngines } from './smoke-engines.mjs';

const base = process.argv[2];
assert.ok(base, 'Worker URL is required');
const output = process.env.RESPONSIVE_SCREENSHOT_DIR;
if (output) await mkdir(output, { recursive: true });

const widths = [320, 375, 390, 768, 1280, 1440];

async function noOverflow(page, label) {
  const bounds = await page.evaluate(() => [
    document.documentElement.clientWidth,
    document.documentElement.scrollWidth,
  ]);
  assert.ok(bounds[1] <= bounds[0] + 1, `${label} overflow: ${bounds.join(' / ')}`);
}

async function screenshot(page, name, fullPage = false) {
  if (!output) return;
  await page.screenshot({ path: `${output}/${name}.png`, animations: 'disabled', fullPage });
}

async function allImages(page) {
  const images = page.locator('.mosaic img');
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate((element) => element.decode());
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForFunction(() => window.scrollY === 0);
}

async function checkAppearance(page, engine) {
  const footer = page.locator('footer');
  await footer.getByRole('button', { name: 'Appearance settings' }).click();
  const colorMode = footer.getByRole('group', { name: 'Color mode' });
  await colorMode.waitFor();
  await footer.getByRole('button', { name: 'Reduced motion', exact: true }).click();
  await page.waitForFunction(() => document.documentElement.dataset.motion === 'reduced');
  for (const [label, palette] of [
    ['Teal + Pink palette', 'teal'],
    ['Turquoise + Mint palette', 'turquoise'],
    ['Sage + Gold palette', 'sage'],
    ['Black + White palette', 'blackwhite'],
  ]) {
    await footer.getByRole('button', { name: label, exact: true }).click();
    await page.waitForFunction((name) => document.documentElement.dataset.palette === name, palette);
    for (const [modeLabel, mode] of [
      ['Light mode', 'light'],
      ['Dark mode', 'dark'],
    ]) {
      await colorMode.getByRole('button', { name: modeLabel, exact: true }).click();
      await page.waitForFunction((value) => document.documentElement.dataset.colorMode === value, mode);
      await noOverflow(page, `${engine} ${palette} ${mode}`);
      const tile = page.getByRole('button', { name: 'NOMOS Ahoi Neomatik Siren Blue', exact: true });
      await tile.click();
      const dialog = page.getByRole('dialog', { name: 'NOMOS Ahoi Neomatik Siren Blue' });
      await dialog.waitFor();
      const size = await dialog.boundingBox();
      assert.ok(size.width <= 390 && size.height <= 844, 'Details fit phone viewport');
      await dialog.getByRole('button', { name: 'Close details' }).click();
      await dialog.waitFor({ state: 'hidden' });
    }
  }
  await colorMode.getByRole('button', { name: 'Match system color mode' }).click();
  await page.waitForFunction(() => document.documentElement.dataset.colorMode === 'light');
  await footer.getByRole('button', { name: 'Appearance settings' }).click();
}

for (const [engine, launcher] of smokeEngines([
  ['chromium', chromium],
  ['webkit', webkit],
])) {
  const browser = await launcher.launch({ headless: true });
  try {
    for (const width of widths) {
      const context = await browser.newContext({
        viewport: { width, height: width < 500 ? 844 : 900 },
        reducedMotion: 'reduce',
        colorScheme: 'light',
      });
      const page = await context.newPage();
      await page.route('**/*', (route) => (route.request().url().startsWith(base) ? route.continue() : route.abort()));
      await page.goto(base + '/good-things');
      await page.waitForFunction(() => document.documentElement.dataset.themeReady === 'true');
      await page.evaluate(() => document.fonts.ready);
      const mosaic = page.getByRole('list', { name: 'Good Things mosaic' });
      await mosaic.waitFor();
      const count = await mosaic.getByRole('button').count();
      assert.ok(count > 0);
      assert.equal(await page.locator('.things-status').innerText(), `${count} things`);
      const categoryCounts = Object.fromEntries(
        await mosaic.locator('.mosaic-item').evaluateAll((tiles) =>
          Array.from(
            tiles.reduce(
              (counts, tile) => counts.set(tile.dataset.tag, (counts.get(tile.dataset.tag) ?? 0) + 1),
              new Map(),
            ),
          ),
        ),
      );
      for (const tag of ['everyday', 'tech', 'books']) assert.ok(categoryCounts[tag] > 0);
      await noOverflow(page, `${engine} mosaic ${width}`);
      const hitAreas = await mosaic.getByRole('button').evaluateAll((buttons) =>
        buttons.map((button) => {
          const bounds = button.getBoundingClientRect();
          return [bounds.width, bounds.height];
        }),
      );
      assert.ok(
        hitAreas.every(([w, h]) => w >= 24 && h >= 24),
        'All compact pictures meet the 24px minimum pointer target',
      );
      assert.ok(
        await mosaic
          .locator('img')
          .evaluateAll((images) => images.every((image) => getComputedStyle(image).objectFit === 'cover')),
        'Poster thumbnails crop tightly',
      );
      assert.ok(
        new Set(hitAreas.map(([w, h]) => `${Math.round(w)}×${Math.round(h)}`)).size >= 3,
        'The mosaic varies tile dimensions',
      );
      const hero = await mosaic.boundingBox();
      assert.ok(hero.height <= 480, 'All things fit in one compact hero');
      if (width < 500) {
        assert.ok(hero.y < 510, 'Mobile poster begins above the fold');
      }
      const tray = await page.locator('.things-filters').evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        const chips = [...element.querySelectorAll('button')].map((chip) => chip.getBoundingClientRect());
        return {
          width: element.clientWidth,
          scrollWidth: element.scrollWidth,
          rows: new Set(chips.map((chip) => Math.round(chip.top))).size,
          contained: chips.every((chip) => chip.left >= bounds.left - 1 && chip.right <= bounds.right + 1),
        };
      });
      assert.ok(
        tray.scrollWidth <= tray.width + 1 && tray.contained,
        'All filter categories remain in view without scrolling',
      );
      if (width < 500) assert.ok(tray.rows > 1, 'Category chips wrap on phones');
      if (width === 390 || width === 1440) {
        await allImages(page);
        const compactAssets = await mosaic.locator('img').evaluateAll((images) =>
          images.map((image) => ({
            src: image.getAttribute('src'),
            edge: Math.max(image.naturalWidth, image.naturalHeight),
          })),
        );
        const rasters = compactAssets.filter(({ src }) => !src.includes('.svg') && !src.startsWith('data:image/svg'));
        assert.equal(compactAssets.length, count, 'Every mosaic tile has an image');
        assert.ok(rasters.length > 0, 'Raster thumbnail checks exercise actual artwork');
        assert.ok(
          rasters.every(({ edge }) => edge > 0 && edge <= 360),
          'Compact poster never decodes full-sized raster art',
        );
        await screenshot(page, `good-things-${engine}-${width}-mosaic`, true);
      }

      const representative = width === 390 || width === 1280;
      if (!full && !representative) {
        await context.close();
        console.log(`Good Things compact layout passed ${engine} at ${width}px`);
        continue;
      }

      assert.equal(await mosaic.getAttribute('tabindex'), '0');
      const precedingSearch = page.getByRole('searchbox', { name: 'Search good things' });
      await precedingSearch.click();
      await page.keyboard.press('Tab');
      await page.waitForFunction(
        () =>
          document.activeElement.closest('.things-view-toggle') &&
          document.activeElement.textContent.includes('Mosaic'),
      );
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(
        () =>
          document.activeElement.closest('.things-view-toggle') && document.activeElement.textContent.includes('List'),
      );
      await page.keyboard.press('Space');
      await page.getByRole('list', { name: 'Good Things list' }).waitFor();
      await page.keyboard.press('ArrowLeft');
      await page.waitForFunction(() => document.activeElement.textContent.includes('Mosaic'));
      await page.keyboard.press('Enter');
      await mosaic.waitFor();
      await page.keyboard.press('Tab');
      await page.waitForFunction(() => document.activeElement.matches('.mosaic-tile'));
      await page.keyboard.press('Shift+Tab');
      await page.waitForFunction(
        () =>
          document.activeElement.closest('.things-view-toggle') &&
          document.activeElement.textContent.includes('Mosaic'),
      );
      await page.keyboard.press('Tab');
      await page.waitForFunction(() => document.activeElement.matches('.mosaic-tile'));
      const tiles = mosaic.getByRole('button');
      assert.equal(
        await tiles.evaluateAll((buttons) => buttons.filter((button) => button.dataset.mosaicActive === 'true').length),
        1,
      );
      const centerIndex = await tiles.evaluateAll((buttons) => {
        const outer = buttons[0].closest('.mosaic').getBoundingClientRect();
        const centerX = (outer.left + outer.right) / 2;
        const centerY = (outer.top + outer.bottom) / 2;
        return buttons
          .map((button, index) => ({ index, rect: button.getBoundingClientRect() }))
          .filter(
            ({ rect }) =>
              rect.left > outer.left + 12 &&
              rect.right < outer.right - 12 &&
              rect.top > outer.top + 12 &&
              rect.bottom < outer.bottom - 12,
          )
          .sort(
            (a, b) =>
              Math.hypot((a.rect.left + a.rect.right) / 2 - centerX, (a.rect.top + a.rect.bottom) / 2 - centerY) -
              Math.hypot((b.rect.left + b.rect.right) / 2 - centerX, (b.rect.top + b.rect.bottom) / 2 - centerY),
          )[0]?.index;
      });
      assert.ok(centerIndex !== undefined, 'A central tile has neighbors');
      const centerTile = tiles.nth(centerIndex);
      for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
        await centerTile.focus();
        const before = await centerTile.boundingBox();
        await page.keyboard.press(key);
        const focused = await page.evaluate(() => {
          const tile = document.activeElement;
          const rect = tile.getBoundingClientRect();
          return {
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height,
            name: tile.getAttribute('aria-label'),
            active: tile.dataset.mosaicActive,
          };
        });
        assert.notEqual(focused.name, await centerTile.getAttribute('aria-label'), `${key} moves focus`);
        if (key === 'ArrowLeft') assert.ok(focused.x + focused.width <= before.x + 1);
        if (key === 'ArrowRight') assert.ok(focused.x >= before.x + before.width - 1);
        if (key === 'ArrowUp') assert.ok(focused.y + focused.height <= before.y + 1);
        if (key === 'ArrowDown') assert.ok(focused.y >= before.y + before.height - 1);
        assert.equal(focused.active, 'true');
      }
      assert.equal(
        await tiles.evaluateAll((buttons) => buttons.filter((button) => button.dataset.mosaicActive === 'true').length),
        1,
      );
      await page.keyboard.press('Tab');
      assert.equal(
        await page.evaluate(() => !!document.activeElement.closest('.mosaic')),
        false,
        'Tab exits the mosaic',
      );
      await page.keyboard.press('Shift+Tab');
      await page.waitForFunction(() => document.activeElement.matches('.mosaic-tile'));
      const tile = mosaic.getByRole('button', { name: 'Shigeru Kawai SK-3 Grand Piano', exact: true });
      await tile.focus();
      await tile.press('Enter');
      const dialog = page.getByRole('dialog', { name: 'Shigeru Kawai SK-3 Grand Piano' });
      await dialog.waitFor();
      assert.equal(await dialog.getByRole('img').count(), 1);
      assert.notEqual(
        await dialog.getByRole('img').getAttribute('src'),
        await tile.locator('img').getAttribute('src'),
        'Detail image retains full original',
      );
      await dialog.getByRole('img').evaluate((image) => image.decode());
      assert.equal(await dialog.getByRole('img').evaluate((image) => getComputedStyle(image).objectFit), 'contain');
      await dialog.getByText('Sounds (and looks) absolutely beautiful.').waitFor();
      await dialog.getByRole('link', { name: 'Learn more about Shigeru Kawai SK-3 Grand Piano' }).waitFor();
      await noOverflow(page, `${engine} details ${width}`);
      const bounds = await dialog.boundingBox();
      assert.ok(bounds.width <= width && bounds.height <= (width < 500 ? 844 : 900), 'Dialog fits viewport');
      assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Close details');
      if (width === 390 || width === 1440) await screenshot(page, `good-things-${engine}-${width}-detail`);
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      await page.waitForFunction(
        () => document.activeElement?.getAttribute('aria-label') === 'Shigeru Kawai SK-3 Grand Piano',
      );

      await tile.click();
      await dialog.waitFor();
      await page.mouse.click(2, 2);
      await dialog.waitFor({ state: 'hidden' });
      await page.waitForFunction(
        () => document.activeElement?.getAttribute('aria-label') === 'Shigeru Kawai SK-3 Grand Piano',
      );

      const everyday = page.getByRole('button', { name: 'Everyday', exact: true });
      await everyday.click();
      await page.waitForURL(/tags=everyday/);
      await page.waitForFunction(
        (n) =>
          document.querySelectorAll('.mosaic-item[data-tag="everyday"]').length === n &&
          document.querySelectorAll('.mosaic-item').length === n,
        categoryCounts.everyday,
      );
      await page.getByRole('button', { name: 'Food & Drink', exact: true }).click();
      await page.waitForFunction(() => document.querySelectorAll('.mosaic-item[data-tag="food-drink"]').length > 0);
      await page.getByRole('button', { name: 'All', exact: true }).click();
      await page.waitForFunction((n) => document.querySelectorAll('.mosaic-item').length === n, count);
      await page.getByRole('button', { name: 'List', exact: true }).click();
      await page.waitForURL(/view=list/);
      const list = page.getByRole('list', { name: 'Good Things list' });
      await list.waitFor();
      assert.equal(await list.getByRole('listitem').count(), count);
      await noOverflow(page, `${engine} list ${width}`);
      if (width === 390 || width === 1440) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await screenshot(page, `good-things-${engine}-${width}-list`);
      }
      await list.getByRole('button', { name: 'NOMOS Ahoi Neomatik Siren Blue', exact: true }).click();
      const listDialog = page.getByRole('dialog', { name: 'NOMOS Ahoi Neomatik Siren Blue' });
      await listDialog.waitFor();
      await listDialog.getByRole('button', { name: 'Close details' }).click();
      await listDialog.waitFor({ state: 'hidden' });
      const search = page.getByRole('searchbox', { name: 'Search good things' });
      await search.fill('snoopy');
      await page.waitForURL(/q=snoopy/);
      await list.getByRole('button', { name: 'Timex x Snoopy Space Traveler', exact: true }).waitFor();
      await list.getByRole('button', { name: 'Timex Marlin Automatic Snoopy Edition', exact: true }).waitFor();
      const snoopyCount = await list.getByRole('listitem').count();
      assert.ok(snoopyCount >= 2);
      await page.getByRole('button', { name: 'Mosaic', exact: true }).click();
      await mosaic.waitFor();
      assert.equal(await mosaic.getByRole('button').count(), snoopyCount);
      assert.match(page.url(), /q=snoopy/);
      await search.fill('not-a-real-thing-123');
      await page.getByText('No matching things.').waitFor();
      await page.getByRole('button', { name: 'Show all', exact: true }).click();
      await mosaic.waitFor();
      assert.equal(await mosaic.getByRole('button').count(), count);
      await search.fill('bj');
      assert.equal(await search.inputValue(), 'bj');
      await search.fill('bjork');
      assert.equal(await search.inputValue(), 'bjork');
      await mosaic.getByRole('button', { name: 'Björk', exact: true }).waitFor();
      await search.fill('bela fleck');
      await mosaic.getByRole('button', { name: 'Béla Fleck & the Flecktones', exact: true }).waitFor();
      await search.fill('Botanist');
      await page.waitForURL(/q=Botanist/);
      await mosaic.getByRole('button', { name: 'Negroni', exact: true }).waitFor();
      await mosaic.getByRole('button', { name: 'Negroni', exact: true }).click();
      const recipeDialog = page.getByRole('dialog', { name: 'Negroni' });
      await recipeDialog.getByText('1½ oz The Botanist gin').waitFor();
      const recipeLink = recipeDialog.getByRole('link', { name: 'Anders Erickson — Negroni' });
      assert.equal(await recipeLink.getAttribute('href'), 'https://youtu.be/lgy6vEX_hQg?t=92&is=4rx8PTNCY3JKyjeg');
      await noOverflow(page, `${engine} recipe ${width}`);
      if (width === 390 || width === 1440) await screenshot(page, `good-things-${engine}-${width}-recipe`);
      await recipeDialog.getByRole('button', { name: 'Close details' }).click();
      await recipeDialog.waitFor({ state: 'hidden' });
      await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Negroni');
      await search.fill('');
      assert.equal(await search.inputValue(), '');
      await page.waitForFunction((n) => document.querySelectorAll('.mosaic-item').length === n, count);
      await page.getByRole('button', { name: 'Tech', exact: true }).click();
      await page.waitForURL(/tags=tech/);
      await page.waitForFunction(
        (n) =>
          document.querySelectorAll('.mosaic-item[data-tag="tech"]').length === n &&
          document.querySelectorAll('.mosaic-item').length === n,
        categoryCounts.tech,
      );
      await page.getByRole('button', { name: 'All', exact: true }).click();
      await page.waitForFunction((n) => document.querySelectorAll('.mosaic-item').length === n, count);
      await page.getByRole('button', { name: 'Books', exact: true }).click();
      await page.waitForURL(/tags=books/);
      await page.waitForFunction(
        (n) =>
          document.querySelectorAll('.mosaic-item[data-tag="books"]').length === n &&
          document.querySelectorAll('.mosaic-item').length === n,
        categoryCounts.books,
      );
      await page.getByRole('button', { name: 'All', exact: true }).click();
      await page.waitForFunction((n) => document.querySelectorAll('.mosaic-item').length === n, count);
      if (width === 390) await checkAppearance(page, engine);
      await context.close();
      console.log(`Good Things mosaic/list/details passed ${engine} at ${width}px`);
    }
    const animatedContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: 'no-preference',
      colorScheme: 'light',
    });
    const animatedPage = await animatedContext.newPage();
    await animatedPage.route('**/*', (route) =>
      route.request().url().startsWith(base) ? route.continue() : route.abort(),
    );
    await animatedPage.goto(base + '/good-things');
    await animatedPage.waitForFunction(() => document.documentElement.dataset.themeReady === 'true');
    const animatedTile = animatedPage.getByRole('button', { name: 'Björk', exact: true });
    await animatedTile.click();
    const animatedDialog = animatedPage.getByRole('dialog', { name: 'Björk' });
    await animatedDialog.waitFor();
    await animatedDialog.getByRole('button', { name: 'Close details' }).click();
    await animatedDialog.waitFor({ state: 'hidden' });
    await animatedPage.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Björk');
    await animatedPage.goto(base + '/good-things?tags=music&view=list&q=bjork');
    await animatedPage.getByRole('button', { name: 'Björk', exact: true }).waitFor();
    assert.equal(await animatedPage.getByRole('searchbox').inputValue(), 'bjork');
    await animatedPage.goto(base + '/good-things?tags=books&view=list&q=1984');
    await animatedPage.getByRole('button', { name: '1984', exact: true }).waitFor();
    await animatedPage.goBack();
    await animatedPage.getByRole('button', { name: 'Björk', exact: true }).waitFor();
    await animatedPage.goForward();
    await animatedPage.getByRole('button', { name: '1984', exact: true }).waitFor();
    await animatedContext.close();
  } finally {
    await browser.close();
  }
}
