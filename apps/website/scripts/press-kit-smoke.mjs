import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.argv[2];
assert.ok(base, 'Worker URL is required');
const browser = await chromium.launch({ headless: true });
try {
  for (const width of [320, 390, 1280]) {
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      permissions: ['clipboard-read', 'clipboard-write'],
      reducedMotion: 'reduce',
    });
    try {
      const page = await context.newPage();
      const response = await page.goto(base + '/press-kit');
      assert.ok(response.ok());
      const html = await response.text();
      assert.match(html, /name="robots" content="noindex, nofollow, noimageindex"/);
      await page.getByRole('heading', { name: 'Press Kit', exact: true }).waitFor();
      await page.getByText('This is an unlisted page. Anyone with the URL can access it.').waitFor();
      const assets = page.locator('.press-asset');
      assert.equal(await assets.count(), 13);
      for (const asset of await assets.all()) {
        await asset.scrollIntoViewIfNeeded();
        const image = asset.locator('img');
        await image.evaluate((img) => img.decode());
        for (const link of await asset.getByRole('link', { name: /^Download/ }).all()) {
          assert.ok(await link.getAttribute('download'));
          assert.ok((await link.boundingBox()).height >= 44);
          const file = await page.request.get(new URL(await link.getAttribute('href'), base).href);
          assert.ok(file.ok());
          assert.match(file.headers()['content-type'], /^image\//);
          if ((await link.getAttribute('href')).startsWith('/press-kit/'))
            assert.equal(file.headers()['x-robots-tag'], 'noindex');
        }
      }

      assert.equal(await page.locator('.press-asset a[download]').count(), 17);
      assert.equal(await page.locator('.press-link-item').count(), 5);
      const sharePalette = page.getByRole('combobox', { name: 'Share palette' });
      await sharePalette.selectOption('sage');
      assert.equal(
        await page.locator('.press-link-item').first().locator('img').getAttribute('src'),
        '/sharing/home-v5-sage.jpg',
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
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
