import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const base = process.argv[2];
assert.ok(base, 'Built Worker URL is required');
const output = fileURLToPath(new URL('../public/sharing/', import.meta.url));
const press = fileURLToPath(new URL('../public/press-kit/', import.meta.url));
await mkdir(output, { recursive: true });
await mkdir(press, { recursive: true });

const expected = {
  detail: 64,
  ink: 50,
  spacing: 7,
  dotSize: 2.2,
  registration: 'color',
  offset: 6,
  registrationOpacity: 69,
  smoothing: 4,
  threshold: 237,
};

const browser = await chromium.launch({ headless: true });
try {
  for (const deviceScaleFactor of process.env.RENDER_SELECTED_PORTRAITS === 'false' ? [1] : [1, 2]) {
    const context = await browser.newContext({
      viewport: { width: 1600, height: 1400 },
      deviceScaleFactor,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.goto(base + '/press-kit/portrait-tuner');
    await page.getByRole('button', { name: 'Selected treatment', exact: true }).waitFor();
    await page.waitForFunction(() => document.documentElement.dataset.themeReady === 'true');
    assert.equal(
      await page.getByRole('button', { name: 'Selected treatment', exact: true }).getAttribute('aria-pressed'),
      'true',
    );
    await page.locator('.portrait-tuner-copy details summary').click();
    const settings = JSON.parse(await page.locator('.portrait-tuner-copy pre').innerText());
    for (const [key, value] of Object.entries(expected)) assert.equal(settings[key], value, key);

    // Only set the artboard dimensions; the wordmark, photographic print,
    // contour canvas, and palette come directly from the shared tuner.
    await page.addStyleTag({
      content: `
      .portrait-tuner-layout { display: block !important; max-width: none !important; }
      .portrait-tuner-preview-shell { position: static !important; width: 1200px !important; max-width: none !important; padding: 0 !important; }
      .portrait-tuner-preview { width: 1200px !important; height: 630px !important; border: 0 !important; }
    `,
    });
    const preview = page.locator('.portrait-tuner-preview');
    const dimensions = await preview.boundingBox();
    assert.equal(dimensions.width, 1200);
    assert.equal(dimensions.height, 630);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.querySelectorAll('.portrait-tuner-subject img')].map((image) => image.decode()));
    });
    await page.waitForFunction(() => {
      const canvas = document.querySelector('.portrait-tuner-registration');
      return canvas
        .getContext('2d')
        .getImageData(0, 0, canvas.width, canvas.height)
        .data.some((value, i) => i % 4 === 3 && value > 0);
    });

    for (const palette of ['teal', 'turquoise', 'sage', 'blackwhite']) {
      await page.getByRole('combobox', { name: 'Preview palette' }).selectOption(palette);
      assert.equal(await preview.getAttribute('data-palette'), palette);
      for (const card of deviceScaleFactor === 1 ? ['home', 'thoughts'] : ['home']) {
        await page.getByRole('combobox', { name: 'Card', exact: true }).selectOption(card);
        const text = await preview.locator('.portrait-tuner-preview-copy p').innerText();
        assert.equal(text, card === 'home' ? 'Engineering leader.\nMusician.' : 'Deep Thoughts.\nAllegedly.');
        await page.evaluate(
          () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
        if (deviceScaleFactor === 1) {
          // Exact integer-pixel origin avoids locator screenshot rounding
          // when the responsive page heading sits on a fractional CSS pixel.
          await preview.evaluate((element) => {
            element.style.position = 'fixed';
            element.style.left = '0';
            element.style.top = '0';
            element.style.zIndex = '9999';
          });
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({
            clip: { x: 0, y: 0, width: 1200, height: 630 },
            path: output + card + '-v6-' + palette + '.jpg',
            type: 'jpeg',
            quality: 90,
            animations: 'disabled',
          });
          await preview.evaluate((element) => {
            element.style.removeProperty('position');
            element.style.removeProperty('left');
            element.style.removeProperty('top');
            element.style.removeProperty('z-index');
          });
        } else {
          // Flatten the approved treatment onto its chosen palette paper.
          // This is deliberately a finished portrait, not a transparent file.
          await page.locator('.portrait-tuner-subject').screenshot({
            path: press + 'chris-lopresto-selected-' + palette + '.png',
            animations: 'disabled',
          });
        }
        console.log('Rendered', card, palette, deviceScaleFactor);
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
}
