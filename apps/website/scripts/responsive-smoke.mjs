import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.argv[2];
assert.ok(base, 'Worker URL is required');
const output = process.env.RESPONSIVE_SCREENSHOT_DIR;
if (output) await mkdir(output, { recursive: true });

// Keep the local default exhaustive; CI partitions independent viewports.
const shards = {
  all: { widths: [320, 375, 390, 430, 1280], shared: true },
  small: { widths: [320, 375], shared: false },
  medium: { widths: [390, 430], shared: false },
  mobile: { widths: [320, 375, 390, 430], shared: false },
  wide: { widths: [1280], shared: true },
  desktop: { widths: [1280], shared: false },
  shared: { widths: [], shared: true },
};
const shard = process.env.RESPONSIVE_SHARD ?? 'all';
assert.ok(Object.hasOwn(shards, shard), `Unknown responsive shard: ${shard}`);
const { widths: shardWidths, shared } = shards[shard];
const full = (process.env.SMOKE_PROFILE ?? 'full') === 'full';
const widths = full ? shardWidths : shardWidths.filter((width) => [320, 390, 1280].includes(width));
const browser = await chromium.launch({ headless: true });

async function screenshot(page, name, critical = false) {
  if (output && (full || critical)) await page.screenshot({ path: `${output}/${name}.png`, animations: 'disabled' });
}

async function waitForSectionScroll(page) {
  await page.waitForFunction(() => !document.documentElement.dataset.sectionJump);
}

async function scrollAsReader(page, target, block = 'start') {
  // Real reader intent releases explicit-anchor locks. Position directly
  // afterward so this test is about the active section, not wheel distance.
  const viewport = page.viewportSize();
  await page.mouse.move(8, Math.floor(viewport.height / 2));
  await page.mouse.wheel(0, 1);
  await target.evaluate((el, block) => el.scrollIntoView({ block, behavior: 'instant' }), block);
}

async function waitForDrawerEntrance(page) {
  await page.waitForFunction(() => {
    const panel = document.querySelector('.site-menu-popup[data-open]');
    return (
      panel &&
      !panel.hasAttribute('data-starting-style') &&
      panel.getAnimations().every((a) => a.playState !== 'running')
    );
  });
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

async function geometry(page, selector) {
  return page.locator(selector).evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return { x, y, width, height };
  });
}

function assertStable(before, after, label) {
  for (const axis of ['x', 'y', 'width', 'height']) {
    assert.ok(
      Math.abs(before[axis] - after[axis]) < 0.5,
      `${label}: ${axis} changed from ${before[axis]} to ${after[axis]}`,
    );
  }
}

async function assertShareMetadata(page, path, imageName) {
  const result = await page.evaluate(() => {
    const meta = (name) => document.querySelector(`meta[property="${name}"]`)?.getAttribute('content');
    return {
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      ogImage: meta('og:image'),
      ogWidth: meta('og:image:width'),
      ogHeight: meta('og:image:height'),
      touchIcon: document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href'),
    };
  });
  assert.equal(result.canonical, `https://chrislopresto.com${path}`);
  assert.equal(result.ogImage, `${base}/${imageName}`);
  assert.equal(result.ogWidth, '1200');
  assert.equal(result.ogHeight, '630');
  assert.equal(result.touchIcon, '/apple-touch-icon.png?v=cl');
}

async function assertFavicons(page) {
  // Share image and touch-icon assets are checked by the dedicated metadata suite.
  const svg = await page.request.get(base + '/favicon.svg?v=cl');
  assert.ok(svg.ok());
  const svgText = await svg.text();
  assert.match(svgText, /<title>Chris LoPresto<\/title>/);
  assert.match(svgText, /<path fill="#121413"/);
  const png = await page.request.get(base + '/favicon-32.png?v=cl');
  assert.ok(png.ok());
  const bytes = await png.body();
  assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [32, 32]);
}

async function assertHeader(page, label) {
  const header = page.locator('.site-global-header');
  await page.waitForFunction(
    (label) => document.querySelector('.site-global-header .site-page-title')?.textContent.trim() === label,
    label,
  );
  assert.equal(await header.locator('.site-page-title').innerText(), label);
  assert.equal(await header.locator('.site-command-trigger').count(), 0);
  await header.getByRole('button', { name: 'Open navigation menu' }).waitFor();
  const dimensions = await header.evaluate((el) => [el.clientWidth, el.scrollWidth]);
  assert.ok(dimensions[1] <= dimensions[0] + 1, `Header overflow on ${label}`);
}

async function assertBreadcrumb(page, ancestors, current, kind = 'location') {
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb', exact: true });
  await breadcrumb.waitFor();
  await page.waitForFunction(
    ({ ancestors, kind, current }) => {
      const nav = document.querySelector('.site-breadcrumb');
      if (!nav || nav.closest('[aria-hidden="true"]')) return false;
      const links = [...nav.querySelectorAll('a')];
      const item = nav.querySelector(`[aria-current="${kind}"]`);
      return (
        links.length === ancestors.length &&
        links.every((link, i) => link.getAttribute('href') === ancestors[i][1]) &&
        (item?.getAttribute('aria-label') ?? item?.textContent.trim()) === current
      );
    },
    { ancestors, kind, current },
  );
  assert.deepEqual(
    await breadcrumb
      .getByRole('link')
      .evaluateAll((links) =>
        links.map((link) => [link.getAttribute('aria-label') ?? link.textContent.trim(), link.getAttribute('href')]),
      ),
    ancestors,
  );
  assert.equal(
    await breadcrumb
      .locator(`[aria-current="${kind}"]`)
      .evaluate((el) => el.getAttribute('aria-label') ?? el.innerText.trim()),
    current,
  );
  const bounds = await breadcrumb.boundingBox();
  assert.ok(bounds.height <= 45, 'Breadcrumb stays on one compact row');
  const truncatedShortAncestors = await breadcrumb
    .getByRole('link')
    .evaluateAll(
      (links) =>
        links.filter(
          (link) =>
            (link.getAttribute('aria-label') ?? link.textContent.trim()).length <= 24 &&
            [...link.querySelectorAll('span')].some(
              (span) => span.clientWidth > 0 && span.scrollWidth > span.clientWidth + 1,
            ),
        ).length,
    );
  assert.equal(truncatedShortAncestors, 0, 'Short breadcrumb ancestors remain fully readable');
  assert.equal(await breadcrumb.locator('a svg[data-dot-icon]').count(), ancestors.length);
  assert.equal(await breadcrumb.locator('[aria-current] svg[data-dot-icon]').count(), 1);
  return breadcrumb;
}

async function assertScrollableCategoryNav(page, nav, width) {
  const props = await nav.evaluate((el) => {
    const styles = getComputedStyle(el);
    return { wrap: styles.flexWrap, overflow: styles.overflowX, width: el.clientWidth, scroll: el.scrollWidth };
  });
  assert.equal(props.wrap, 'nowrap', 'The category index stays one row');
  assert.ok(['auto', 'scroll'].includes(props.overflow), 'Category index scrolls horizontally');
  assert.ok(props.width <= width, 'Category index may not widen the page');
  if (props.scroll > props.width + 1) {
    const lastLink = nav.getByRole('link').last();
    await lastLink.focus();
    await page.waitForFunction(() => document.activeElement?.closest('nav')?.scrollLeft > 0);
    assert.ok(await nav.evaluate((el) => el.scrollLeft > 0), 'Focused offscreen category becomes visible');
  }
}

async function checkLoaded(page) {
  await page.locator('main').waitFor();
  await page.evaluate(() => document.fonts.ready);
}

async function appearanceDisclosure(scope, open) {
  const toggle = scope.getByRole('button', { name: 'Appearance settings' });
  const expanded = (await toggle.getAttribute('aria-expanded')) === 'true';
  if (expanded !== open) await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), String(open));
  await scope.getByRole('group', { name: 'Color mode' }).waitFor({ state: open ? 'visible' : 'hidden' });
}

async function choose(page, scope, name) {
  await scope.getByRole('button', { name, exact: true }).click();
}

// The critical path checks every size for real route geometry, but repeats the
// full appearance/content/navigation matrix only at representative layouts.
// Scheduled/manual full runs and local default retain the exhaustive checks.
async function quickGeometry(page, width) {
  await page.route('**/*', (route) => (route.request().url().startsWith(base) ? route.continue() : route.abort()));
  for (const [path, heading] of [
    ['/', 'Home'],
    ['/music', 'Music'],
    ['/thoughts', 'Thoughts'],
    ['/good-things', 'Good Things'],
    ['/contact', 'Contact'],
    ['/design-system', 'Design system'],
    ['/thoughts/hot-swapping-our-rails-front-end-in-secret', 'Thoughts'],
    ['/thoughts/hot-swapping-our-rails-front-end-in-secret/transcript', 'Thoughts'],
  ]) {
    await page.goto(base + path);
    await checkLoaded(page);
    await assertHeader(page, heading);
    await assertNoOverflow(page, path, width);
    const headerHeight = await page.locator('.site-global-header').evaluate((el) => el.getBoundingClientRect().height);
    assert.ok(headerHeight < 110, 'Compact header at ' + width + 'px');
    if (path === '/good-things' && width < 500) {
      const gallery = await page.locator('.things-gallery').boundingBox();
      assert.ok(gallery && gallery.y < 510, 'Good Things poster begins above the fold');
      const filters = page.locator('.things-filters');
      assert.ok(await filters.evaluate((element) => element.scrollWidth <= element.clientWidth + 1));
      assert.ok((await filters.locator('button').count()) > 1, 'Category buttons remain available');
    }
  }
  console.log('Responsive route/header geometry passed at ' + width + 'px.');
}

try {
  for (const width of widths) {
    const context = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 } });
    const page = await context.newPage();
    if (!full && width !== 390 && width !== 1280) {
      await quickGeometry(page, width);
      await context.close();
      continue;
    }

    await page.goto(base + '/');
    await checkLoaded(page);
    await assertHeader(page, 'Home');
    assert.doesNotMatch(await page.locator('main').innerText(), /Hello from Cloudflare/);
    assert.equal(await page.locator('.home-current-section').isVisible(), false, 'Home has no overview dock');
    const homeHeroDocY = await page
      .locator('.home-primary-print')
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await page.getByRole('heading', { name: 'Engineering Leader. Musician.', level: 1 }).waitFor();
    assert.equal(await page.locator('h1').count(), 1);
    const headerHeight = await page.locator('.site-global-header').evaluate((el) => el.getBoundingClientRect().height);
    assert.ok(headerHeight < 110, `Header uses ${headerHeight}px at ${width}px`);
    await assertNoOverflow(page, '/', width);
    if (width === 390) {
      await assertShareMetadata(page, '/', 'sharing/home-v6-turquoise.jpg');
      await assertFavicons(page);
    }
    if (width === 390 || width === 1280) await screenshot(page, `home-${width}-light`, true);
    const footer = page.locator('footer');
    await footer.getByText('Thanks for swinging by.', { exact: true }).waitFor();
    const signature = footer.getByRole('img', { name: 'Chris LoPresto', exact: true });
    await signature.waitFor();
    const thanks = footer.getByText('Thanks for swinging by.', { exact: true });
    const signoffBounds = await thanks.boundingBox();
    const signatureBounds = await signature.boundingBox();
    assert.ok(signatureBounds.y > signoffBounds.y + signoffBounds.height - 1, 'Signature belongs beneath signoff');
    assert.equal(await thanks.evaluate((el) => getComputedStyle(el).fontWeight), '400');
    const socialProfiles = footer.getByRole('navigation', { name: 'Social profiles' });
    await socialProfiles.getByRole('heading', { name: 'Social', exact: true }).waitFor();
    const socialLinks = socialProfiles.getByRole('list');
    assert.equal(await socialLinks.getByRole('link').count(), 4);
    for (const [label, url] of [
      ['Twitter / X', 'https://twitter.com/chrislopresto'],
      ['GitHub', 'https://github.com/chrislopresto'],
      ['LinkedIn', 'https://www.linkedin.com/in/chrislopresto'],
      ['Bluesky', 'https://bsky.app/profile/chrislopresto.bsky.social'],
    ]) {
      const link = socialLinks.getByRole('link', { name: label, exact: true });
      assert.equal(await link.getAttribute('href'), url);
      assert.ok((await link.boundingBox()).height >= 24, label + ' has a compact, accessible tap target');
    }
    await footer.getByRole('heading', { name: 'Appearance', exact: true }).waitFor();
    if (width >= 640) {
      const socialBox = await socialLinks.boundingBox();
      const appearanceBox = await footer.getByRole('button', { name: 'Appearance settings' }).boundingBox();
      assert.ok(Math.abs(socialBox.y - appearanceBox.y) < 2, 'Footer panels align at top');
      assert.ok(
        Math.abs(socialBox.y + socialBox.height - appearanceBox.y - appearanceBox.height) < 2,
        'Collapsed footer panels align at bottom',
      );
    }
    if (width === 1280) {
      await signature.scrollIntoViewIfNeeded();
      const signatureBefore = await signature.boundingBox();
      await signature.hover();
      await signature.evaluate((el) =>
        Promise.all(
          el
            .getAnimations()
            .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
            .map((a) => a.finished),
        ),
      );
      assertStable(signatureBefore, await signature.boundingBox(), 'Signature hover');
      await page.mouse.move(0, 0);
    }

    assert.equal(
      await footer.getByRole('button', { name: 'Appearance settings' }).getAttribute('aria-expanded'),
      'false',
    );

    // The controls are intentionally secondary, but must remain usable in
    // every palette and mode, including narrow phones and the desktop layout.
    for (const appearance of [
      ['Turquoise + Mint palette', 'Light mode', 'turquoise', 'light'],
      ['Turquoise + Mint palette', 'Dark mode', 'turquoise', 'dark'],
      ['Black + White palette', 'Dark mode', 'blackwhite', 'dark'],
    ]) {
      const [paletteName, modeName, palette, mode] = appearance;
      await appearanceDisclosure(footer, true);
      await choose(page, footer, paletteName);
      const selectedPalette = footer.getByRole('button', { name: paletteName, exact: true });
      assert.equal(await selectedPalette.getAttribute('aria-pressed'), 'true');
      assert.notEqual(await selectedPalette.evaluate((el) => getComputedStyle(el).borderTopColor), 'rgba(0, 0, 0, 0)');
      await choose(page, footer, modeName);
      await page.waitForFunction(
        ([p, m]) => document.documentElement.dataset.palette === p && document.documentElement.dataset.colorMode === m,
        [palette, mode],
      );
      await appearanceDisclosure(footer, false);
      await assertNoOverflow(page, 'footer', width);
      const footerWidth = await footer.evaluate((el) => [el.clientWidth, el.scrollWidth]);
      assert.ok(footerWidth[1] <= footerWidth[0] + 1, 'Footer controls overflow at ' + width);
      if ((width === 390 || width === 1280) && (full || (palette === 'turquoise' && mode === 'light'))) {
        await footer.scrollIntoViewIfNeeded();
        await screenshot(page, `footer-${width}-${palette}-${mode}`, true);
        if (width === 390 && mode === 'light') {
          await appearanceDisclosure(footer, true);
          await screenshot(page, 'footer-appearance-390-expanded', true);
          await appearanceDisclosure(footer, false);
        }
      }
      const menuButton = page.getByRole('button', { name: 'Open navigation menu' });
      await menuButton.scrollIntoViewIfNeeded();
      const visibleElements = [
        '.site-global-header',
        '.site-global-header .brand-wordmark-art',
        '.site-global-header .site-menu-icon',
        '.home-primary-print',
        '.home-about-intro',
        '.home-jump-nav',
      ];
      const before = await Promise.all(visibleElements.map((selector) => geometry(page, selector)));
      await menuButton.click();
      const drawer = page.getByRole('dialog');
      await drawer.getByRole('link', { name: 'Music', exact: true }).waitFor();
      assert.equal(await drawer.locator('a[href="/#music"]').count(), 0);
      assert.equal(await drawer.locator('a[href="/music#gear"]').count(), 0);
      assert.equal(await drawer.getByRole('link', { name: 'Storybook', exact: true }).count(), 0);
      await drawer.getByRole('link', { name: 'Bluesky', exact: true }).waitFor();
      await waitForDrawerEntrance(page);
      const during = await Promise.all(visibleElements.map((selector) => geometry(page, selector)));
      before.forEach((box, i) => assertStable(box, during[i], `Open drawer ${width}px ${visibleElements[i]}`));
      if (width < 768) {
        const drawerHeader = await geometry(page, '.site-menu-header');
        const drawerMark = await geometry(page, '.site-menu-header .brand-wordmark-art');
        const drawerClose = await geometry(page, '.site-menu-header .site-menu-icon');
        assertStable(before[0], drawerHeader, `Drawer header ${width}px`);
        assertStable(before[1], drawerMark, `Drawer wordmark ${width}px`);
        assertStable(before[2], drawerClose, `Drawer close button ${width}px`);
      }
      const drawerWidth = await drawer.evaluate((el) => [el.clientWidth, el.scrollWidth]);
      assert.ok(drawerWidth[1] <= drawerWidth[0] + 1, 'Drawer controls overflow at ' + width);
      assert.equal(
        await drawer.getByRole('button', { name: 'Appearance settings' }).getAttribute('aria-expanded'),
        'false',
      );
      if (width === 390 || width === 1280)
        await screenshot(page, `menu-${width}-${palette}-${mode}`, palette === 'turquoise' && mode === 'light');
      await appearanceDisclosure(drawer, true);
      assert.equal(
        await drawer.getByRole('button', { name: modeName, exact: true }).getAttribute('aria-pressed'),
        'true',
      );
      assert.equal(
        await drawer.getByRole('button', { name: paletteName, exact: true }).getAttribute('aria-pressed'),
        'true',
      );
      await drawer.getByRole('button', { name: 'Close navigation menu' }).click();
      await drawer.waitFor({ state: 'hidden' });

      const after = await Promise.all(visibleElements.map((selector) => geometry(page, selector)));
      before.forEach((box, i) => assertStable(box, after[i], `Close drawer ${width}px ${visibleElements[i]}`));
      console.log(`Stable navigation geometry at ${width}px (${palette} ${mode}).`);

      // Theme and shell geometry run in all three appearances. Content, section
      // navigation and voice permutations repeat only in the complete nightly profile.
      if (!full && (palette !== 'turquoise' || mode !== 'light')) continue;

      // Home has four primary sections. The original three biographies are
      // visible as subsections of Bio and do not compete with Music's page preview.
      const homeNav = page.getByRole('navigation', { name: 'Home sections' });
      await scrollAsReader(page, homeNav, 'center');
      await page.locator('.home-current-section').waitFor({ state: 'hidden' });
      assert.equal(await homeNav.getByRole('link').count(), 4);
      await assertScrollableCategoryNav(page, homeNav, width);
      assert.equal(await page.getByRole('tab').count(), 0);
      for (const [label, id] of [
        ['Bio', 'bio'],
        ['Music', 'music'],
        ['Good Things', 'good-things'],
        ['Thoughts', 'thoughts'],
      ]) {
        const jump = homeNav.getByRole('link', { name: label, exact: true });
        await jump.focus();
        await page.keyboard.press('Enter');
        await page.waitForURL(`**/#${id}`);
        await waitForSectionScroll(page);
        await page.waitForFunction(
          (id) => document.querySelector('.home-current-section')?.getAttribute('data-home-section') === id,
          id,
        );
        await assertHeader(page, 'Home');
        await assertBreadcrumb(page, [['Home', '/']], label);
        await page.waitForFunction((id) => {
          const dock = document.querySelector('.home-category-dock');
          const section = document.getElementById(id);
          if (!dock || !section) return false;
          const top = section.getBoundingClientRect().top;
          return top >= dock.getBoundingClientRect().bottom - 2 && top < window.innerHeight;
        }, id);
        const heroDocY = await page
          .locator('.home-primary-print')
          .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
        assert.ok(Math.abs(heroDocY - homeHeroDocY) < 1, 'Home dock must not shift document geometry');
        await assertNoOverflow(page, `home #${id}`, width);
        if ((width === 390 || width === 1280) && palette === 'turquoise' && mode === 'light') {
          await screenshot(page, `home-${id}-${width}`, true);
        }
      }
      for (const [id, heading, graphic] of [
        ['software', 'Software…', 'Dot-matrix computer terminal'],
        ['bio-music', 'Music…', 'Dot-matrix piano keyboard with musical notes'],
        ['misc', 'Misc…', 'Dot-matrix playing card'],
      ]) {
        const panel = page.locator(`#bio #${id}`);
        await panel.waitFor();
        await panel.getByRole('heading', { name: heading, exact: true }).waitFor();
        const art = panel.getByRole('img', { name: graphic, exact: true });
        await art.waitFor();
        const markWidth = await art.evaluate((el) => el.getBoundingClientRect().width);
        assert.ok(markWidth >= 70 && markWidth <= 109, `Unexpected bio graphic size: ${markWidth}px`);
      }
      // Each bio has its own native voice control, independent of the others.
      const voices = ['Software', 'Music', 'Miscellaneous'].map((name) =>
        page.getByRole('combobox', { name: `${name} bio voice`, exact: true }),
      );
      const bioJump = homeNav.getByRole('link', { name: 'Bio', exact: true });
      await bioJump.focus();
      await page.keyboard.press('Enter');
      await page.waitForURL('**/#bio');
      await waitForSectionScroll(page);
      await page.waitForFunction(
        () => document.querySelector('.home-current-section')?.getAttribute('data-home-section') === 'bio',
      );
      for (const voice of voices) assert.equal(await voice.inputValue(), 'first', 'First person is the default voice');
      const software = page.locator('#bio #software');
      const music = page.locator('#bio #bio-music');
      const misc = page.locator('#bio #misc');
      const footnotes = page.locator('#thoughts + .home-bio-footnotes');
      assert.equal(await footnotes.count(), 1, 'Bio footnotes follow the last homepage section');
      assert.equal(await page.locator('#bio .home-bio-footnotes').count(), 0);
      assert.match(await software.innerText(), /I am currently VP, Platform & AI Engineering at Betterment/);
      assert.match(await software.innerText(), /I have a degree in Computer Science from Rutgers University/);
      assert.match(
        await software.locator(':scope > p').last().innerText(),
        /I am currently VP, Platform & AI Engineering/,
      );
      assert.match(await music.locator(':scope > p').last().innerText(), /I have a degree in Jazz Performance/);
      assert.match(await music.innerText(), /I am a piano player, keyboardist, vocalist, and multi-instrumentalist/);
      assert.match(
        await music.innerText(),
        /Jazz Performance \(piano\) from the Mason Gross School of the Arts at Rutgers University/,
      );
      assert.match(
        await misc.innerText(),
        /I live within striking distance of New York City with my wife, daughter, and dog/,
      );
      assert.match(
        await misc.locator(':scope > p').first().innerText(),
        /^I grew up as an oldest child in Delaware, the oldest state\./,
      );
      assert.equal(
        await misc.getByRole('link', { name: 'Delaware', exact: true }).getAttribute('href'),
        'https://delaware.gov/',
      );
      assert.match(await footnotes.innerText(), /Neither of us was pope at the time/);
      assert.doesNotMatch(await page.locator('.home-about-intro').innerText(), /Delaware|Rutgers|degrees|daughter/);
      assert.equal(
        await software.getByRole('link', { name: 'Betterment', exact: true }).getAttribute('href'),
        'https://www.betterment.com/',
      );
      assert.equal(
        await software.getByRole('link', { name: 'Rutgers University', exact: true }).getAttribute('href'),
        'https://www.rutgers.edu/',
      );
      assert.equal(
        await music.getByRole('link', { name: 'Mason Gross School of the Arts', exact: true }).getAttribute('href'),
        'https://www.masongross.rutgers.edu/',
      );
      assert.equal(
        await music.getByRole('link', { name: 'Rutgers University', exact: true }).getAttribute('href'),
        'https://www.rutgers.edu/',
      );
      for (const voice of voices) {
        const targetBounds = await voice.boundingBox();
        const phrase = voice.locator('../..');
        const voiceBounds = await phrase.boundingBox();
        const header = phrase.locator('..');
        const headerBounds = await header.boundingBox();
        const headingBounds = await header.getByRole('heading').boundingBox();
        assert.ok(targetBounds.width >= 44 && targetBounds.height >= 44, 'Bio select touch target is at least 44px');
        assert.ok(voiceBounds.width <= width - 16, 'Bio voice control fits the viewport');
        assert.ok(
          Math.abs(voiceBounds.x + voiceBounds.width - headerBounds.x - headerBounds.width) <= 1,
          'Bio voice is right justified',
        );
        if (width >= 375) {
          assert.ok(
            Math.abs(headingBounds.y + headingBounds.height / 2 - voiceBounds.y - voiceBounds.height / 2) <= 1,
            'Bio heading and voice select share one row on common phone widths',
          );
        }
      }
      const captureBios = async (voice) => {
        if (!output || ![320, 390, 1280].includes(width) || palette !== 'turquoise' || mode !== 'light') return;
        for (const [section, panel] of [
          ['software', software],
          ['music', music],
          ['misc', misc],
        ]) {
          if (!full && section !== 'software') continue;
          await panel.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
          await page.waitForFunction(
            () => document.querySelector('.home-current-section')?.getAttribute('data-home-section') === 'bio',
          );
          await page.mouse.move(0, 0);
          await screenshot(page, `home-bio-${section}-${voice}-${width}`, true);
        }
      };
      await captureBios('first');
      await voices[0].focus();
      await page.keyboard.press('ArrowDown');
      assert.ok((await voices[0].inputValue()) === 'third', 'ArrowDown switches only the software bio');
      assert.ok(
        (await voices[1].inputValue()) === 'first' && (await voices[2].inputValue()) === 'first',
        'Music and misc retain first person',
      );
      assert.match(await software.innerText(), /Chris is currently VP, Platform & AI Engineering at Betterment/);
      assert.match(await music.innerText(), /I am a piano player/);
      assert.match(await misc.innerText(), /I grew up as an oldest child/);
      await voices[1].selectOption('third');
      assert.ok(
        (await voices[0].inputValue()) === 'third' && (await voices[1].inputValue()) === 'third',
        'Music changes without affecting software',
      );
      assert.ok((await voices[2].inputValue()) === 'first', 'Misc is still first person');
      assert.match(await music.innerText(), /Chris is a piano player/);
      if (width === 390 && palette === 'turquoise' && mode === 'light') {
        await page.reload();
        await page.waitForFunction(
          () =>
            document.querySelector('select[name="bio-person-software"]')?.value === 'third' &&
            document.querySelector('select[name="bio-person-music"]')?.value === 'third' &&
            document.querySelector('select[name="bio-person-misc"]')?.value === 'first',
        );
        assert.match(await software.innerText(), /Chris is currently VP/);
        assert.match(await music.innerText(), /Chris is a piano player/);
        assert.match(await misc.innerText(), /I grew up as an oldest child/);
      }
      await voices[2].selectOption('third');
      for (const voice of voices) assert.equal(await voice.inputValue(), 'third', 'Each bio can use third person');
      assert.match(await software.innerText(), /Chris is currently VP, Platform & AI Engineering at Betterment/);
      assert.match(await software.innerText(), /He has a degree in Computer Science from Rutgers University/);
      assert.match(
        await software.locator(':scope > p').last().innerText(),
        /Chris is currently VP, Platform & AI Engineering/,
      );
      assert.match(await music.locator(':scope > p').last().innerText(), /He has a degree in Jazz Performance/);
      assert.match(
        await music.innerText(),
        /Chris is a piano player, keyboardist, vocalist, and multi-instrumentalist/,
      );
      assert.match(await music.innerText(), /Chris has performed at iconic venues/);
      assert.match(
        await misc.innerText(),
        /He lives within striking distance of New York City with his wife, daughter, and dog/,
      );
      assert.match(
        await misc.locator(':scope > p').first().innerText(),
        /^Chris grew up as an oldest child in Delaware, the oldest state\./,
      );
      assert.equal(
        await misc.getByRole('link', { name: 'Delaware', exact: true }).getAttribute('href'),
        'https://delaware.gov/',
      );
      assert.match(await footnotes.innerText(), /Neither of them was pope at the time/);
      assert.match(await page.locator('.home-about-intro').innerText(), /Engineering Leader\.\s+Musician\./);
      await assertNoOverflow(page, 'third-person bio', width);
      assert.deepEqual(
        await page.evaluate(() => JSON.parse(localStorage.getItem('@chrislopresto/website/bioPeople'))),
        { software: 'third', music: 'third', misc: 'third' },
      );
      await voices[2].blur();
      await captureBios('third');
      await voices[0].selectOption('first');
      assert.ok(
        (await voices[0].inputValue()) === 'first' &&
          (await voices[1].inputValue()) === 'third' &&
          (await voices[2].inputValue()) === 'third',
        'Software can independently return to first person',
      );
      await voices[1].selectOption('first');
      await voices[2].selectOption('first');
      for (const voice of voices) assert.equal(await voice.inputValue(), 'first', 'Select restores first person');
      assert.match(await footnotes.innerText(), /Neither of us was pope at the time/);
      if (width === 390 && palette === 'turquoise' && mode === 'light') {
        const reference = music.getByRole('link', { name: 'Footnote 1', exact: true });
        await reference.focus();
        await page.keyboard.press('Enter');
        await page.waitForURL('**/#bio-footnote-1');
        await page.waitForFunction(() => document.activeElement?.id === 'bio-footnote-1');
        assert.match(await footnotes.locator('#bio-footnote-1').innerText(), /Carnegie Hall/);
        const back = footnotes.getByRole('link', { name: 'Back to footnote 1 reference', exact: true });
        await back.focus();
        await page.keyboard.press('Enter');
        await page.waitForURL('**/#bio-footnote-reference-1');
        await page.waitForFunction(() => document.activeElement?.id === 'bio-footnote-reference-1');
      }
      assert.equal(await page.locator('main #design-system').count(), 0);
      await page.locator('#good-things a[href="/good-things"]').waitFor();
      await page.locator('#music a[href="/music"]').waitFor();
      await page.locator('#thoughts a[href="/thoughts"]').waitFor();
    }

    if (width === 390) {
      const menuButton = page.getByRole('button', { name: 'Open navigation menu' });
      await menuButton.click();
      const drawer = page.getByRole('dialog');
      await drawer.getByRole('link', { name: 'Music', exact: true }).waitFor();
      assert.equal(await drawer.locator('a[href="/#music"]').count(), 0);
      assert.equal(await drawer.locator('a[href="/music#gear"]').count(), 0);
      assert.equal(await drawer.getByRole('link', { name: 'Storybook', exact: true }).count(), 0);
      await drawer.getByRole('link', { name: 'Bluesky', exact: true }).waitFor();
      await appearanceDisclosure(drawer, true);
      await choose(page, drawer, 'Dark mode');
      await choose(page, drawer, 'Sage + Gold palette');
      await page.waitForFunction(
        () =>
          document.documentElement.dataset.colorMode === 'dark' && document.documentElement.dataset.palette === 'sage',
      );
      await screenshot(page, 'menu-390-sage-dark', true);
      await drawer.getByRole('button', { name: 'Close navigation menu' }).click();
      await drawer.waitFor({ state: 'hidden' });
      await appearanceDisclosure(footer, true);
      await choose(page, footer, 'Turquoise + Mint palette');
      await choose(page, footer, 'Light mode');
      await appearanceDisclosure(footer, false);
      await page.waitForFunction(
        () =>
          document.documentElement.dataset.palette === 'turquoise' &&
          document.documentElement.dataset.colorMode === 'light',
      );

      // Start with the sticky hamburger on a scrolled page. Closing cmdk
      // must restore scroll and a visible focus target, not a removed drawer button.
      await footer.scrollIntoViewIfNeeded();
      const scrollY = await page.evaluate(() => window.scrollY);
      assert.ok(scrollY > 100, 'Expected a scrolled page before drawer command search');
      await menuButton.click();
      await drawer.getByRole('button', { name: 'Search or run a command' }).click();
      const commandInput = page.getByPlaceholder('Type a command or search...');
      await commandInput.waitFor();
      await page.waitForFunction(
        () => document.activeElement?.getAttribute('placeholder') === 'Type a command or search...',
      );
      await commandInput.fill('Good Things');
      await page.getByRole('option', { name: 'Good Things', exact: true }).waitFor();
      await page.keyboard.press('Escape');
      await commandInput.waitFor({ state: 'hidden' });
      await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Open navigation menu');
      assert.ok(
        Math.abs((await page.evaluate(() => window.scrollY)) - scrollY) < 1,
        'Drawer command search changed page scroll',
      );
      console.log('Scrolled mobile drawer search restored focus and scroll after Escape.');

      await page.keyboard.press('Control+k');
      const search = page.getByPlaceholder('Type a command or search...');
      await search.fill('Teal + Pink');
      await page.getByRole('option', { name: 'Teal + Pink', exact: true }).click();
      await page.waitForFunction(() => document.documentElement.dataset.palette === 'teal');
      await page.reload();
      await page.waitForFunction(() => document.documentElement.dataset.palette === 'teal');
      await appearanceDisclosure(footer, true);
      await choose(page, footer, 'Turquoise + Mint palette');
      await appearanceDisclosure(footer, false);

      await page.goto(base + '/?bio=misc');
      await page.waitForURL('**/#misc');
      await page.locator('#bio #misc').getByRole('img', { name: 'Dot-matrix playing card' }).waitFor();
      await page.waitForFunction(
        () => document.querySelector('.home-current-section')?.getAttribute('data-home-section') === 'bio',
      );
      await page.goto(base + '/?bio=music');
      await page.waitForURL('**/#bio-music');
      await page
        .locator('#bio #bio-music')
        .getByRole('img', { name: 'Dot-matrix piano keyboard with musical notes' })
        .waitFor();
      await page.waitForFunction(
        () => document.querySelector('.home-current-section')?.getAttribute('data-home-section') === 'bio',
      );
      await scrollAsReader(page, page.locator('#music'));
      await page.waitForURL('**/#music');
      await page.waitForFunction(
        () => document.querySelector('.home-current-section')?.getAttribute('data-home-section') === 'music',
      );
      await page
        .getByRole('navigation', { name: 'Home sections' })
        .getByRole('link', { name: 'Bio', exact: true })
        .click();
      await page.waitForURL('**/#bio');
      await waitForSectionScroll(page);
      // Back/Forward is a history assertion; test manual scrolling separately
      // from a fresh deep link instead of racing history scroll restoration.
      await page.goBack();
      await page.waitForURL('**/#music');
      await page.goForward();
      await page.waitForURL('**/#bio');
      await page.reload();
      await checkLoaded(page);
      await page.waitForFunction(
        () =>
          window.scrollY > 100 &&
          document.querySelector('.home-current-section')?.getAttribute('data-home-section') === 'bio' &&
          !document.documentElement.dataset.sectionJump,
      );
      const viewport = page.viewportSize();
      await page.mouse.move(8, Math.floor(viewport.height / 2));
      const distance = await page.evaluate(() => window.scrollY + 100);
      await page.mouse.wheel(0, -Math.ceil(distance));
      await page.waitForFunction(
        () =>
          window.scrollY <= 1 && document.querySelector('.home-category-dock')?.getAttribute('aria-hidden') === 'true',
      );
      await page.waitForURL('**/');
    }
    console.log(
      `Appearance and bio graphics passed at ${width}px (${full ? 'full appearance matrix' : 'representative content and all three appearance shells'}).`,
    );

    await page.goto(base + '/good-things');
    await checkLoaded(page);
    await assertHeader(page, 'Good Things');
    await page.getByRole('heading', { name: 'Good Things', exact: true }).waitFor();
    await assertNoOverflow(page, '/good-things', width);
    const galleryTop = await page.locator('.things-gallery').evaluate((el) => el.getBoundingClientRect().top);
    assert.equal(await page.locator('.things-view-tools [role="status"]').count(), 1);
    for (const label of ['Mosaic', 'List']) {
      const box = await page.getByRole('button', { name: label, exact: true }).boundingBox();
      assert.ok(box && box.width >= 44 && box.height >= 44, `${label} remains a 44px touch target`);
    }
    if (width < 500) assert.ok(galleryTop < 510, `Gallery begins ${galleryTop}px down at ${width}px`);
    assert.equal((await page.locator('.things-gallery-item').count()) > 5, true);
    if (width === 390 || width === 1280) await screenshot(page, `good-things-${width}`, true);
    if (width === 390) {
      await page.getByRole('button', { name: 'Everyday', exact: true }).click();
      await page.waitForURL(/tags=everyday/);
      await page.waitForFunction(() => document.querySelectorAll('.things-gallery-item').length === 12);
      await assertNoOverflow(page, '/good-things?tags=everyday', width);
    }

    // Verify the Music experience uses the shared shell and preserves all
    // external player endpoints, without playing or retrieving media.
    await context.route(
      /^https:\/\/(www\.youtube-nocookie\.com|player\.vimeo\.com|open\.spotify\.com|embed\.music\.apple\.com|w\.soundcloud\.com)\//,
      (route) => {
        const host = new URL(route.request().url()).hostname;
        if (host === 'www.youtube-nocookie.com' || host === 'player.vimeo.com') {
          // A local test control verifies that the native frame is clickable without a site-level cover.
          return route.fulfill({
            contentType: 'text/html',
            body: '<!doctype html><style>html,body{margin:0;height:100%;background:#111;color:white}body{display:grid;place-items:center}</style><button onclick="this.textContent=&quot;Playing&quot;">Play</button>',
          });
        }
        if (host === 'open.spotify.com') {
          // Deliberately contrasting mock verifies the embed's rounded clipping
          // without loading any third-party music or player content.
          return route.fulfill({
            contentType: 'text/html',
            body: '<!doctype html><style>html,body{margin:0;height:100%;background:white}main{height:100%;border-radius:12px;background:#253b2d;color:white;display:grid;place-items:center;font:14px system-ui}</style><main>Spotify player · test mock</main>',
          });
        }
        return route.abort();
      },
    );
    await page.goto(base + '/music');
    await checkLoaded(page);
    await assertHeader(page, 'Music');
    await page.getByRole('heading', { name: 'Music', exact: true }).waitFor();
    if (width === 390) await assertShareMetadata(page, '/music', 'sharing/music-v4-turquoise.jpg');
    await page.locator('.site-global-header .brand-wordmark').waitFor();
    await page.locator('main .music-dot-art').first().waitFor();
    assert.equal(await page.locator('main').count(), 1, 'Music should use the shared main landmark');
    for (const section of ['Performances', 'Recordings', 'Gear', 'Technology', 'Background', 'Photos', 'Contact']) {
      await page.getByRole('heading', { name: section, exact: true }).waitFor();
    }
    const sectionNav = page.getByRole('navigation', { name: 'Music sections' });
    const currentSection = page.locator('.site-header-stack .music-current-section');
    assert.equal(await currentSection.isVisible(), false, 'Music has no overview dock');
    assert.equal(await page.locator('.site-global-header .music-page-title').innerText(), 'Music');
    const headerWidth = await page.locator('.site-global-header').evaluate((el) => [el.clientWidth, el.scrollWidth]);
    assert.ok(headerWidth[1] <= headerWidth[0] + 1, `Music header clips at ${width}px`);
    const sections = [
      ['Performances', 'performances'],
      ['Recordings', 'recordings'],
      ['Gear', 'gear'],
      ['Technology', 'technology'],
      ['Background', 'background'],
      ['Photos', 'photos'],
      ['Contact', 'contact'],
    ];
    assert.equal(await sectionNav.getByRole('link').count(), sections.length);
    await scrollAsReader(page, sectionNav, 'center');
    await currentSection.waitFor({ state: 'hidden' });
    for (const [label] of sections) {
      const mark = sectionNav.getByRole('link', { name: label, exact: true }).locator('.music-dot-art');
      await mark.waitFor();
      const markBounds = await mark.boundingBox();
      assert.ok(Math.abs(markBounds.width - 24.8) < 1, 'Category nav marks use compact dock size');
    }
    const musicHeading = page.getByRole('heading', { name: 'Recordings', exact: true });
    await page.evaluate(() => document.fonts.ready);
    assert.match(await musicHeading.evaluate((el) => getComputedStyle(el).fontFamily), /Space Grotesk/);
    assert.equal(await page.evaluate(() => document.fonts.check('700 28px "Space Grotesk"')), true);
    await assertScrollableCategoryNav(page, sectionNav, width);
    for (const [, id] of sections) {
      assert.equal(
        await page.locator(`#${id} .music-dot-art`).count(),
        1,
        `${id} must have one dot-matrix illustration`,
      );
    }
    assert.equal(await page.locator('#performances button[aria-label^="Play:"]').count(), 0);
    assert.equal(await page.locator('#performances iframe').count(), 9);
    const videoWidths = await page
      .locator('#performances .music-video > div')
      .evaluateAll((players) => players.map((player) => player.getBoundingClientRect().width));
    assert.ok(
      videoWidths.every((w) => w <= 481 && Math.abs(w - videoWidths[0]) < 1),
      `Video players must share a 480px maximum width: ${videoWidths}`,
    );
    assert.equal(await page.locator('#recordings button[aria-label^="Play:"]').count(), 0);
    assert.equal(await page.locator('#recordings iframe').count(), 7);
    assert.equal(await page.locator('#recordings .music-record-disc').count(), 7);
    const misterRogers = page
      .locator('#recordings .music-track-list > li')
      .filter({ hasText: 'Mister Rogers & Me (2010)' });
    assert.equal(await misterRogers.count(), 1);
    assert.doesNotMatch(await misterRogers.innerText(), /Won’t You Be|Anecdotally|Descent|Landed/);
    assert.equal(await page.locator('#recordings button[aria-label^="Close player:"]').count(), 0);
    assert.equal(await page.locator('#performances .music-timeline-event').count(), 9);
    // Source dates remain navigable without creating nested links in the timeline index.
    const letterman = page.locator('#performance-letterman');
    assert.equal(
      await letterman
        .getByRole('link', { name: 'May 10, 2011 · Source for Late Show with David Letterman' })
        .getAttribute('href'),
      'https://www.inquirer.com/philly/entertainment/20110510_TV_Today.html',
    );
    assert.equal(await page.locator('.music-timeline-index a a').count(), 0);
    const lenaLive = page.locator('#performance-lena-hall-54-below');
    assert.equal(await lenaLive.locator('time').getAttribute('datetime'), '2015-12-05');
    assert.match(await lenaLive.innerText(), /Lena Hall — Somebody/);
    assert.equal(await lenaLive.getByRole('link', { name: 'Watch on YouTube' }).count(), 0);
    assert.equal(await lenaLive.locator('iframe').count(), 1);
    const caleb = page.locator('#performance-caleb-hawley');
    assert.equal(await caleb.locator('time').getAttribute('datetime'), '2011-03-06');
    assert.match(await caleb.innerText(), /Highline Ballroom.*New York City/s);
    assert.equal(await caleb.getByRole('link', { name: 'Watch on YouTube' }).count(), 0);
    assert.equal(
      await caleb.getByRole('link', { name: 'Read more' }).getAttribute('href'),
      'https://www.gigtheshow.com/fullshows',
    );
    assert.doesNotMatch(await caleb.innerText(), /Keyboards \/ vocals/i);
    assert.equal(await caleb.locator('iframe').count(), 1);
    const foreverYoung = page.locator('#recording-forever-young');
    assert.match(await foreverYoung.innerText(), /You’ve Got a Friend/);
    assert.equal(
      await foreverYoung.locator('iframe').getAttribute('src'),
      'https://open.spotify.com/embed/album/0azw2EOZjPXnt5WUrqWV6I',
    );
    assert.match(await foreverYoung.innerText(), /Chris LoPresto delivered a transcendent piano performance/);
    assert.equal(
      await foreverYoung.locator('cite:has(+ .pull-quote) a').getAttribute('href'),
      'https://www.benjaminwagner.com/2010/09/29/forever-young-benjamin-wagner/',
    );
    const hallCoverage = page.locator('#lena-hall-photo-coverage');
    assert.match(await hallCoverage.innerText(), /Stephen Sorokoff/);
    assert.equal(await hallCoverage.locator('.music-source-links a').count(), 3);
    assert.equal(await hallCoverage.locator('img').count(), 0, 'Original publisher photographs are linked, not copied');

    assert.equal(await page.locator('#performance-cbs-morning').count(), 0);
    assert.equal(await page.locator('#performance-x-factor iframe[title="X Factor / US Season 1"]').count(), 1);
    assert.equal(await page.locator('#performance-x-factor .music-performance-stills').count(), 0);
    assert.equal(await page.locator('#photos img[src*="chris-lopresto-x-factor"]').count(), 1);
    const timelineIndex = page.locator('.music-timeline-index');
    for (const [id, label] of [
      ['lena-hall-54-below', 'Lena Hall · Feinstein’s/54 Below'],
      ['caleb-hawley', 'GIG with Caleb Hawley'],
      ['letterman', 'Late Show with David Letterman'],
      ['kimmel', 'Jimmy Kimmel Live!'],
      ['rockwood', 'Hugo · Rockwood Music Hall'],
      ['mekong', 'Hugo · Music video shoot'],
      ['stephanie-white', 'Session - Rockwood Music Hall'],
    ]) {
      assert.equal(await timelineIndex.locator(`a[href="#performance-${id}"] span`).innerText(), label);
    }
    assert.doesNotMatch(await timelineIndex.innerText(), /broadcast|episode date|residency/i);
    assert.equal(await page.locator('#performance-mtv-asia time').getAttribute('datetime'), '2010-09-04');
    assert.equal(await page.locator('#performance-mekong time').getAttribute('datetime'), '2010');
    assert.equal(await page.locator('#performance-stephanie-white time').getAttribute('datetime'), '2010-08');
    assert.deepEqual(
      await page
        .locator('.music-hero-credential span')
        .evaluateAll((elements) => elements.map((el) => getComputedStyle(el).whiteSpace)),
      ['nowrap', 'nowrap'],
    );
    for (const id of ['mtv-asia']) {
      const still = page.locator(`#performance-${id} .music-performance-stills img`).first();
      await still.scrollIntoViewIfNeeded();
      const stillWidth = await still.evaluate((img) => img.getBoundingClientRect().width);
      assert.ok(Math.abs(stillWidth - videoWidths[0]) < 1, `${id} photo should match the performance video width`);
      await page.waitForFunction(
        (id) => document.querySelector(`#performance-${id} .music-performance-stills img`)?.naturalWidth > 0,
        id,
      );
    }

    assert.ok((await page.locator('#photos img').count()) >= 9, 'Original photo gallery preserved');
    assert.doesNotMatch(
      await page.locator('.music-page').innerText(),
      /CLP-0732|Side [AB]\b|On tape|On air|On record|Date unconfirmed|Also play|Genres/i,
    );
    const gearSection = page.locator('#gear');
    await gearSection.getByText('Guitar', { exact: true }).waitFor();
    assert.equal(await gearSection.getByRole('heading', { name: 'Technology' }).count(), 0);
    assert.equal(await gearSection.getByRole('heading', { name: 'Background' }).count(), 0);
    assert.equal(await page.locator('#technology .music-tech-list li').count(), 3);
    assert.ok(
      await page
        .locator('#technology .music-tech-list li')
        .evaluateAll((items) => items.every((item) => getComputedStyle(item).borderTopWidth === '0px')),
      'Technology notes have no dividing rules',
    );
    assert.equal(await page.locator('#background .music-degrees li').count(), 2);
    assert.equal(await page.locator('#technology [data-dot-icon="mixer"]').count(), 1);
    assert.equal(await page.locator('#background [data-dot-icon="graduation"]').count(), 1);
    const gearRoster = gearSection.locator('.music-gear-roster');
    // The GearRoster component test covers inventory and link integrity.
    // Built-route coverage here concerns the rendered layout.
    const gearGroups = gearRoster.locator('.music-gear-group');
    const gearGroupCount = await gearGroups.count();
    assert.ok(gearGroupCount > 0);
    assert.equal(await gearRoster.locator('.music-gear-art').count(), gearGroupCount);
    await assertNoOverflow(page, '/music#gear', width);
    assert.equal(await gearSection.getByText('Assorted iPad synths', { exact: true }).count(), 0);
    for (const [label, id] of sections) {
      const jump = sectionNav.getByRole('link', { name: label, exact: true });
      assert.equal(await jump.getAttribute('href'), `#${id}`);
      await jump.focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(`**/music#${id}`);
      await waitForSectionScroll(page);
      await page.waitForFunction((sectionId) => {
        const header = document.querySelector('.site-header-stack');
        const section = document.getElementById(sectionId);
        if (!header || !section) return false;
        const headerBox = header.getBoundingClientRect();
        const sectionBox = section.getBoundingClientRect();
        return sectionBox.top >= headerBox.bottom - 2 && sectionBox.top < window.innerHeight;
      }, id);
      await page.waitForFunction(
        (sectionId) =>
          document.querySelector('.site-header-stack .music-current-section')?.getAttribute('data-music-section') ===
          sectionId,
        id,
      );
      assert.equal(await currentSection.locator('.music-current-section-label').innerText(), label);
      await assertBreadcrumb(page, [['Music', '/music']], label);
      const primary = await page.locator('.site-global-header').boundingBox();
      const dock = await page.locator('.music-section-dock').boundingBox();
      assert.ok(primary && dock && dock.y >= primary.y + primary.height - 1, 'Category dock sits below Music header');
      const dockMark = await currentSection.locator('.music-dot-art').boundingBox();
      const mark = await jump.locator('.music-dot-art').boundingBox();
      assert.ok(Math.abs(mark.width - dockMark.width) < 1, 'Category nav and dock artwork sizes agree');
      assert.equal(await page.locator('.site-global-header .music-page-title').innerText(), 'Music');
      await assertNoOverflow(page, `/music#${id}`, width);
      if (id === 'performances') {
        const timeline = page.locator('.music-timeline-event');
        assert.ok((await page.locator('.music-timeline-event time').count()) >= 3);
        assert.equal(await timeline.count(), 9);
        const a = await timeline.nth(0).boundingBox();
        const b = await timeline.nth(1).boundingBox();
        assert.ok(a && b && b.y > a.y + a.height - 1, 'Timeline entries must stack rather than tile');
        await scrollAsReader(page, timeline.nth(1));
        await page.waitForFunction(
          () => document.querySelectorAll('.music-timeline-event')[1]?.getAttribute('data-active') === 'true',
        );
      }
    }
    console.log(`Music section nav and five keyboard-accessible anchors passed at ${width}px.`);
    const musicFooter = page.locator('.site-bottom');
    await musicFooter.getByText('Thanks for swinging by.', { exact: true }).waitFor();
    await page.locator('#contact a[href^="mailto:"]').waitFor();
    await page.locator('#contact a[href^="tel:"]').waitFor();
    const triangle = page.getByRole('img', { name: /Dot-matrix gig triangle/ });
    await triangle.waitFor();
    await page.getByText('Humans only. Please no bots.', { exact: true }).waitFor();
    await triangle.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('[data-eq-visible="true"] .gig-eq-active') !== null);
    const eq = triangle.locator('.gig-eq-active').first();
    assert.equal(await eq.evaluate((el) => getComputedStyle(el).animationName), 'gig-eq-level');
    assert.equal(await eq.evaluate((el) => getComputedStyle(el).animationIterationCount), 'infinite');
    const pause = page.getByRole('button', { name: 'Pause animation' });
    assert.equal(await pause.innerText(), '', 'EQ control is icon-only');
    const pauseBounds = await pause.boundingBox();
    assert.ok(pauseBounds.width >= 43 && pauseBounds.height >= 43, 'EQ control retains touch target');
    await pause.focus();
    await page.keyboard.press('Space');
    const resume = page.getByRole('button', { name: 'Resume animation' });
    await resume.waitFor();
    const focusStyle = await resume.evaluate((el) => getComputedStyle(el).outlineStyle);
    assert.equal(focusStyle, 'solid', 'Keyboard activation retains a visible focus ring');
    assert.equal(await eq.evaluate((el) => getComputedStyle(el).animationPlayState), 'paused');
    if (width === 390 && output)
      await page.locator('.gig-eq').screenshot({ path: `${output}/gig-triangle-play-390.png`, animations: 'disabled' });
    await page.getByRole('button', { name: 'Resume animation' }).click();
    assert.equal(await eq.evaluate((el) => getComputedStyle(el).animationPlayState), 'running');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await eq.evaluate((el) => getComputedStyle(el).animationName), 'none');
    await pause.waitFor({ state: 'hidden' });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const musicMenu = page.getByRole('button', { name: 'Open navigation menu' });
    for (const [paletteName, modeName, palette, mode] of [
      ['Turquoise + Mint palette', 'Light mode', 'turquoise', 'light'],
      ['Turquoise + Mint palette', 'Dark mode', 'turquoise', 'dark'],
      ['Black + White palette', 'Dark mode', 'blackwhite', 'dark'],
    ]) {
      await appearanceDisclosure(musicFooter, true);
      await choose(page, musicFooter, paletteName);
      await choose(page, musicFooter, modeName);
      await appearanceDisclosure(musicFooter, false);
      await page.waitForFunction(
        ([p, m]) => document.documentElement.dataset.palette === p && document.documentElement.dataset.colorMode === m,
        [palette, mode],
      );
      await assertNoOverflow(page, '/music', width);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForFunction(
        () => document.querySelector('.music-section-dock')?.getAttribute('aria-hidden') === 'true',
      );
      if (width === 390 || width === 1280)
        await screenshot(page, `music-${width}-${palette}-${mode}`, palette === 'turquoise' && mode === 'light');
      const beforeMusic = await geometry(page, '.site-global-header .brand-wordmark-art');
      await musicMenu.click();
      const musicDrawer = page.getByRole('dialog');
      await musicDrawer.locator('a[href="/music"]').waitFor();
      await waitForDrawerEntrance(page);
      assert.equal(
        await musicDrawer
          .locator('.site-menu-header .music-current-section, .site-menu-header .music-page-title')
          .count(),
        0,
      );
      for (const [, id] of sections) await musicDrawer.locator(`a[href="/music#${id}"]`).waitFor();
      assert.equal(await musicDrawer.locator('a[href="/music"]').getAttribute('aria-current'), 'page');
      assert.equal(await musicDrawer.locator('a[href="/#bio"]').count(), 0);
      if (width === 390 || width === 1280)
        await screenshot(page, `music-menu-${width}-${palette}-${mode}`, palette === 'turquoise' && mode === 'light');
      await appearanceDisclosure(musicDrawer, true);
      assert.equal(
        await musicDrawer.getByRole('button', { name: modeName, exact: true }).getAttribute('aria-pressed'),
        'true',
      );
      assert.equal(
        await musicDrawer.getByRole('button', { name: paletteName, exact: true }).getAttribute('aria-pressed'),
        'true',
      );
      assertStable(
        beforeMusic,
        await geometry(page, '.site-global-header .brand-wordmark-art'),
        `Music drawer ${width}px`,
      );
      if (width < 768) {
        assertStable(
          beforeMusic,
          await geometry(page, '.site-menu-header .brand-wordmark-art'),
          `Music drawer wordmark ${width}px`,
        );
      }
      await musicDrawer.getByRole('button', { name: 'Close navigation menu' }).click();
      await musicDrawer.waitFor({ state: 'hidden' });
      assertStable(
        beforeMusic,
        await geometry(page, '.site-global-header .brand-wordmark-art'),
        `Music drawer closed ${width}px`,
      );
    }
    if (width === 390 || width === 1280) {
      // Every section's keyboard anchor was tested above. Repeat manual scroll
      // landings on two representative sections on pushes, all sections nightly.
      for (const [, id] of full ? sections : sections.filter(([, id]) => id === 'gear' || id === 'photos')) {
        await scrollAsReader(page, page.locator(`#${id}`));
        await page.waitForURL(`**/music#${id}`);
        await waitForSectionScroll(page);
        await page.waitForFunction(
          (id) => document.querySelector('.music-current-section')?.getAttribute('data-music-section') === id,
          id,
        );
        await screenshot(page, `music-${id}-${width}`, true);
      }
      await scrollAsReader(page, misterRogers, 'center');
      await page.waitForURL('**/music#recordings');
      await screenshot(page, `music-mister-rogers-${width}`, true);
      for (const [target, name, section] of [
        [lenaLive, 'lena-hall-54-below', 'performances'],
        [caleb, 'caleb-hawley', 'performances'],
        [foreverYoung, 'forever-young', 'recordings'],
        [hallCoverage, 'lena-hall-photo-coverage', 'photos'],
      ]) {
        await scrollAsReader(page, target);
        await page.waitForFunction(
          (id) => document.querySelector('.music-current-section')?.getAttribute('data-music-section') === id,
          section,
        );
        await screenshot(page, `music-${name}-${width}`, true);
      }
    }
    const service = page.getByRole('switch', { name: 'Streaming service: Spotify or Apple Music' });
    await service.waitFor();
    assert.equal(await service.getAttribute('aria-checked'), 'false');
    const recordingTitle = 'Lena Hall — Somebody';
    let player = page.locator(`#recordings iframe[title="${recordingTitle}"]`);
    assert.match(await player.getAttribute('src'), /^https:\/\/open\.spotify\.com\/embed\//);
    assert.equal(await player.getAttribute('height'), '152');
    const spotifyFrame = await player.evaluate((el) => ({
      width: el.getBoundingClientRect().width,
      border: getComputedStyle(el).borderWidth,
      radius: getComputedStyle(el).borderRadius,
      overflow: getComputedStyle(el).overflow,
    }));
    assert.ok(spotifyFrame.width > 200);
    assert.equal(spotifyFrame.border, '0px');
    assert.equal(spotifyFrame.radius, '12px');
    assert.ok(['hidden', 'clip'].includes(spotifyFrame.overflow), 'Spotify frame must clip to its radius');
    await service.click();
    assert.equal(await service.getAttribute('aria-checked'), 'true');
    player = page.locator(`#recordings iframe[title="${recordingTitle}"]`);
    assert.match(await player.getAttribute('src'), /^https:\/\/embed\.music\.apple\.com\//);
    assert.equal(await player.getAttribute('height'), '175');
    const soundcloudTitle = 'Immediately';
    const soundcloudUrl = await page.locator(`iframe[title="${soundcloudTitle}"]`).getAttribute('src');
    assert.match(soundcloudUrl, /^https:\/\/w\.soundcloud\.com\//);
    assert.match(soundcloudUrl, /auto_play=false/);
    assert.equal(
      await foreverYoung.locator('iframe').getAttribute('src'),
      'https://embed.music.apple.com/us/album/395329016',
    );
    const performances = page.locator('#performances');
    for (const [title, id] of [
      ['Hugo — Bread and Butter · Live on Letterman', 'gHvJZNAp8m0'],
      ['X Factor / US Season 1', 'gygo52rk_n8'],
      ['Lena Hall — Somebody', '9UvB1X_ku4w'],
      ['GIG with Caleb Hawley — Full Out', 'inBNf_YfmSM'],
    ]) {
      assert.equal(
        await performances.locator(`iframe[title="${title}"]`).getAttribute('src'),
        `https://www.youtube-nocookie.com/embed/${id}?playsinline=1`,
      );
    }
    if (width === 390) {
      const player = performances.frameLocator('iframe[title="Hugo — Bread and Butter · Live on Letterman"]');
      await player.getByRole('button', { name: 'Play', exact: true }).click();
      await player.getByRole('button', { name: 'Playing', exact: true }).waitFor();
    }
    await assertNoOverflow(page, '/music video players', width);
    console.log(`Music route, shared shell, three appearances and native media player URLs passed at ${width}px.`);
    await page.goto(base + '/music#gear');
    const gearBreadcrumb = await assertBreadcrumb(page, [['Music', '/music']], 'Gear');
    await gearBreadcrumb.getByRole('link', { name: 'Music', exact: true }).click();
    await page.waitForURL(base + '/music');
    await page.waitForFunction(() => window.scrollY === 0);
    await gearBreadcrumb.waitFor({ state: 'hidden' });
    await page.goto(base + '/music#gear');
    await assertBreadcrumb(page, [['Music', '/music']], 'Gear');
    await page.getByRole('link', { name: 'Chris LoPresto, home', exact: true }).click();
    await page.waitForURL(base + '/');
    await assertHeader(page, 'Home');

    await page.goto(base + '/thoughts');
    await checkLoaded(page);
    await page.getByRole('heading', { name: 'Thoughts', exact: true }).waitFor();
    await assertHeader(page, 'Thoughts');
    assert.equal(await page.locator('.thoughts-current-section').isVisible(), false, 'Thoughts has no overview dock');
    assert.equal(await page.getByRole('navigation', { name: 'Thoughts sections' }).count(), 0);
    await page.locator('#articles a[href="/thoughts/tap-to-play"]').waitFor();
    await page.locator('#talks .talk-entry').first().waitFor();
    await assertNoOverflow(page, '/thoughts', width);
    if (width === 390 || width === 1280) await screenshot(page, `thoughts-${width}`, true);
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await page.getByRole('dialog').waitFor();
    assert.equal(await page.getByRole('dialog').locator('a[href="/thoughts#articles"]').count(), 1);
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await page.goto(base + '/thoughts#articles');
    await page.locator('#articles a[href="/thoughts/tap-to-play"]').click();
    await page.getByRole('heading', { name: 'Tap to play', exact: true }).waitFor();
    const highlightToggle = page.getByRole('switch', { name: 'Explore equipment' });
    assert.equal(await highlightToggle.getAttribute('aria-checked'), 'true');
    const photoStage = page.locator('.stereo-stage');
    const tour = page.locator('.stereo-tour');
    const marker = (name) => photoStage.getByRole('button', { name, exact: true }).locator('.stereo-marker');
    const assertAnchored = (name) =>
      page.waitForFunction((name) => {
        const anchor = [...document.querySelectorAll('.stereo-pin')].find(
          (pin) => pin.getAttribute('aria-label') === name,
        );
        const panel = document.querySelector('.stereo-detail-positioner[data-open]');
        if (!anchor || !panel) return false;
        const a = anchor.getBoundingClientRect();
        const p = panel.getBoundingClientRect();
        const side = panel.getAttribute('data-side');
        const horizontal = side === 'left' || side === 'right';
        const gap = {
          right: p.left - a.right,
          left: a.left - p.right,
          top: a.top - p.bottom,
          bottom: p.top - a.bottom,
        }[side];
        const overlap = horizontal
          ? Math.min(a.bottom, p.bottom) - Math.max(a.top, p.top)
          : Math.min(a.right, p.right) - Math.max(a.left, p.left);
        return (
          Math.abs(gap - 8) < 3 &&
          overlap > 0 &&
          p.width >= Math.min(336, innerWidth - 24) - 2 &&
          p.left >= -1 &&
          p.right <= innerWidth + 1 &&
          p.top >= -1 &&
          p.bottom <= innerHeight + 1
        );
      }, name);
    const assertProduct = async (name, brand, productUrl) => {
      const detail = page.locator('.stereo-detail-popup');
      await detail.getByRole('heading', { name, exact: true }).waitFor();
      const logo = detail.getByRole('img', { name: `${brand} logo`, exact: true });
      await logo.evaluate((image) => image.decode());
      const productLink = detail.locator('.stereo-product-link');
      assert.equal(await productLink.getAttribute('href'), productUrl);
      assert.equal(await detail.locator('.stereo-detail-heading img').count(), 0);
      const geometry = await logo.evaluate((image) => {
        const bounds = image.getBoundingClientRect();
        const description = image.closest('.stereo-detail').querySelector('p').getBoundingClientRect();
        const link = image.parentElement.querySelector('a').getBoundingClientRect();
        return {
          width: bounds.width,
          height: bounds.height,
          afterDescription: bounds.top >= description.bottom - 1,
          beforeLink: bounds.bottom <= link.top + 1,
          aligned: Math.abs(bounds.left - link.left) <= 1,
        };
      });
      assert.ok(geometry.width > 0 && geometry.width <= 60.1);
      assert.ok(geometry.height > 0 && geometry.height <= 20.1);
      assert.ok(geometry.afterDescription && geometry.beforeLink && geometry.aligned);
    };
    const fullColor = () =>
      page.waitForFunction(() => {
        const image = document.querySelector('.stereo-panorama');
        const style = getComputedStyle(image);
        return image.complete && image.naturalWidth > 0 && style.filter === 'none' && style.opacity === '1';
      });
    await fullColor();
    assert.equal(await photoStage.getAttribute('data-equipment-focused'), 'false');
    assert.equal(await photoStage.locator('.stereo-pin').count(), 5);
    assert.equal(await photoStage.locator('.stereo-marker-label').count(), 5);
    assert.equal(await photoStage.locator('.stereo-outline').count(), 0);
    assert.equal(await tour.locator('.stereo-key').count(), 0, 'No duplicate gear controls');
    const photoBounds = await photoStage.boundingBox();
    const toggleBounds = await highlightToggle.boundingBox();
    assert.ok(toggleBounds.y > photoBounds.y + photoBounds.height, 'Toggle is beneath the image');
    const gearColors = await photoStage
      .locator('.stereo-gear-circle')
      .evaluateAll((circles) =>
        circles.map((circle) => [circle.textContent.trim(), getComputedStyle(circle).backgroundColor]),
      );
    assert.deepEqual(
      gearColors.map(([number]) => number),
      ['1', '2', '3', '4', '4'],
    );
    assert.equal(new Set(gearColors.map(([, color]) => color)).size, 4);
    const overlapping = await photoStage.locator('.stereo-marker').evaluateAll((markers) =>
      markers.flatMap((marker, index) => {
        const a = marker.getBoundingClientRect();
        return markers
          .slice(index + 1)
          .filter((other) => {
            const b = other.getBoundingClientRect();
            return (
              Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
              Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
            );
          })
          .map((other) => [marker.textContent.trim(), other.textContent.trim()]);
      }),
    );
    assert.deepEqual(overlapping, [], 'On-image labels must not collide');
    const tabIndexes = await photoStage.locator('.stereo-pin').evaluateAll((pins) => pins.map((pin) => pin.tabIndex));
    assert.deepEqual(tabIndexes, [0, 0, 0, 0, 0], 'On-image equipment controls are keyboard accessible');
    await page.mouse.move(0, 0);
    if (output && (width === 390 || width === 1280)) {
      await page.waitForFunction(
        () =>
          !CSS.supports('selector(:active-view-transition)') ||
          !document.documentElement.matches(':active-view-transition'),
      );
      await tour.screenshot({ path: `${output}/equipment-preview-${width}.png` });
    }
    const cardsTop = () =>
      page.locator('.stereo-cards').evaluate((element) => element.getBoundingClientRect().top + scrollY);
    const originalCardsTop = await cardsTop();
    await highlightToggle.click();
    assert.equal(await highlightToggle.getAttribute('aria-checked'), 'false');
    assert.equal(await photoStage.locator('.stereo-pin').count(), 0);
    await fullColor();
    assert.ok(Math.abs((await cardsTop()) - originalCardsTop) < 1);
    await highlightToggle.click();
    assert.equal(await highlightToggle.getAttribute('aria-checked'), 'true');
    assert.equal(await photoStage.locator('.stereo-pin').count(), 5);
    await fullColor();
    assert.ok(Math.abs((await cardsTop()) - originalCardsTop) < 1);

    await marker('NFC reader').click();
    await assertProduct('NFC reader', 'ACS', 'https://www.acs.com.hk/en/products/575/');
    await assertAnchored('NFC reader');
    assert.equal(await photoStage.getAttribute('data-equipment-focused'), 'true');
    assert.equal(await photoStage.locator('.stereo-equipment-overlay clipPath path').count(), 1);
    assert.ok(Math.abs((await cardsTop()) - originalCardsTop) < 1);
    await page.keyboard.press('Escape');
    await page.locator('.stereo-detail-popup').waitFor({ state: 'hidden' });
    await fullColor();

    await marker('Raspberry Pi').click();
    await assertProduct('Raspberry Pi', 'Raspberry Pi', 'https://www.raspberrypi.com/products/raspberry-pi-5/');
    await assertAnchored('Raspberry Pi');
    if (output && (width === 390 || width === 1280)) {
      await page.locator('.stereo-detail-popup').screenshot({ path: `${output}/equipment-pi-${width}.png` });
    }
    await page.getByRole('button', { name: 'Close equipment details' }).click();
    await page.locator('.stereo-detail-popup').waitFor({ state: 'hidden' });
    await fullColor();

    const ampControl = photoStage.getByRole('button', { name: 'WiiM Amp', exact: true });
    await ampControl.press('Enter');
    await assertProduct('WiiM Amp', 'WiiM', 'https://www.wiimhome.com/wiimamp/');
    await assertAnchored('WiiM Amp');
    assert.equal(await ampControl.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('.stereo-outline[data-selected="true"]').count(), 1);
    assert.equal(await page.locator('.stereo-closeup-background').count(), 1);
    await page.waitForFunction(() => {
      const panorama = document.querySelector('.stereo-panorama');
      const background = document.querySelector('.stereo-closeup-background');
      const subject = document.querySelector('.stereo-closeup-subject');
      if (!panorama || !background || !subject) return false;
      const panoramaStyle = getComputedStyle(panorama);
      const backgroundStyle = getComputedStyle(background);
      const subjectStyle = getComputedStyle(subject);
      return (
        panoramaStyle.filter === backgroundStyle.filter &&
        backgroundStyle.filter !== 'none' &&
        Math.abs(Number(backgroundStyle.opacity) - Number(panoramaStyle.opacity)) < 0.001 &&
        subjectStyle.filter === 'none' &&
        subjectStyle.opacity === '1'
      );
    });
    assert.ok(Math.abs((await cardsTop()) - originalCardsTop) < 1);
    if (output && (width === 390 || width === 1280)) {
      await page.locator('.stereo-detail-popup').screenshot({ path: `${output}/equipment-amp-${width}.png` });
    }
    await page.getByRole('button', { name: 'Close equipment details' }).click();
    await page.locator('.stereo-detail-popup').waitFor({ state: 'hidden' });
    await fullColor();

    await marker('Speakers: Left speaker').click();
    await assertProduct(
      'Speakers',
      'Mirage',
      'https://radique.com/product/mirage-omnisat-os-1pb-1-omnipolar-satellite-made-in-canada-2/',
    );
    assert.equal(await page.locator('.stereo-pin[aria-pressed="true"]').count(), 2);
    assert.equal(await page.locator('.stereo-outline[data-selected="true"]').count(), 2);
    assert.equal(await photoStage.locator('.stereo-equipment-overlay clipPath path').count(), 2);
    assert.equal(await page.locator('.stereo-closeup-background').count(), 2);
    await assertAnchored('Speakers: Left speaker');
    assert.ok(Math.abs((await cardsTop()) - originalCardsTop) < 1);
    if (output && (width === 390 || width === 1280)) {
      await page.locator('.stereo-detail-popup').screenshot({ path: `${output}/equipment-speakers-${width}.png` });
    }
    await page.getByRole('button', { name: 'Close equipment details' }).click();
    await page.locator('.stereo-detail-popup').waitFor({ state: 'hidden' });
    await fullColor();
    await marker('Speakers: Right speaker').click();
    await assertProduct(
      'Speakers',
      'Mirage',
      'https://radique.com/product/mirage-omnisat-os-1pb-1-omnipolar-satellite-made-in-canada-2/',
    );
    await assertAnchored('Speakers: Right speaker');
    if (width === 390) {
      // Keep the same popup open through desktop, narrow phone, and original viewport.
      for (const viewport of [
        { width: 1280, height: 900 },
        { width: 320, height: 844 },
        { width: 390, height: 844 },
      ]) {
        await page.setViewportSize(viewport);
        await assertAnchored('Speakers: Right speaker');
        assert.equal(await photoStage.locator('.stereo-pin[aria-pressed="true"]').count(), 2);
        assert.ok(await page.getByRole('heading', { name: 'Speakers', exact: true }).isVisible());
      }
    }
    await page.getByRole('button', { name: 'Close equipment details' }).click();
    await page.locator('.stereo-detail-popup').waitFor({ state: 'hidden' });
    await fullColor();
    assert.ok(Math.abs((await cardsTop()) - originalCardsTop) < 1);
    await assertNoOverflow(page, '/thoughts/tap-to-play equipment', width);
    const gallery = page.getByRole('region', { name: 'Music card photos' });
    await gallery.waitFor();
    assert.equal(await gallery.locator('.site-gallery-thumbnail').count(), 3);
    assert.equal(await gallery.locator('.site-gallery-photo img').count(), 1);
    const galleryPhoto = gallery.locator('.site-gallery-photo img');
    await galleryPhoto.evaluate((image) => image.decode());
    assert.match(await galleryPhoto.getAttribute('src'), /cards-albums/);
    const galleryBounds = await gallery.locator('.site-gallery-photo').boundingBox();
    await gallery.getByRole('button', { name: 'Next photo' }).click();
    assert.match(await galleryPhoto.getAttribute('src'), /cards-tracks/);
    await gallery.getByRole('button', { name: 'Show photo 3: The collection', exact: true }).click();
    assert.match(await galleryPhoto.getAttribute('src'), /cards-collection/);
    await gallery.getByRole('button', { name: 'Next photo' }).click();
    assert.match(await galleryPhoto.getAttribute('src'), /cards-albums/);
    await gallery.getByRole('button', { name: 'Previous photo' }).press('Enter');
    assert.match(await galleryPhoto.getAttribute('src'), /cards-collection/);
    const finalGalleryBounds = await gallery.locator('.site-gallery-photo').boundingBox();
    assert.equal(finalGalleryBounds.width, galleryBounds.width, 'Gallery width stays stable');
    assert.equal(finalGalleryBounds.height, galleryBounds.height, 'Gallery height stays stable');
    await gallery.getByRole('button', { name: 'Show photo 1: Albums', exact: true }).click();
    await galleryPhoto.evaluate((image) => image.decode());
    await page.mouse.move(0, 0);
    if (output && (width === 390 || width === 1280)) {
      await gallery.screenshot({ path: `${output}/music-card-gallery-${width}.png` });
    }
    const shopping = page.getByRole('region', { name: 'Shopping list' });
    assert.equal(await shopping.locator('li').count(), 9);
    assert.equal(await shopping.locator('li a[href^="https://"]').count(), 9);
    assert.ok(await shopping.getByRole('link', { name: 'Black NTAG215 NFC cards at Amazon', exact: true }).count());
    assert.ok(
      await shopping.getByRole('link', { name: 'Mirage OmniSat OS 1PB-1 at Radique (used)', exact: true }).count(),
    );
    await assertNoOverflow(page, '/thoughts/tap-to-play gallery and shopping list', width);
    if (output && (width === 390 || width === 1280)) {
      await shopping.screenshot({ path: `${output}/music-shopping-list-${width}.png` });
    }
    const flow = page.locator('.stereo-diagrams');
    for (const node of ['card', 'reader', 'pi', 'service', 'database', 'music', 'amp', 'speakers']) {
      assert.equal(await flow.locator(`[data-flow-node="${node}"]`).count(), 1);
      assert.equal(await flow.locator(`[data-flow-node="${node}"]:visible`).count(), 1);
    }
    assert.equal(await flow.getByRole('heading', { name: 'How it works', exact: true }).count(), 1);
    assert.equal(await flow.locator('[data-flow-node="card"]').innerText(), 'Music Card\nNFC');
    assert.equal(await flow.getByRole('heading', { name: 'What happens on a tap' }).count(), 1);
    assert.equal(await flow.locator('[data-assistant-logo="music-assistant"]').count(), 1);
    assert.equal(await flow.locator('.flow-icon').count(), 8);
    const apiArrow = flow.locator('.flow-arrow-selection');
    assert.equal(await apiArrow.innerText(), 'Play API\nmedia item +\nmusic source +\nmusic player');
    assert.equal(
      await apiArrow.getByRole('link', { name: 'Play API' }).getAttribute('href'),
      'https://www.music-assistant.io/api/',
    );
    assert.equal(await flow.locator('[data-flow-node="service"]').innerText(), 'Card service\nFinds the media item');
    assert.equal(
      await flow.locator('[data-flow-node="database"]').innerText(),
      'Card database\nID → media item (album, track, or playlist)',
    );
    const apiGeometry = await apiArrow.evaluate((arrow) => {
      const link = arrow.querySelector('a');
      const terms = [...arrow.querySelectorAll('small > span')];
      const arrowRect = arrow.getBoundingClientRect();
      const termRects = terms.map((term) => term.getBoundingClientRect());
      return {
        smaller: parseFloat(getComputedStyle(link).fontSize) < parseFloat(getComputedStyle(terms[0]).fontSize),
        lines: termRects.every(
          (rect, index) => rect.top >= (index ? termRects[index - 1].bottom : link.getBoundingClientRect().bottom) - 1,
        ),
        contained: termRects.every((rect) => rect.top >= arrowRect.top - 1 && rect.bottom <= arrowRect.bottom + 1),
      };
    });
    assert.ok(apiGeometry.smaller && apiGeometry.lines && apiGeometry.contained);
    const logos = await flow
      .locator('.flow-provider-logo')
      .evaluateAll((icons) => icons.map((icon) => icon.getBoundingClientRect().left));
    assert.ok(Math.abs(logos[0] - logos[1]) < 1, 'Music source logos share a left edge');
    assert.equal(await flow.getByText('Queues playback', { exact: true }).count(), 1);
    assert.equal(await flow.locator('[data-flow-node="speakers"]').innerText(), 'Speakers');
    const pi = await flow.locator('[data-flow-node="pi"]').boundingBox();
    const software = await flow.locator('.flow-software').boundingBox();
    const connectorVisible = await flow.locator('.flow-expansion-top').isVisible();
    if (connectorVisible) {
      assert.ok(software.x > pi.x + pi.width, 'Software expands to the right of the Pi');
    } else {
      assert.ok(software.y >= pi.y + pi.height - 1, 'Software is immediately below the Pi');
      assert.ok(Math.abs(software.x - pi.x) < 1, 'Pi and software share an inline enclosure');
    }
    if (width === 390 || width === 1280) {
      assert.equal(await flow.locator('.flow-arrow-line').count(), 5);
      assert.equal(await flow.locator('.flow-signal-toggle').count(), 1);
      assert.equal(await flow.locator('.flow-provider-links .flow-branch-line').count(), 2);
      assert.equal(await flow.locator('.flow-database-link .flow-branch-line').count(), 2);
      assert.equal(await flow.locator('.flow-provider-logo').count(), 2);
      const request = flow.locator('.flow-provider-request');
      const response = flow.locator('.flow-provider-return');
      const music = await flow.locator('[data-flow-node="music"]').boundingBox();
      const providers = await flow.locator('.flow-providers').boundingBox();
      const branch = await request.boundingBox();
      assert.ok(branch.x >= music.x + music.width - 1 && branch.x + branch.width <= providers.x + 1);
      assert.ok((await response.boundingBox()).y > branch.y, 'Distinct outgoing and returning tracks');
      const databaseRequest = flow.locator('.flow-database-request');
      const databaseReturn = flow.locator('.flow-database-return');
      assert.ok((await databaseReturn.boundingBox()).y > (await databaseRequest.boundingBox()).y);
      const toggle = flow.locator('.flow-signal-toggle');
      if (await toggle.isVisible()) {
        assert.equal(await toggle.innerText(), '');
        const toggleBounds = await toggle.boundingBox();
        assert.ok(toggleBounds.width >= 43 && toggleBounds.height >= 43);
        await toggle.click();
        assert.equal(await flow.getAttribute('data-signal-active'), 'false');
        await toggle.click();
        await page.waitForFunction(() => document.querySelector('.stereo-diagrams').dataset.signalActive === 'true');
        assert.equal(
          await request.evaluate((line) => getComputedStyle(line, '::before').animationIterationCount),
          'infinite',
        );
        assert.equal(await response.evaluate((line) => getComputedStyle(line).transform), 'matrix(-1, 0, 0, -1, 0, 0)');
        assert.equal(
          await databaseReturn.evaluate((line) => getComputedStyle(line).transform),
          'matrix(-1, 0, 0, -1, 0, 0)',
        );
      }
      if (output) await flow.screenshot({ path: `${output}/tap-flow-${width}.png`, animations: 'disabled' });
    }
    await assertNoOverflow(page, '/thoughts/tap-to-play', width);
    if (width === 390 || width === 1280) {
      const comparison = flow;
      const signalToggle = comparison.locator('.flow-signal-toggle');
      if (await signalToggle.isVisible()) {
        await signalToggle.click();
        const frame = (node) =>
          comparison.evaluate((diagram, nodeName) => {
            const animations = diagram
              .getAnimations({ subtree: true })
              .filter((animation) => animation instanceof CSSAnimation);
            const target = animations.find((animation) => animation.animationName.endsWith(`-art-${nodeName}`));
            if (!target) throw new Error(`Missing synchronized animation for ${nodeName}`);
            const frames = target.effect.getKeyframes();
            // The second and third interior frames bracket the first fully lit hold.
            const milliseconds =
              (target.effect.getComputedTiming().duration * (frames[2].offset + frames[3].offset)) / 2;
            for (const animation of animations) animation.currentTime = milliseconds;
            const style = (selector) => getComputedStyle(diagram.querySelector(selector));
            const probe = document.createElement('span');
            probe.style.color = 'var(--site-accent)';
            diagram.append(probe);
            const accent = getComputedStyle(probe).color;
            probe.remove();
            return {
              database: style('[data-flow-node="database"] .flow-icon').color === accent,
              pi: style('[data-flow-node="pi"] .flow-icon').color === accent,
              amp: style('[data-flow-node="amp"] .flow-icon').color === accent,
              providers: style('.flow-provider-logo').color === accent,
              speakers: style('[data-flow-node="speakers"] .flow-icon').color === accent,
              speakerWeight: parseFloat(style('[data-flow-node="speakers"] .flow-icon').strokeWidth),
              soundWaveOpacity: Math.max(
                ...[...diagram.querySelectorAll('.flow-sound-wave')].map((wave) =>
                  Number(getComputedStyle(wave).opacity),
                ),
              ),
              softwareBorder: style('.flow-software').borderLeftColor,
              piBorder: style('[data-flow-node="pi"]').borderTopColor,
              softwareBackground: style('.flow-software').backgroundColor,
              piBackground: style('[data-flow-node="pi"]').backgroundColor,
              softwareWidth: diagram.querySelector('.flow-software').getBoundingClientRect().width,
              softwareHeight: diagram.querySelector('.flow-software').getBoundingClientRect().height,
              databaseOutline: style('[data-flow-node="database"]').outlineStyle,
              duration: target.effect.getComputedTiming().duration,
              hold: target.effect.getComputedTiming().duration * (frames[3].offset - frames[2].offset),
            };
          }, node);
        const idle = await frame('card');
        assert.equal(idle.soundWaveOpacity, 0);
        const database = await frame('database');
        assert.equal(database.database, true);
        assert.equal(database.pi, true);
        assert.equal(database.databaseOutline, 'none');
        assert.notEqual(database.softwareBorder, idle.softwareBorder, 'Software enclosure lights up');
        assert.notEqual(database.piBorder, idle.piBorder, 'Pi hardware frame lights up');
        assert.equal(database.softwareWidth, idle.softwareWidth, 'No layout shift while highlighting');
        assert.equal(database.softwareHeight, idle.softwareHeight, 'No layout shift while highlighting');
        assert.notEqual(
          database.softwareBackground,
          idle.softwareBackground,
          'Software enclosure receives the accent wash',
        );
        assert.notEqual(database.piBackground, idle.piBackground, 'Pi hardware receives the accent wash');
        if (output) await comparison.screenshot({ path: `${output}/tap-context-active-${width}.png` });
        const providers = await frame('providers');
        assert.equal(providers.providers, true);
        assert.equal(providers.pi, true);
        assert.equal(
          providers.softwareBorder,
          database.softwareBorder,
          'Enclosure stays lit during music source lookup',
        );
        assert.equal(providers.piBorder, database.piBorder);
        assert.equal(providers.softwareBackground, database.softwareBackground);
        assert.equal(providers.piBackground, database.piBackground);
        const amp = await frame('amp');
        assert.equal(amp.amp, true);
        assert.ok(amp.hold >= 700, 'Amplifier is visibly held rather than flashed');
        assert.equal(amp.soundWaveOpacity, 0);
        const speakers = await frame('speakers');
        assert.equal(speakers.speakers, true);
        assert.ok(speakers.soundWaveOpacity > 0, 'Sound waves radiate during the speaker hold');
        assert.equal(speakers.pi, false);
        assert.ok(speakers.hold >= 1200, 'Speakers receive a deliberate final hold');
        assert.equal(amp.softwareBorder, idle.softwareBorder, 'Software enclosure fades before the amp is active');
        assert.equal(amp.piBorder, idle.piBorder, 'Pi enclosure fades before the amp is active');
        assert.equal(speakers.softwareBorder, idle.softwareBorder);
        assert.equal(speakers.piBorder, idle.piBorder);
        assert.equal(amp.softwareBackground, idle.softwareBackground);
        assert.equal(amp.piBackground, idle.piBackground);
        assert.ok(speakers.speakerWeight > 0);
        const travel = await comparison.evaluate((diagram) => {
          const animations = diagram
            .getAnimations({ subtree: true })
            .filter((animation) => animation instanceof CSSAnimation);
          const animation = animations.find((entry) => /-provider-request-x$/.test(entry.animationName));
          const frames = animation.effect.getKeyframes();
          const duration = animation.effect.getComputedTiming().duration;
          const milliseconds = (duration * (frames[2].offset + frames[3].offset)) / 2;
          for (const item of animations) item.currentTime = milliseconds;
          const style = getComputedStyle(diagram.querySelector('.flow-provider-request'), '::before');
          return { opacity: Number(style.opacity), duration: duration * (frames[4].offset - frames[1].offset) };
        });
        assert.equal(travel.opacity, 1);
        assert.ok(travel.duration < 600, 'Travel is quicker than the destination hold');
        if (output) {
          await frame('speakers');
          await comparison.screenshot({ path: `${output}/tap-context-speakers-${width}.png` });
        }
        await assertNoOverflow(page, '/thoughts/tap-to-play', width);
      }
    }
    await page.goto(base + '/thoughts#talks');
    await assertBreadcrumb(page, [['Thoughts', '/thoughts']], 'Talks');
    await page.goto(base + '/thoughts/hot-swapping-our-rails-front-end-in-secret');
    await page.getByRole('heading', { name: 'Hot Swapping Our Rails Front End in Secret', exact: true }).waitFor();
    await assertHeader(page, 'Thoughts');
    const talkBreadcrumb = await assertBreadcrumb(
      page,
      [
        ['Thoughts', '/thoughts'],
        ['Talks', '/thoughts#talks'],
      ],
      'Hot Swapping Our Rails Front End in Secret',
      'page',
    );
    await assertNoOverflow(page, '/thoughts/...', width);
    if (width === 390 || width === 1280) await screenshot(page, `talk-breadcrumb-${width}`, true);
    await page.goto(base + '/thoughts/hot-swapping-our-rails-front-end-in-secret/transcript');
    const transcriptBreadcrumb = await assertBreadcrumb(
      page,
      [
        ['Thoughts', '/thoughts'],
        ['Talks', '/thoughts#talks'],
        ['Hot Swapping Our Rails Front End in Secret', '/thoughts/hot-swapping-our-rails-front-end-in-secret'],
      ],
      'Transcript',
      'page',
    );
    await assertNoOverflow(page, '/thoughts/.../transcript', width);
    if (width < 500) {
      const visibleLabels = await transcriptBreadcrumb.evaluate((nav) => {
        const labels = [...nav.querySelectorAll('a span, [aria-current] .site-current-category-label')];
        return labels
          .filter((label) => getComputedStyle(label).display !== 'none')
          .map((label) => label.textContent.trim());
      });
      assert.deepEqual(visibleLabels, ['RailsConf ’18', 'Transcript']);
      const current = await transcriptBreadcrumb.locator('[aria-current]').boundingBox();
      const nav = await transcriptBreadcrumb.boundingBox();
      assert.ok(current.x + current.width <= nav.x + nav.width + 1, 'Transcript remains visible');
    }
    if (width === 320 || width === 390 || width === 1280)
      await screenshot(page, `transcript-breadcrumb-${width}`, true);
    await transcriptBreadcrumb
      .getByRole('link', { name: 'Hot Swapping Our Rails Front End in Secret', exact: true })
      .click();
    await page.waitForURL('**/thoughts/hot-swapping-our-rails-front-end-in-secret');
    await assertBreadcrumb(
      page,
      [
        ['Thoughts', '/thoughts'],
        ['Talks', '/thoughts#talks'],
      ],
      'Hot Swapping Our Rails Front End in Secret',
      'page',
    );
    await talkBreadcrumb.getByRole('link', { name: 'Talks', exact: true }).click();
    await page.waitForURL('**/thoughts#talks');
    await assertBreadcrumb(page, [['Thoughts', '/thoughts']], 'Talks');
    console.log(
      `Responsive Worker routes passed at ${width}px (header ${Math.round(headerHeight)}px; gallery y=${Math.round(galleryTop)}px).`,
    );
    await page.goto(base + '/contact');
    await checkLoaded(page);
    await assertHeader(page, 'Contact');
    await page.getByRole('heading', { name: 'Contact', exact: true }).waitFor();
    await page.locator('main a[href^="mailto:"]').waitFor();
    await page.locator('main a[href^="tel:"]').waitFor();
    const contactHtml = await (await page.request.get(base + '/contact')).text();
    assert.doesNotMatch(contactHtml, /href="(?:mailto:|tel:)/i, 'Contact links are assembled only after hydration');
    assert.equal(await page.locator('.contact-no-bots-icon').count(), 1);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://chrislopresto.com/contact');
    await assertNoOverflow(page, '/contact', width);
    if (width === 390 || width === 1280) {
      await screenshot(page, `contact-${width}`, true);
      await page.getByRole('button', { name: 'Open navigation menu' }).click();
      const contactDrawer = page.getByRole('dialog');
      await contactDrawer.locator('a[href="/contact"]').waitFor();
      const drawerHome = contactDrawer.locator('.site-menu-header a[href="/"]');
      await drawerHome.click();
      await page.waitForURL('**/');
      await contactDrawer.waitFor({ state: 'hidden' });
      await assertHeader(page, 'Home');
      await page.keyboard.press('Control+k');
      const contactSearch = page.getByPlaceholder('Type a command or search...');
      await contactSearch.fill('Contact');
      await page.getByRole('option', { name: 'Contact', exact: true }).click();
      await page.waitForURL('**/contact');
      await assertHeader(page, 'Contact');
      await page.goto(base + '/design-system');
      await checkLoaded(page);
      await assertHeader(page, 'Design system');
      await page.getByRole('heading', { name: 'Typography roles', exact: true }).waitFor();
      await page.locator('.system-role-samples').scrollIntoViewIfNeeded();
      assert.match(
        await page.locator('.system-brand-example').evaluate((el) => getComputedStyle(el).fontFamily),
        /Marvin Visions Big/,
      );
      assert.match(
        await page.locator('.system-role-samples .section-type').evaluate((el) => getComputedStyle(el).fontFamily),
        /Space Grotesk/,
      );
      await assertNoOverflow(page, '/design-system', width);
      await screenshot(page, `system-type-${width}`, true);
      await page.goto(base + '/storybook/iframe.html?id=foundations-system-scales--docs&viewMode=docs');
      await page.getByRole('heading', { name: 'Typography roles', exact: true }).waitFor();
      await page.locator('.system-role-samples').scrollIntoViewIfNeeded();
      assert.match(
        await page.locator('.system-role-samples .section-type').evaluate((el) => getComputedStyle(el).fontFamily),
        /Space Grotesk/,
      );
      await screenshot(page, `storybook-type-${width}`, true);
    }
    await context.close();
  }

  if (shared) await runSharedChecks();
} finally {
  await browser.close();
}

async function runSharedChecks() {
  // Art direction for the Music hero must remain readable from the narrowest
  // phone to a wide desktop and switch to the panoramic asset only when docked
  // desktop composition has enough room. Save a focused set of review images.
  const heroViewports = [
    [320, 640],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ];
  for (const [width, height] of full ? heroViewports : heroViewports.filter(([width]) => width !== 1024)) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: 'light' });
    await context.route(
      /^https:\/\/(www\.youtube-nocookie\.com|player\.vimeo\.com|open\.spotify\.com|embed\.music\.apple\.com|w\.soundcloud\.com)\//,
      (route) => route.abort(),
    );
    const page = await context.newPage();
    await page.goto(base + '/music');
    await checkLoaded(page);
    const hero = page.locator('.music-hero');
    assert.doesNotMatch(await hero.innerText(), /Piano, synths|Rock, jazz/);
    assert.equal(await hero.locator('h1').evaluate((el) => el.getBoundingClientRect().width), 1);
    const image = page.locator('.music-stage-portrait img');
    await page.waitForFunction(() => document.querySelector('.music-stage-portrait img')?.naturalWidth > 0);
    assert.match(
      await image.evaluate((el) => el.currentSrc),
      width >= 900 ? /music-stage-panorama-/ : /music-stage-muted-cropped-/,
    );
    await assertNoOverflow(page, '/music hero', width);
    const photo = await geometry(page, '.music-stage-portrait');
    const copy = await geometry(page, '.music-hero-copy');
    if (width >= 900) {
      assert.ok(copy.x + copy.width <= photo.x + photo.width * 0.4, 'Intro stays in the panorama’s negative space');
      assert.ok(copy.y >= photo.y && copy.y + copy.height <= photo.y + photo.height, 'Intro fits inside photograph');
    } else if (width < 768) {
      assert.ok(copy.y + copy.height <= photo.y, 'Mobile text and image must not overlap');
    } else {
      assert.ok(copy.x + copy.width <= photo.x, 'Tablet text and image must not overlap');
    }
    await screenshot(page, `music-hero-${width}x${height}`, width === 390 || width === 1440);
    console.log(`Music hero art direction passed at ${width}×${height}.`);
    if ((full ? [320, 390, 768, 1440] : [390, 1440]).includes(width)) {
      await page.goto(base + '/music#gear');
      const gearSection = page.locator('#gear');
      const thumbnails = gearSection.locator('.music-gear-thumbnail img');
      const thumbnailCount = await thumbnails.count();
      assert.ok(thumbnailCount > 0);
      assert.equal(thumbnailCount, await gearSection.locator('.music-gear-instrument').count());
      await thumbnails.evaluateAll(async (images) => {
        for (const image of images) image.loading = 'eager';
        await Promise.all(images.map((image) => image.decode()));
      });
      assert.ok(
        await thumbnails.evaluateAll((images) =>
          images.every((image) => image.naturalWidth > 0 && Math.max(image.naturalWidth, image.naturalHeight) <= 420),
        ),
      );
      assert.ok(
        await gearSection.locator('.music-gear-roster').evaluate((roster) => {
          const rows = [...roster.querySelectorAll('.music-gear-instrument')].map((row) => row.getBoundingClientRect());
          return rows.every((row, index) => index === 0 || row.top >= rows[index - 1].bottom - 1);
        }),
        'Gear must remain a single stacked list at every width',
      );
      assert.ok(
        await gearSection.locator('.music-gear-thumbnail').evaluateAll((mounts) =>
          mounts.every((mount) => {
            const style = getComputedStyle(mount);
            return (
              style.backgroundColor === 'rgba(0, 0, 0, 0)' &&
              style.boxShadow === 'none' &&
              style.borderTopWidth === '0px'
            );
          }),
        ),
        'Gear art should not have rectangular mounts',
      );
      await assertNoOverflow(page, '/music gear', width);
      if (output)
        await gearSection.screenshot({ path: `${output}/music-gear-${width}x${height}.png`, animations: 'disabled' });
      if (width === 390 || width === 1440) {
        // Check actual masks and filters; never test animation timing.
        const mount = gearSection.locator('.music-gear-thumbnail');
        const maskFits = (pseudo) =>
          mount.evaluateAll(
            (elements, pseudo) =>
              elements.every((element) => {
                const image = element.querySelector('img');
                const style = getComputedStyle(element, pseudo);
                return (
                  style.maskImage.includes(image.getAttribute('src')) &&
                  style.maskSize === 'contain' &&
                  style.maskRepeat === 'no-repeat' &&
                  style.pointerEvents === 'none'
                );
              }),
            pseudo,
          );
        const palettes =
          width === 390
            ? full
              ? ['blackwhite', 'turquoise', 'teal', 'sage']
              : ['blackwhite', 'turquoise']
            : ['blackwhite'];
        for (const mode of ['dark', 'light']) {
          for (const palette of palettes) {
            await page.evaluate(
              ({ palette, mode }) => {
                document.documentElement.dataset.colorMode = mode;
                document.documentElement.dataset.palette = palette;
              },
              { palette, mode },
            );
            const basename = `music-gear-${palette}-${mode}-${width}`;
            const filter = await thumbnails.first().evaluate((image) => getComputedStyle(image).filter);
            assert.match(filter, /grayscale/);
            assert.equal(filter.includes('brightness'), mode === 'dark');
            if (palette === 'blackwhite') {
              assert.equal(
                await mount.first().evaluate((element) => getComputedStyle(element, '::before').content),
                'none',
              );
              assert.match(filter, /grayscale\(0\.84\)/);
            } else {
              assert.ok(await maskFits('::before'), 'Color plate follows actual instrument contour');
              assert.equal(
                await mount.first().evaluate((element) => getComputedStyle(element, '::before').mixBlendMode),
                'color',
              );
            }
            if (mode === 'dark') {
              assert.ok(await maskFits('::after'), 'Reverse screen follows actual instrument contour');
              assert.match(
                await mount.first().evaluate((element) => getComputedStyle(element, '::after').backgroundImage),
                /radial-gradient/,
              );
            } else {
              assert.equal(
                await mount.first().evaluate((element) => getComputedStyle(element, '::after').content),
                'none',
              );
            }
            const representative =
              (palette === 'blackwhite' && mode === 'dark') ||
              (width === 390 && palette === 'turquoise' && mode === 'light');
            if (output && (full || representative)) {
              if (full && width === 390 && (palette === 'blackwhite' || palette === 'turquoise')) {
                // Compare with the earlier approved screen (same alpha,
                // registration and dark dots, before the shared color plate).
                const baseline = await page.addStyleTag({
                  content: `
                  .music-gear-thumbnail { --gear-color-filter: saturate(1) !important; }
                  .music-gear-thumbnail::before { content: none !important; }
                `,
                });
                await gearSection.screenshot({ path: `${output}/${basename}-before.png`, animations: 'disabled' });
                await baseline.evaluate((style) => style.remove());
              }
              await gearSection.screenshot({ path: `${output}/${basename}.png`, animations: 'disabled' });
            }
          }
        }
      }
      console.log(`Music gear ${thumbnailCount} optimized, linked thumbnails passed at ${width}×${height}.`);
    }
    await context.close();
  }
  const motionContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  await motionContext.route(
    /^https:\/\/(www\.youtube-nocookie\.com|player\.vimeo\.com|open\.spotify\.com|embed\.music\.apple\.com|w\.soundcloud\.com)\//,
    (route) => route.abort(),
  );
  const motionPage = await motionContext.newPage();
  await motionPage.goto(base + '/music');
  await checkLoaded(motionPage);
  const keyboardLight = motionPage.locator('.music-keyboard-light').first();
  const equalizer = motionPage.locator('.gig-eq-active').first();
  const animation = (locator) => locator.evaluate((el) => getComputedStyle(el).animationName);
  const waitForMotion = (motion) =>
    motionPage.waitForFunction((value) => document.documentElement.dataset.motion === value, motion);
  await waitForMotion('reduced');
  assert.equal(await animation(keyboardLight), 'none');
  assert.equal(await animation(equalizer), 'none');
  await motionPage.getByRole('button', { name: 'Open navigation menu' }).click();
  const motionDrawer = motionPage.getByRole('dialog');
  assert.equal(
    await motionDrawer.evaluate((el) => getComputedStyle(el).transitionDuration),
    '0s',
    'OS-reduced mode suppresses drawer entrance',
  );
  await appearanceDisclosure(motionDrawer, true);
  const motionGroup = motionDrawer.getByRole('group', { name: 'Motion preference' });
  assert.equal(
    await motionGroup.getByRole('button', { name: 'Match system motion preference' }).getAttribute('aria-pressed'),
    'true',
  );
  await motionGroup.scrollIntoViewIfNeeded();
  await screenshot(motionPage, 'motion-settings-drawer-390', true);
  await choose(motionPage, motionGroup, 'Motion on');
  await waitForMotion('on');
  await motionDrawer.getByRole('button', { name: 'Close navigation menu' }).click();
  assert.notEqual(await animation(keyboardLight), 'none');
  assert.notEqual(await animation(equalizer), 'none');
  assert.equal(await keyboardLight.evaluate((el) => getComputedStyle(el).animationIterationCount), 'infinite');
  await motionPage.getByRole('button', { name: 'Open navigation menu' }).click();
  await motionDrawer.waitFor();
  await waitForDrawerEntrance(motionPage);
  assert.ok(await motionDrawer.isVisible(), 'Drawer opens with user-enabled motion');
  await motionDrawer.getByRole('button', { name: 'Close navigation menu' }).click();
  await motionDrawer.waitFor({ state: 'hidden' });

  await motionPage.reload();
  await waitForMotion('on');
  assert.notEqual(await animation(keyboardLight), 'none');
  const motionFooter = motionPage.locator('footer');
  await appearanceDisclosure(motionFooter, true);
  const footerMotionGroup = motionFooter.getByRole('group', { name: 'Motion preference' });
  assert.equal(await footerMotionGroup.getByRole('button', { name: 'Motion on' }).getAttribute('aria-pressed'), 'true');
  await choose(motionPage, footerMotionGroup, 'Reduced motion');
  await waitForMotion('reduced');
  await motionPage.emulateMedia({ reducedMotion: 'no-preference' });
  assert.equal(await animation(keyboardLight), 'none');
  assert.equal(await animation(equalizer), 'none');
  await motionPage.keyboard.press('Control+k');
  await motionPage.getByPlaceholder('Type a command or search...').fill('System motion');
  await motionPage.getByRole('option', { name: 'System motion', exact: true }).click();
  await waitForMotion('on');
  await motionPage.emulateMedia({ reducedMotion: 'reduce' });
  await waitForMotion('reduced');
  assert.equal(await animation(keyboardLight), 'none');
  console.log('Motion preferences passed: drawer, footer, command palette, reload, OS changes and override.');

  // Verify the raised disc button in every palette and both appearance modes.
  await appearanceDisclosure(motionFooter, true);
  await choose(motionPage, motionFooter, 'Motion on');
  await waitForMotion('on');
  await appearanceDisclosure(motionFooter, false);

  // Verify the palette token actually paints the wordmark and gig button.
  // Full runs exercise all eight combinations, critical runs cover both modes
  // of a colored palette and the special monochrome treatment.
  const wordmarkAppearances = [
    ['Teal + Pink palette', 'Light mode', 'teal', 'light', 'rgb(167, 62, 114)'],
    ['Teal + Pink palette', 'Dark mode', 'teal', 'dark', 'rgb(238, 139, 182)'],
    ['Turquoise + Mint palette', 'Light mode', 'turquoise', 'light', 'rgb(8, 125, 120)'],
    ['Turquoise + Mint palette', 'Dark mode', 'turquoise', 'dark', 'rgb(48, 198, 196)'],
    ['Sage + Gold palette', 'Light mode', 'sage', 'light', 'rgb(146, 105, 11)'],
    ['Sage + Gold palette', 'Dark mode', 'sage', 'dark', 'rgb(230, 179, 65)'],
    ['Black + White palette', 'Light mode', 'blackwhite', 'light', 'rgb(215, 95, 28)'],
    ['Black + White palette', 'Dark mode', 'blackwhite', 'dark', 'rgb(251, 118, 40)'],
  ];
  for (const [label, modeLabel, palette, mode, expected] of wordmarkAppearances.filter(
    ([, , palette]) => full || palette === 'turquoise' || palette === 'blackwhite',
  )) {
    await appearanceDisclosure(motionFooter, true);
    await choose(motionPage, motionFooter, label);
    await choose(motionPage, motionFooter, modeLabel);
    await motionPage.waitForFunction(
      ([p, m]) => document.documentElement.dataset.palette === p && document.documentElement.dataset.colorMode === m,
      [palette, mode],
    );
    const header = motionPage.locator('.site-global-header');
    await motionPage.waitForFunction(
      (color) =>
        getComputedStyle(document.querySelector('.site-global-header .brand-wordmark-disc')).backgroundColor === color,
      expected,
    );
    await appearanceDisclosure(motionFooter, false);
    await motionPage.evaluate(() => window.scrollTo(0, 0));
    const capture =
      full || (palette === 'turquoise' && mode === 'light') || (palette === 'blackwhite' && mode === 'dark');
    if (output && capture) await header.screenshot({ path: `${output}/wordmark-palette-${palette}-${mode}.png` });
    const disc = motionPage.getByRole('button', { name: 'Pause animation' });
    await disc.scrollIntoViewIfNeeded();
    await motionPage.mouse.move(0, 0);
    const discStyle = await disc.evaluate((el) => {
      const style = getComputedStyle(el);
      const luminance = (rgb) => {
        const channels = rgb
          .match(/[\d.]+/g)
          .slice(0, 3)
          .map((n) => Number(n) / 255);
        const linear = channels.map((n) => (n <= 0.04045 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4)));
        return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
      };
      const luminances = [style.backgroundColor, style.color].map(luminance).sort((a, b) => a - b);
      return {
        contrast: (luminances[1] + 0.05) / (luminances[0] + 0.05),
        background: style.backgroundColor,
        shadow: style.boxShadow,
        width: el.getBoundingClientRect().width,
        height: el.getBoundingClientRect().height,
      };
    });
    assert.equal(discStyle.background, 'rgb(251, 118, 40)');
    assert.ok(discStyle.contrast >= 4.5, `Play/pause glyph contrast in ${palette} ${mode}`);
    assert.match(discStyle.shadow, /rgb\(48, 198, 196\)/);
    assert.match(discStyle.shadow, /rgb\(238, 139, 182\)/);
    assert.match(discStyle.shadow, /rgb\(230, 179, 65\)/);
    assert.ok(discStyle.width >= 43 && discStyle.height >= 43);
    if (output && capture)
      await motionPage.locator('.gig-eq').screenshot({
        path: `${output}/gig-triangle-pause-${palette}-${mode}.png`,
        animations: 'disabled',
      });
  }
  console.log(
    `${full ? 'All eight' : 'Four representative'} palette-specific wordmark colors and gig controls passed.`,
  );

  // Observe native, router-coordinated view transitions rather than live
  // DOM opacity or timing-dependent animation calls.
  await motionPage.evaluate(() => {
    window.__sitePageTransitions = [];
    const original = document.startViewTransition;
    assertNative();
    function assertNative() {
      if (typeof original !== 'function') throw new Error('Chromium must support same-document view transitions');
    }
    document.startViewTransition = function (...args) {
      const event = { from: location.pathname, ready: false, finished: false };
      window.__sitePageTransitions.push(event);
      const transition = original.apply(this, args);
      transition.ready.then(
        () => {
          event.ready = true;
          event.to = location.pathname;
          event.scroll = window.scrollY;
        },
        () => {
          event.skipped = true;
        },
      );
      transition.finished.then(
        () => {
          event.finished = true;
        },
        () => {
          event.finished = true;
        },
      );
      return transition;
    };
  });
  const transitionEvents = () => motionPage.evaluate(() => window.__sitePageTransitions);
  async function openSettledDrawer() {
    await motionPage.getByRole('button', { name: 'Open navigation menu' }).click();
    await motionDrawer.waitFor();
    await motionPage.waitForFunction(() => {
      const drawer = document.querySelector('.site-menu-popup');
      if (!drawer) return false;
      const rect = drawer.getBoundingClientRect();
      return Math.abs(rect.right - innerWidth) <= 1 && getComputedStyle(drawer).opacity === '1';
    });
  }
  async function assertDrawerDestination(to) {
    assert.equal(await motionPage.locator('.site-global-header [data-page-id]').getAttribute('data-page-id'), to);
    assert.ok(!(await motionDrawer.isVisible()), 'Drawer closes after navigation');
    assert.equal(await motionPage.locator('#main-content').evaluate((el) => getComputedStyle(el).opacity), '1');
  }
  async function assertDirectDestination(to, eventCount) {
    await motionPage.waitForFunction(
      (count) => window.__sitePageTransitions.length === count && window.__sitePageTransitions.at(-1).finished,
      eventCount,
    );
    const event = (await transitionEvents()).at(-1);
    assert.equal(event.ready, true, 'Native snapshot compositor was ready');
    assert.equal(event.to, to === 'home' ? '/' : '/' + to, 'Snapshot is of committed destination');
    assert.equal(event.scroll, 0, 'Destination scroll is restored before new snapshot');
    assert.equal(await motionPage.locator('#main-content').evaluate((el) => getComputedStyle(el).opacity), '1');
  }
  async function navigateFromPalette(label, path) {
    await motionPage.keyboard.press('Control+k');
    await motionPage.getByPlaceholder('Type a command or search...').fill(label);
    await motionPage.getByRole('option', { name: label, exact: true }).click();
    await motionPage.waitForURL(base + path);
    await assertHeader(motionPage, label);
  }
  await appearanceDisclosure(motionFooter, true);
  await choose(motionPage, motionFooter, 'Match system motion preference');
  await waitForMotion('reduced');
  await appearanceDisclosure(motionFooter, false);
  await navigateFromPalette('Contact', '/contact');
  assert.deepEqual(await transitionEvents(), [], 'System-reduced motion skips route animation');
  await appearanceDisclosure(motionFooter, true);
  await choose(motionPage, motionFooter, 'Motion on');
  await waitForMotion('on');
  await appearanceDisclosure(motionFooter, false);
  await motionPage.keyboard.press('Control+k');
  await motionPage.getByPlaceholder('Type a command or search...').waitFor();
  await motionPage.keyboard.press('Escape');
  await motionPage.getByPlaceholder('Type a command or search...').waitFor({ state: 'hidden' });
  await openSettledDrawer();
  await motionDrawer.getByRole('button', { name: 'Close navigation menu' }).click();
  await motionDrawer.waitFor({ state: 'hidden' });
  await openSettledDrawer();
  await motionDrawer.locator('a[href="/music"]').scrollIntoViewIfNeeded();
  await motionDrawer.locator('a[href="/music"]').click();
  await motionPage.waitForURL(base + '/music');
  await assertHeader(motionPage, 'Music');
  await motionDrawer.waitFor({ state: 'hidden' });
  await assertDrawerDestination('music');
  assert.deepEqual(await transitionEvents(), [], 'Menu selection uses one coordinated reveal');
  await motionPage.waitForFunction(() => window.scrollY === 0);
  const motionCategory = motionPage.getByRole('navigation', { name: 'Music sections' });
  async function assertSectionLanding(hash) {
    await motionPage.waitForURL(`**/music${hash}`);
    await waitForSectionScroll(motionPage);
    const landing = await motionPage.evaluate((hash) => {
      const target = document.querySelector(hash);
      const margin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const remaining = document.documentElement.scrollHeight - innerHeight - window.scrollY;
      return { top: target.getBoundingClientRect().top, margin, remaining, height: innerHeight };
    }, hash);
    assert.ok(
      Math.abs(landing.top - landing.margin) < 45 ||
        (landing.remaining < 5 && landing.top < landing.height && landing.top >= 0),
      'Correct section landing: ' + JSON.stringify(landing),
    );
  }
  const gearLink = motionCategory.getByRole('link', { name: 'Gear', exact: true });
  await gearLink.scrollIntoViewIfNeeded();
  await gearLink.click();
  await assertSectionLanding('#gear');
  await assertBreadcrumb(motionPage, [['Music', '/music']], 'Gear');
  await motionPage.getByRole('button', { name: 'Open navigation menu' }).click();
  await motionDrawer.getByRole('link', { name: 'Performances', exact: true }).scrollIntoViewIfNeeded();
  await motionDrawer.getByRole('link', { name: 'Performances', exact: true }).click();
  await assertSectionLanding('#performances');
  await assertBreadcrumb(motionPage, [['Music', '/music']], 'Performances');
  await motionPage.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Music' }).click();
  await motionPage.waitForURL(base + '/music');
  await motionPage.waitForFunction(() => window.scrollY === 0 && !document.documentElement.dataset.sectionJump);
  assert.equal((await transitionEvents()).length, 0, 'Hash jumps never trigger the page transition');

  // The header wordmark and a real link from the Home body must also enter
  // smoothly, without the menu path's reveal or a blank paint.
  await motionPage.locator('.site-global-header .site-home-link').click();
  await motionPage.waitForURL(base + '/');
  await assertHeader(motionPage, 'Home');
  await assertDirectDestination('home', 1);
  const bodyLink = motionPage.locator('main').getByRole('link', { name: 'Explore Music', exact: true });
  await bodyLink.scrollIntoViewIfNeeded();
  await bodyLink.click();
  await motionPage.waitForURL(base + '/music');
  await assertHeader(motionPage, 'Music');
  await assertDirectDestination('music', 2);
  await motionPage.waitForFunction(() => window.scrollY === 0);

  await appearanceDisclosure(motionFooter, true);
  await choose(motionPage, motionFooter, 'Reduced motion');
  await waitForMotion('reduced');
  await motionPage.emulateMedia({ reducedMotion: 'no-preference' });
  await appearanceDisclosure(motionFooter, false);
  await motionPage.getByRole('button', { name: 'Open navigation menu' }).click();
  await motionDrawer.getByRole('link', { name: 'Gear', exact: true }).click();
  await motionPage.waitForURL('**/music#gear');
  await assertBreadcrumb(motionPage, [['Music', '/music']], 'Gear');
  assert.equal(await motionPage.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
  assert.equal(await motionPage.evaluate(() => document.documentElement.dataset.sectionJump), undefined);
  await navigateFromPalette('Contact', '/contact');
  assert.equal((await transitionEvents()).length, 2, 'Explicit Reduced overrides OS animation preference');
  await appearanceDisclosure(motionFooter, true);
  await choose(motionPage, motionFooter, 'Match system motion preference');
  await waitForMotion('on');
  await appearanceDisclosure(motionFooter, false);
  // Cross-route navigation goes to the page, and local sections only appear
  // once that page is active. A subsequent section jump doesn't animate a route.
  await openSettledDrawer();
  assert.equal(await motionDrawer.getByRole('link', { name: 'Gear', exact: true }).count(), 0);
  await motionDrawer.getByRole('link', { name: 'Music', exact: true }).click();
  await motionPage.waitForURL(base + '/music');
  await assertHeader(motionPage, 'Music');
  await motionDrawer.waitFor({ state: 'hidden' });
  await assertDrawerDestination('music');
  await openSettledDrawer();
  await motionDrawer.getByRole('link', { name: 'Gear', exact: true }).click();
  await assertSectionLanding('#gear');
  await assertBreadcrumb(motionPage, [['Music', '/music']], 'Gear');
  await motionPage.waitForFunction(() => {
    const dock = document.querySelector('.site-category-dock');
    const target = document.getElementById('gear');
    return dock && target && Math.abs(target.getBoundingClientRect().top - dock.getBoundingClientRect().bottom) < 32;
  });
  assert.equal(
    (await transitionEvents()).length,
    2,
    'Page then section navigation does not add a second route transition',
  );
  await navigateFromPalette('Good Things', '/good-things');
  await motionPage.waitForFunction(
    () => window.__sitePageTransitions.length === 3 && window.__sitePageTransitions.at(-1).finished,
  );
  const commandTransition = (await transitionEvents()).at(-1);
  assert.ok(
    commandTransition.ready && commandTransition.to === '/good-things' && commandTransition.scroll === 0,
    'Top-level command triggers exactly one native reveal after destination commit',
  );
  const filter = motionPage.getByRole('button', { name: 'Everyday', exact: true });
  await filter.click();
  assert.equal(
    (await transitionEvents()).length,
    3,
    'Search-param filters do not trigger an additional page animation',
  );
  await motionPage.waitForFunction(() => getComputedStyle(document.querySelector('#main-content')).opacity === '1');
  console.log('Route behavior passed: drawer, direct wordmark/body links, System, On, Reduced, hashes and filters.');
  await motionContext.close();
  const legacyBioContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await legacyBioContext.addInitScript(() => localStorage.setItem('@chrislopresto/website/bioPerson', '"third"'));
  const legacyBioPage = await legacyBioContext.newPage();
  await legacyBioPage.goto(base + '/#bio');
  await legacyBioPage.waitForFunction(
    () =>
      [...document.querySelectorAll('select[name^="bio-person-"]')].filter((el) => el.value === 'third').length === 3,
  );
  const legacySoftware = legacyBioPage.getByRole('combobox', { name: 'Software bio voice' });
  await legacySoftware.selectOption('first');
  await legacyBioPage.reload();
  await legacyBioPage.waitForFunction(
    () =>
      document.querySelector('select[name="bio-person-software"]')?.value === 'first' &&
      document.querySelector('select[name="bio-person-music"]')?.value === 'third' &&
      document.querySelector('select[name="bio-person-misc"]')?.value === 'third',
  );
  await legacyBioContext.close();
  console.log('Legacy bio preference migration and independent voice persistence passed.');
}
