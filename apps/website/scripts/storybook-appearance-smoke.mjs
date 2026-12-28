import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const base = process.argv[2] ?? 'http://127.0.0.1:8787';
const screenshotDir = process.env.RESPONSIVE_SCREENSHOT_DIR;
const palettes = {
  teal: { light: '#FCF0F4', dark: '#103B39' },
  turquoise: { light: '#E5F8F0', dark: '#0C3036' },
  sage: { light: '#F0F3EA', dark: '#202D23' },
  blackwhite: { light: '#FFFDF8', dark: '#121413' },
};

const full = (process.env.SMOKE_PROFILE ?? 'full') === 'full';
const storyId = 'components-heading--showcase';
const docsId = 'foundations-system-scales--docs';

// Storybook 11's server-side TypeScript docgen is part of the deployed output.
const manifestResponse = await fetch(base + '/storybook/manifests/components.json');
assert.equal(manifestResponse.status, 200);
const manifest = await manifestResponse.json();
assert.equal(manifest.meta.docgen, 'react-component-meta');
for (const [id, prop] of [
  ['components-heading', 'variant'],
  ['components-reveal-js-slide-deck', 'slug'],
  ['scales-text', 'demoText'],
]) {
  const response = await fetch(base + `/storybook/services/core/docgen/${id}.json`);
  assert.equal(response.status, 200);
  const metadata = (await response.json()).components[id];
  assert.ok(metadata.reactComponentMeta?.props?.[prop], `TypeScript metadata for ${id}.${prop}`);
}

function iframeUrl(id, mode, palette, viewMode = 'story') {
  return base + `/storybook/iframe.html?id=${id}&viewMode=${viewMode}&globals=colorMode:${mode};palette:${palette}`;
}

async function assertAppearance(root, mode, palette, expectedBg) {
  const html = root.locator('html');
  await root.locator(`html[data-color-mode="${mode}"][data-palette="${palette}"]`).waitFor({ state: 'attached' });
  const colors = await html.evaluate((el, hex) => {
    const doc = el.ownerDocument;
    const sample = doc.createElement('span');
    sample.style.color = hex;
    doc.body.append(sample);
    const expected = doc.defaultView.getComputedStyle(sample).color;
    sample.remove();
    const computed = doc.defaultView.getComputedStyle(el);
    return { expected, background: computed.backgroundColor, scheme: computed.colorScheme };
  }, expectedBg);
  assert.equal(colors.background, colors.expected, `${palette}/${mode} background`);
  assert.equal(colors.scheme, mode);
}

async function screenshot(page, name) {
  if (!screenshotDir) return;
  await mkdir(screenshotDir, { recursive: true });
  await page.screenshot({ path: join(screenshotDir, name + '.png') });
}

for (const type of [chromium, webkit]) {
  const browser = await type.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    // Exercise actual preview CSS, not a duplicate Storybook theme.
    for (const [palette, colors] of Object.entries(palettes)) {
      for (const mode of ['light', 'dark']) {
        if (!full && palette !== 'turquoise' && !(palette === 'blackwhite' && mode === 'dark')) continue;
        await page.goto(iframeUrl(storyId, mode, palette));
        await assertAppearance(page, mode, palette, colors[mode]);
        await page.getByText('Recordings', { exact: true }).first().waitFor();
        await page.goto(iframeUrl(docsId, mode, palette, 'docs'));
        await page.locator('.system-scales').waitFor();
        await assertAppearance(page, mode, palette, colors[mode]);
        const docsColors = await page.locator('.system-scales').evaluate((el) => {
          const win = el.ownerDocument.defaultView;
          return {
            actual: win.getComputedStyle(el).backgroundColor,
            root: win.getComputedStyle(el.ownerDocument.documentElement).backgroundColor,
          };
        });
        assert.equal(docsColors.actual, docsColors.root);
      }
    }
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(iframeUrl(docsId, 'system', 'teal', 'docs'));
    await assertAppearance(page, 'light', 'teal', palettes.teal.light);
    await page.emulateMedia({ colorScheme: 'dark' });
    await assertAppearance(page, 'dark', 'teal', palettes.teal.dark);

    // Site hooks in an interactive story must not override toolbar globals or
    // mutate the real site's saved preference.
    await page.evaluate(() => {
      localStorage.setItem('@chrislopresto/website/colorScheme', JSON.stringify('light'));
      localStorage.setItem('@chrislopresto/website/palette', JSON.stringify('blackwhite'));
    });
    await page.goto(iframeUrl('components-mobilenav--example', 'dark', 'sage'));
    await assertAppearance(page, 'dark', 'sage', palettes.sage.dark);
    await page.getByRole('button', { name: 'Dark mode', exact: true }).waitFor();
    assert.equal(
      await page.getByRole('button', { name: 'Dark mode', exact: true }).getAttribute('aria-pressed'),
      'true',
    );
    assert.equal(
      await page.getByRole('button', { name: 'Sage + Gold palette', exact: true }).getAttribute('aria-pressed'),
      'true',
    );
    assert.equal(
      await page.evaluate(() => JSON.parse(localStorage.getItem('@chrislopresto/website/palette'))),
      'blackwhite',
    );

    // Manager toolbar controls must operate independently and persist on docs.
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(base + '/storybook/?path=/story/' + storyId);
    const frame = page.frameLocator('#storybook-preview-iframe');
    await assertAppearance(frame, 'light', 'turquoise', palettes.turquoise.light);
    await page.getByRole('button', { name: /Light, dark or the system preference/ }).click();
    await page.getByRole('option', { name: 'Dark', exact: true }).click();
    await assertAppearance(frame, 'dark', 'turquoise', palettes.turquoise.dark);
    await page.getByRole('button', { name: /Site color scheme/ }).click();
    await page.getByRole('option', { name: 'Sage + Gold', exact: true }).click();
    await assertAppearance(frame, 'dark', 'sage', palettes.sage.dark);
    await screenshot(page, 'storybook-toolbar-' + type.name());
    await page.waitForURL(/globals=.*colorMode(?::|%3A)dark.*palette(?::|%3A)sage/);
    const colorGlobals = new URL(page.url()).searchParams.get('globals');
    assert.match(colorGlobals ?? '', /colorMode:dark/);
    assert.match(colorGlobals ?? '', /palette:sage/);
    await page.getByRole('button', { name: 'Expand System Scales', exact: true }).click();
    await page.getByRole('row', { name: 'Docs', exact: true }).getByText('Docs', { exact: true }).click();
    await page.waitForURL(/path=\/docs\/foundations-system-scales--docs/);
    await assertAppearance(frame, 'dark', 'sage', palettes.sage.dark);
    await frame.locator('.system-scales').waitFor();
    await screenshot(page, 'storybook-docs-appearance-' + type.name());
    await page.getByRole('button', { name: /Site color scheme/ }).click();
    await page.getByRole('option', { name: 'Teal + Pink', exact: true }).click();
    await assertAppearance(frame, 'dark', 'teal', palettes.teal.dark);
    console.log(
      `${type.name()} Storybook appearance: ${full ? 8 : 3} canvas and docs combinations, live system mode, toolbar and isolated preferences passed.`,
    );
  } finally {
    await browser.close();
  }
}
