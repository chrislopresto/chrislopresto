import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { fullSmoke as full } from './smoke-engines.mjs';

const base = process.argv[2];
assert.ok(base, 'Worker URL is required');
const browser = await chromium.launch({ headless: true });
const screenshots = process.env.RESPONSIVE_SCREENSHOT_DIR;
if (screenshots) await mkdir(screenshots, { recursive: true });
try {
  for (const width of [320, 390, 768, 1280]) {
    const representative = width === 390 || width === 1280;
    const checkInteractions = full || representative;
    const checkDownloads = full || width === 390;
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      permissions: ['clipboard-read', 'clipboard-write'],
      reducedMotion: 'reduce',
      colorScheme: width === 390 || width === 1280 ? 'dark' : 'light',
    });
    try {
      const page = await context.newPage();
      await page.route('**/*', (route) => (route.request().url().startsWith(base) ? route.continue() : route.abort()));
      const response = await page.goto(base + '/press-kit');
      assert.ok(response.ok());
      const html = await response.text();
      assert.match(html, /name="robots" content="noindex, nofollow, noimageindex"/);
      await page.getByRole('heading', { name: 'Press Kit', exact: true }).waitFor();
      await page.getByText('This is an unlisted page. Anyone with the URL can access it.').waitFor();
      const assets = page.locator('.press-asset');
      assert.equal(await assets.count(), 17);
      for (const asset of await assets.all()) {
        await asset.scrollIntoViewIfNeeded();
        const image = asset.locator('img');
        await image.evaluate((img) => img.decode());
        const bounds = await asset.evaluate((element) => {
          const box = element.querySelector('.press-asset-image').getBoundingClientRect();
          const image = element.querySelector('img').getBoundingClientRect();
          const heading = element.querySelector('h4').getBoundingClientRect();
          return {
            contained:
              image.top >= box.top - 1 &&
              image.left >= box.left - 1 &&
              image.bottom <= box.bottom + 1 &&
              image.right <= box.right + 1,
            separated: heading.top >= box.bottom - 1,
          };
        });
        assert.ok(
          bounds.contained && bounds.separated,
          'Portrait stays inside its slot and above heading at ' + width + 'px',
        );
        if (screenshots && (await asset.getByRole('heading', { name: 'Framed headshot', exact: true }).count())) {
          await asset.screenshot({
            path: screenshots + '/press-framed-headshot-' + width + '.png',
            animations: 'disabled',
          });
        }
        for (const link of await asset.getByRole('link', { name: /^Download/ }).all()) {
          assert.ok(await link.getAttribute('download'));
          assert.ok((await link.boundingBox()).height >= 44);
          if (checkDownloads) {
            const file = await page.request.get(new URL(await link.getAttribute('href'), base).href);
            assert.ok(file.ok());
            assert.match(file.headers()['content-type'], /^image\//);
            if ((await link.getAttribute('href')).startsWith('/press-kit/'))
              assert.equal(file.headers()['x-robots-tag'], 'noindex');
          }
        }
      }

      assert.equal(await page.locator('.press-asset a[download]').count(), 21);
      assert.equal(await page.locator('.press-link-item').count(), 5);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
      if (!checkInteractions) {
        await page.getByRole('link', { name: 'Open portrait tuner' }).click();
        await page.waitForURL(base + '/press-kit/portrait-tuner');
        await page.getByRole('heading', { name: 'Portrait tuner', exact: true }).waitFor();
        await page.locator('.portrait-tuner-preview').waitFor();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        if (screenshots)
          await page.screenshot({
            path: screenshots + '/portrait-tuner-' + width + '.png',
            fullPage: true,
            animations: 'disabled',
          });
        console.log('Unlisted press kit and portrait tuner geometry passed at ' + width + 'px.');
        continue;
      }
      const sharePalette = page.getByRole('combobox', { name: 'Share palette' });
      await sharePalette.selectOption('sage');
      assert.equal(
        await page.locator('.press-link-item').first().locator('img').getAttribute('src'),
        '/sharing/home-v6-sage.jpg',
      );
      assert.equal(
        await page
          .locator('.press-link-item')
          .first()
          .getByRole('link', { name: /^https/ })
          .getAttribute('href'),
        'https://chrislopresto.com/?palette=sage',
      );
      const software = page.getByRole('combobox', { name: 'Software bio voice' });
      const music = page.getByRole('combobox', { name: 'Music bio voice' });
      assert.equal(await software.inputValue(), 'third');
      assert.equal(await music.inputValue(), 'third');
      await software.selectOption('first');
      assert.equal(await music.inputValue(), 'third');
      const softwareBio = page.locator('.press-bio').first();
      assert.match(await softwareBio.locator('p').innerText(), /^I am VP/);
      await softwareBio.getByRole('button', { name: 'Copy software bio' }).click();
      await softwareBio.getByText('Copied.', { exact: true }).waitFor();
      assert.equal(
        await page.evaluate(() => navigator.clipboard.readText()),
        await softwareBio.locator('p').innerText(),
      );

      await page.getByRole('button', { name: 'Open navigation menu' }).click();
      const drawer = page.getByRole('dialog');
      await drawer.waitFor();
      assert.equal(await drawer.getByRole('link', { name: 'Press Kit', exact: true }).count(), 0);
      await drawer.getByRole('button', { name: 'Close navigation menu' }).click();
      await drawer.waitFor({ state: 'hidden' });
      await page.keyboard.press('Control+k');
      const input = page.getByPlaceholder('Type a command or search...');
      await input.waitFor();
      await input.fill('press kit');
      assert.equal(await page.getByRole('option', { name: 'Press Kit', exact: true }).count(), 0);
      await page.keyboard.press('Escape');
      await input.waitFor({ state: 'hidden' });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
      console.log('Unlisted press kit assets, links, bios and clipboard passed at ' + width + 'px.');
      await page.getByRole('link', { name: 'Open portrait tuner' }).click();
      await page.waitForURL(base + '/press-kit/portrait-tuner');
      await page.getByRole('heading', { name: 'Portrait tuner', exact: true }).waitFor();
      assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex, nofollow, noimageindex');
      const preview = page.locator('.portrait-tuner-preview');
      assert.equal(
        await page.getByRole('button', { name: 'Selected treatment', exact: true }).getAttribute('aria-pressed'),
        'true',
      );
      assert.equal(await preview.getAttribute('data-palette'), 'turquoise');
      await page.getByRole('combobox', { name: 'Preview palette' }).selectOption('sage');
      await page.getByRole('combobox', { name: 'Card', exact: true }).selectOption('thoughts');
      assert.equal(await preview.getAttribute('data-palette'), 'sage');
      assert.match(await preview.innerText(), /Deep Thoughts\.\s+Allegedly\./);
      await page.getByRole('button', { name: 'Coarse dots' }).click();
      assert.notEqual(await page.getByRole('button', { name: 'Subtle print' }).getAttribute('aria-pressed'), 'true');
      const grid = page.getByRole('slider', { name: /Dot grid spacing/ });
      await grid.press('End');
      assert.equal(await grid.inputValue(), '16');
      await page.getByRole('button', { name: 'Registration', exact: true }).click();
      await page.waitForFunction(() => {
        const canvas = document.querySelector('.portrait-tuner-registration');
        const ctx = canvas?.getContext('2d');
        return (
          ctx && ctx.getImageData(0, 0, canvas.width, canvas.height).data.some((byte, i) => i % 4 === 3 && byte > 0)
        );
      });
      await page.getByRole('slider', { name: /Contour smoothing/ }).press('End');
      await page.getByRole('button', { name: 'Copy settings' }).click();
      await page.getByText('Settings copied.').waitFor();
      const settings = JSON.parse(await page.evaluate(() => navigator.clipboard.readText()));
      assert.equal(settings.palette, 'sage');
      assert.equal(settings.page, 'thoughts');
      assert.equal(settings.registration, 'color');
      assert.equal(settings.smoothing, 20);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await page.getByRole('button', { name: 'Selected treatment', exact: true }).click();
      await page.getByRole('combobox', { name: 'Preview palette' }).selectOption('turquoise');
      await page.getByRole('combobox', { name: 'Card', exact: true }).selectOption('home');
      await page.locator('.portrait-tuner-preview').scrollIntoViewIfNeeded();
      if (screenshots)
        await page.screenshot({
          path: screenshots + '/portrait-tuner-' + width + '.png',
          fullPage: true,
          animations: 'disabled',
        });
      await page.getByRole('button', { name: 'Open navigation menu' }).click();
      const tunerDrawer = page.getByRole('dialog');
      await tunerDrawer.waitFor();
      assert.equal(await tunerDrawer.getByRole('link', { name: 'Portrait tuner', exact: true }).count(), 0);
      console.log('Unlisted interactive portrait tuner and contour passed at ' + width + 'px.');
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
