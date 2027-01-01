import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, webkit } from 'playwright';
import { fullSmoke as full, smokeEngines } from './smoke-engines.mjs';

const base = process.argv[2];
assert.ok(base, 'Worker URL is required');
const output = process.env.RESPONSIVE_SCREENSHOT_DIR;
if (output) await mkdir(output, { recursive: true });
const galleries = [
  ['music', 'Music highlights', 10, 'Explore Music'],
  ['good-things', 'Good Things highlights', 9, 'All Good Things'],
  ['thoughts', 'Thoughts highlights', 4, 'All Thoughts'],
];

for (const [engineName, engine, widths] of smokeEngines([
  ['chromium', chromium, [320, 390, 1280]],
  ['webkit', webkit, [390]],
])) {
  const browser = await engine.launch({ headless: true });
  try {
    for (const width of widths) {
      const reduced = width === 320 || engineName === 'webkit' || (!full && width === 390);
      const context = await browser.newContext({
        viewport: { width, height: width < 500 ? 844 : 900 },
        reducedMotion: reduced ? 'reduce' : 'no-preference',
      });
      try {
        const page = await context.newPage();
        await page.route('**/*', (route) =>
          route.request().url().startsWith(base) ? route.continue() : route.abort(),
        );
        await page.goto(base + '/');
        const hero = page.locator('.home-primary-print img');
        assert.equal(await hero.getAttribute('fetchpriority'), 'high');
        assert.ok(
          await page.locator('.home-mosaic img').evaluateAll((images) => images.every((img) => img.loading === 'lazy')),
        );
        await page.locator('.home-mosaic').first().waitFor();
        await page.evaluate(() => document.fonts.ready);
        const representative = width === 390 || width === 1280;
        for (const [id, name, count, linkName] of galleries) {
          const section = page.locator(`.home-primary-section#${id}`);
          const mosaic = section.getByRole('list', { name, exact: true });
          const tiles = mosaic.getByRole('button');
          const cta = section.getByRole('link', { name: linkName, exact: true });
          assert.equal(await cta.getAttribute('href'), id === 'music' ? '/music' : `/${id}`);
          assert.ok(
            await cta.evaluate(
              (el) => el.classList.contains('home-action-link') && el.getBoundingClientRect().height >= 44,
            ),
          );
          const copy = section.locator('.home-section-more > p');
          assert.ok(await copy.innerText());
          const copyBounds = await copy.boundingBox();
          const ctaBounds = await cta.boundingBox();
          assert.ok(ctaBounds.y >= copyBounds.y + copyBounds.height, 'CTA sits below the copy');
          assert.ok(Math.abs(ctaBounds.x - copyBounds.x) < 1, 'CTA is left-aligned with the copy');
          await mosaic.scrollIntoViewIfNeeded();
          assert.equal(await tiles.count(), count);
          assert.equal(await mosaic.getAttribute('tabindex'), '0');
          assert.equal(await mosaic.locator('button[tabindex="0"]').count(), 0);
          await page.waitForFunction((name) => {
            const el = document.querySelector(`[aria-label="${name}"]`);
            return el && [...el.querySelectorAll('img')].every((img) => img.complete && img.naturalWidth > 0);
          }, name);
          const bounds = await mosaic.boundingBox();
          const rects = await tiles.evaluateAll((els) =>
            els.map((el) => {
              const r = el.getBoundingClientRect();
              return { width: r.width, height: r.height };
            }),
          );
          assert.ok(
            rects.every((r) => r.width >= 44 && r.height >= 44),
            'Homepage thumbnails retain generous tap targets',
          );
          assert.ok(bounds.width <= width, 'Mosaic stays within viewport');
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
          if (!full && !representative) continue;
          // The same proxy and spatial controls are used by full-sized Good Things.
          await mosaic.focus();
          await page.waitForFunction(
            (name) => document.activeElement?.closest(`[aria-label="${name}"]`) !== null,
            name,
          );
          await page.keyboard.press('End');
          assert.equal(await tiles.last().evaluate((el) => document.activeElement === el), true);
          await page.keyboard.press('Home');
          assert.equal(await tiles.first().evaluate((el) => document.activeElement === el), true);
          await page.keyboard.press('ArrowRight');
          assert.equal(await tiles.first().evaluate((el) => document.activeElement === el), false);
          await page.keyboard.press('Home');
          const label = await tiles.first().getAttribute('aria-label');
          await page.keyboard.press('Enter');
          const detail = page.getByRole('dialog', { name: label, exact: true });
          const detailElement = page.locator('dialog.thing-detail');
          await detail.waitFor();
          await detail.getByRole('img').waitFor();
          await detail.getByRole('button', { name: 'Close details' }).waitFor();
          await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Close details');
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
          if (reduced) {
            assert.equal(await detail.evaluate((el) => getComputedStyle(el).animationName), 'none');
          }
          if (output) {
            await page.screenshot({
              path: `${output}/home-${id}-detail-${engineName}-${width}.png`,
              animations: 'disabled',
            });
          }
          // Every close path must restore focus. Native Escape, button, and backdrop
          // are tested once per gallery, then Tab leaves the group.
          await page.keyboard.press('Escape');
          await detail.waitFor({ state: 'hidden' });
          // Native close restores focus before its queued close event clears React selection.
          // Wait for the actual dialog to unmount before immediately reopening it.
          await detailElement.waitFor({ state: 'detached' });
          await page.waitForFunction((name) => {
            const tile = document.querySelector(`[aria-label="${name}"] [data-mosaic-active="true"]`);
            return tile === document.activeElement;
          }, name);
          await page.keyboard.press('Enter');
          await detail.waitFor();
          await detail.getByRole('button', { name: 'Close details' }).click();
          await detail.waitFor({ state: 'hidden' });
          // Native close restores focus before its queued close event clears React selection.
          // Wait for the actual dialog to unmount before immediately reopening it.
          await detailElement.waitFor({ state: 'detached' });
          await page.waitForFunction((name) => {
            const tile = document.querySelector(`[aria-label="${name}"] [data-mosaic-active="true"]`);
            return tile === document.activeElement;
          }, name);
          await page.keyboard.press('Enter');
          await detail.waitFor();
          await page.mouse.click(1, 1);
          await detail.waitFor({ state: 'hidden' });
          // Native close restores focus before its queued close event clears React selection.
          // Wait for the actual dialog to unmount before immediately reopening it.
          await detailElement.waitFor({ state: 'detached' });
          await page.waitForFunction((name) => {
            const tile = document.querySelector(`[aria-label="${name}"] [data-mosaic-active="true"]`);
            return tile === document.activeElement;
          }, name);
          // WebKit's system keyboard model may omit traditional button stops,
          // but the following ordinary anchor still leaves the mosaic.
          await page.keyboard.press('Tab');
          assert.equal(
            await section.getByRole('link', { name: linkName }).evaluate((el) => el === document.activeElement),
            true,
          );
          if (output) {
            await mosaic.scrollIntoViewIfNeeded();
            await page.screenshot({
              path: `${output}/home-${id}-mosaic-${engineName}-${width}.png`,
              animations: 'disabled',
            });
          }
        }
        if (!full && !representative) {
          console.log(`Homepage mosaic bounds and 23 images passed ${engineName} at ${width}px.`);
          continue;
        }
        const music = page.getByRole('list', { name: 'Music highlights' });
        const painted = music.getByRole('button', { name: 'Painted upright.', exact: true });
        const preview = await painted.locator('img').getAttribute('src');
        assert.ok(preview.includes('chris-lopresto-la-vibes-480'));
        await painted.click();
        const photo = page.getByRole('dialog', { name: 'Painted upright.', exact: true });
        const original = await photo.getByRole('img').getAttribute('src');
        assert.notEqual(original, preview, 'Detail retains the original photograph');
        await photo.getByRole('button', { name: 'Close details' }).click();
        await photo.waitFor({ state: 'hidden' });
        await page.locator('dialog.thing-detail').waitFor({ state: 'detached' });

        await music.getByRole('button', { name: 'Lena Hall — Somebody', exact: true }).click();
        const recording = page.getByRole('dialog', { name: 'Lena Hall — Somebody', exact: true });
        await recording.waitFor();
        assert.equal(
          await recording.getByRole('link', { name: 'Listen on Apple Music', exact: true }).getAttribute('href'),
          'https://music.apple.com/us/album/somebody/1506418468?i=1506418472&uo=4',
        );
        assert.equal(
          await recording.getByRole('link', { name: 'More recordings' }).getAttribute('href'),
          '/music#recordings',
        );
        assert.equal(await recording.locator('iframe, audio, video').count(), 0);
        if (output)
          await page.screenshot({
            path: `${output}/home-recording-detail-${engineName}-${width}.png`,
            animations: 'disabled',
          });
        await recording.getByRole('button', { name: 'Close details' }).click();
        await recording.waitFor({ state: 'hidden' });
        await music.getByRole('button', { name: 'Hugo — Bread and Butter · Live on Letterman', exact: true }).click();
        const musicDetails = page.getByRole('dialog');
        assert.equal(
          await musicDetails.getByRole('link', { name: 'Watch on YouTube', exact: true }).getAttribute('href'),
          'https://www.youtube.com/watch?v=gHvJZNAp8m0',
        );
        assert.equal(await musicDetails.locator('iframe, audio, video').count(), 0);
        await musicDetails.getByRole('link', { name: 'More performances', exact: true }).click();
        await page.waitForURL('**/music#performances');
        await musicDetails.waitFor({ state: 'hidden' });
        await page.waitForFunction(
          () => document.querySelector('.site-global-header .site-page-title')?.textContent.trim() === 'Music',
        );
        console.log(
          `Homepage mosaics passed ${engineName} at ${width}px: all 23 images, keyboard, dialog dismissal, restored focus and navigation.`,
        );
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
}
