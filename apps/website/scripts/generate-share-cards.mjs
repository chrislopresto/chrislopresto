import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, extname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { calculateMosaicLayout } from '../app/components/mosaic/mosaic-layout.ts';

// Rebuild checked-in crawler-friendly images after changing visual identity:
// pnpm exec node scripts/generate-share-cards.mjs
// Bump the version and metadata filenames together when changing images.
const scripts = dirname(fileURLToPath(import.meta.url));
const app = join(scripts, '../app');
const destination = join(app, '../public/sharing');
const version = 'v2';
mkdirSync(destination, { recursive: true });
const read = (path) => readFileSync(join(app, path), 'utf8');
const dataUrl = (path) => {
  const mime = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
  }[extname(path)];
  assert.ok(mime, 'Unsupported asset: ' + path);
  return 'data:' + mime + ';base64,' + readFileSync(isAbsolute(path) ? path : join(app, path)).toString('base64');
};

const paletteSource = read('styles/palette.ts');
const primitiveSource = paletteSource.match(/const primitiveColors = \{([\s\S]*?)\} as const/)[1];
const primitiveColors = Object.fromEntries(
  [...primitiveSource.matchAll(/(\w+): '(#[\dA-Fa-f]+)'/g)].map(([, key, color]) => [key, color]),
);
const turquoise = paletteSource.match(/  turquoise: \{([\s\S]*?)\n  sage: \{/)[1];
const kebab = (name) => name.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase());
function palette(mode) {
  const tokens = turquoise.match(new RegExp(mode + ': \\{([\\s\\S]*?)\\n    \\}'))[1];
  return Object.entries(primitiveColors)
    .map(([key, color]) => '--site-color-' + kebab(key) + ': ' + color)
    .concat(
      [...tokens.matchAll(/(\w+): (?:'(#[\dA-Fa-f]+)'|primitiveColors\.(\w+))/g)].map(
        ([, key, color, primitive]) => '--site-' + kebab(key) + ': ' + (color ?? primitiveColors[primitive]),
      ),
    )
    .join(';');
}

const globalCss = read('app.css');
const wordmarkCss = globalCss.slice(
  globalCss.indexOf('.brand-wordmark {'),
  globalCss.indexOf('/* Shared content primitives'),
);
const geometrySource = read('../theme/wordmark.ts');
const geometry = geometrySource.match(/'name-registration': \{ left: ([\d.]+), right: ([\d.]+), up: (-?[\d.]+) \}/);
const scale = geometrySource.match(/wordmarkDiscScale = ([\d.]+)/)[1];
assert.ok(geometry && wordmarkCss);
const brandStyle = [
  '--brand-disc-scale:' + scale,
  '--brand-left:' + geometry[1],
  '--brand-right:' + geometry[2],
  '--brand-up:' + geometry[3],
  '--brand-cyan:var(--site-color-turquoise)',
  '--brand-pink:var(--site-color-pink)',
  '--brand-gold:var(--site-color-gold)',
  '--brand-disc:var(--site-wordmark-disc)',
].join(';');
const brand = () =>
  '<span class="brand-wordmark brand-wordmark--name-registration brand-wordmark--inline" style="' +
  brandStyle +
  '"><span class="brand-wordmark-label">Chris LoPresto</span><span class="brand-wordmark-art">' +
  '<span class="brand-wordmark-first">Chris</span> <span class="brand-wordmark-last">L' +
  '<span class="brand-wordmark-disc-slot"><span class="brand-wordmark-disc"></span></span>' +
  '<span class="brand-wordmark-tail">Presto</span></span></span></span>';

function image(path, attrs = '') {
  return '<img src="' + dataUrl(path) + '" alt="" ' + attrs + '>';
}
// The uploaded original need not be published. HEADSHOT_PATH optionally points
// to the private source to generate a reusable, derived vector dot portrait.
const portraitSource = process.env.HEADSHOT_PATH;
const portraitAsset = 'images/home-share-headshot-dot-matrix.svg';
const homePortrait = portraitSource ?? portraitAsset;
const musicPhoto = 'music/images/music-stage-panorama.webp';
const railsPhoto = 'images/chris-lopresto-speaking-at-rails-conf-2018.jpg';
const emberPhoto = 'images/chris-lopresto-speaking-at-ember-conf-2016.jpg';
const railsSlide = 'images/home-railsconf-slide.webp';
const emberSlide = 'images/home-emberconf-slide.webp';

const mosaicCss = read('components/mosaic/mosaic.css');
const categoryCss = [...read('components/mosaic/mosaic-detail.css').matchAll(/\.mosaic-palette(?:[^{]*?)\{[^}]*\}/g)]
  .map(([rule]) => rule)
  .join('\n');

// A real sample from the same catalogue/print design as the home mosaic.
// Use existing approved assets, not a synthetic collage.
const things = [
  ['nomos-ahoi-neomatik-siren-blue.webp', 'watches', '50% 50%', 1.18],
  ['wall-e.webp', 'movies', '50% 44%'],
  ['crescent-lake.webp', 'places'],
  ['what-art-does.webp', 'books', '50% 34%'],
  ['adidas-samba-og.jpg', 'style'],
  ['cafe-du-monde-coffee-chicory.jpg', 'food'],
  ['readwise.webp', 'tech', '26% 50%'],
  ['new-york-mets.svg', 'sports'],
  ['el-yucateco-green-chile-habanero.png', 'food', '50% 48%', 1.25],
];
const layout = calculateMosaicLayout(things.length, 2.4, 2);
const mosaicStyle =
  '--mosaic-desktop-columns:' +
  layout.columns +
  ';--mosaic-desktop-rows:' +
  layout.rows +
  ';--mosaic-desktop-areas:' +
  layout.areas;
const mosaic = () =>
  '<ul class="mosaic mosaic-palette" data-density="compact" style=\'' +
  mosaicStyle +
  "'>" +
  things
    .map(([file, tag, position = '50% 50%', zoom = 1], index) => {
      return (
        '<li class="mosaic-item" data-tag="' +
        tag +
        '" style="grid-area:tile' +
        index +
        '"><span class="mosaic-tile">' +
        image(
          'images/good-things/' + file,
          'style="--mosaic-crop-position:' + position + ';--mosaic-crop-zoom:' + zoom + '"',
        ) +
        '</span></li>'
      );
    })
    .join('') +
  '</ul>';

function dotIcon(name, size) {
  const glyphSource = read('components/dot-icon/dot-icon.tsx');
  const glyph = glyphSource.match(new RegExp('\\n  ' + name + ': \\[([\\s\\S]*?)\\n  \\]'))[1];
  const rows = [...glyph.matchAll(/'([#.]+)'/g)].map(([, row]) => row);
  return (
    '<svg class="dot-art" viewBox="0 0 15 15" width="' +
    size +
    '" height="' +
    size +
    '" fill="currentColor">' +
    rows
      .flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === '#' ? '<circle cx="' + (x + 0.5) + '" cy="' + (y + 0.5) + '" r=".49"/>' : '',
        ),
      )
      .join('') +
    '</svg>'
  );
}

const css = [
  '@font-face {font-family: Marvin; src:url("' + dataUrl('fonts/MarvinVisionsBig-Bold.woff2') + '");font-weight:700;}',
  '@font-face {font-family: Space; src:url("' +
    dataUrl('fonts/SpaceGrotesk-Variable.woff2') +
    '");font-weight:300 700;}',
  ':root[data-mode="light"]{' + palette('light') + ';}',
  ':root[data-mode="dark"]{' + palette('dark') + ';}',
  wordmarkCss,
  mosaicCss,
  categoryCss,
  readFileSync(join(scripts, 'share-card-layout.css'), 'utf8'),
].join('\n');

const titleHeader = (title) => '<div class="header small">' + brand() + '<h1>' + title + '</h1></div>';
const talkCard = (title, event, photo, slide) =>
  '<main class="card talk"><div class="header">' +
  brand() +
  '<h1>' +
  title +
  '</h1><p>' +
  event +
  '</p></div><div class="hero-print">' +
  image(photo) +
  image(slide, 'class="slide"') +
  '</div></main>';
const cards = [
  {
    name: 'home',
    mode: 'light',
    body: () =>
      '<main class="card home"><div class="header">' +
      brand() +
      '<p>Engineering leader. Musician.</p></div><div class="portrait">' +
      (portraitSource
        ? image(homePortrait, 'class="portrait-source"') +
          '<svg class="portrait-dot-matrix" viewBox="0 0 48 52" aria-hidden="true"></svg>'
        : image(homePortrait, 'class="portrait-art"')) +
      '</div></main>',
  },
  {
    name: 'music',
    mode: 'dark',
    body:
      '<main class="card music">' +
      image(musicPhoto, 'class="backdrop"') +
      '<div class="header">' +
      brand() +
      '<p>Session musician · keyboards / vocals</p></div></main>',
  },
  {
    name: 'good-things',
    mode: 'light',
    body: '<main class="card good-things">' + titleHeader('Good Things') + mosaic() + '</main>',
  },
  {
    name: 'thoughts',
    mode: 'light',
    body:
      '<main class="card talks">' +
      titleHeader('Thoughts') +
      '<div class="composition">' +
      image(railsPhoto, 'class="primary"') +
      image(emberPhoto) +
      image(emberSlide, 'class="slide"') +
      '</div></main>',
  },
  {
    name: 'contact',
    mode: 'light',
    body:
      '<main class="card contact"><div class="header">' +
      brand() +
      '<h1>Contact</h1></div><div class="graphic">' +
      dotIcon('envelope', 250) +
      '</div><p class="caption">Humans only. Please no bots.</p></main>',
  },
  {
    name: 'rails-conf',
    mode: 'light',
    body: talkCard('Hot Swapping Our Rails Front End in Secret', 'RailsConf 2018', railsPhoto, railsSlide),
  },
  {
    name: 'ember-conf',
    mode: 'light',
    body: talkCard('Living Style Guide Driven Development', 'EmberConf 2016', emberPhoto, emberSlide),
  },
];

const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}),
});
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const selected = process.env.SHARE_CARDS?.split(',').map((name) => name.trim());
  for (const { name, mode, body } of cards) {
    if (selected && !selected.includes(name)) continue;
    await page.setContent(
      '<!DOCTYPE html><html data-mode="' +
        mode +
        '"><head><meta charset="utf-8"><style>' +
        css +
        '</style></head><body>' +
        (typeof body === 'function' ? body() : body) +
        '</body></html>',
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((img) => img.decode()));
      // The homepage portrait is a real dot matrix sampled from Chris's existing
      // black-and-white headshot, not a synthetic portrait. Variable-radius ink
      // dots preserve shadows, aviators, and the highlights at small preview sizes.
      const source = document.querySelector('.portrait-source');
      const dots = document.querySelector('.portrait-dot-matrix');
      if (source && dots) {
        const canvas = document.createElement('canvas');
        canvas.width = 48;
        canvas.height = 52;
        const ctx = canvas.getContext('2d');
        const cropWidth = Math.min(source.naturalWidth * 0.9, (source.naturalHeight * 0.95 * 48) / 52);
        const cropHeight = (cropWidth * 52) / 48;
        ctx.drawImage(
          source,
          (source.naturalWidth - cropWidth) * 0.5,
          (source.naturalHeight - cropHeight) * 0.3,
          cropWidth,
          cropHeight,
          0,
          0,
          48,
          52,
        );
        const { data } = ctx.getImageData(0, 0, 48, 52);
        for (let y = 0; y < 52; y++) {
          for (let x = 0; x < 48; x++) {
            const i = 4 * (y * 48 + x);
            const luminance = (data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722) / 255;
            const ink = Math.max(0, Math.min(1, (0.95 - luminance) * 1.15));
            const radius = 0.48 * Math.sqrt(ink);
            if (radius < 0.1) continue;
            const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            dot.setAttribute('cx', String(x + 0.5));
            dot.setAttribute('cy', String(y + 0.5));
            dot.setAttribute('r', radius.toFixed(3));
            dots.append(dot);
          }
        }
      }
    });
    if (name === 'home' && portraitSource) {
      const derivedPortrait = await page.evaluate(() => {
        const dots = document.querySelector('.portrait-dot-matrix');
        const color = getComputedStyle(dots).color;
        return (
          '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="52" viewBox="0 0 48 52" fill="' +
          color +
          '">' +
          dots.innerHTML +
          '</svg>\n'
        );
      });
      writeFileSync(join(app, portraitAsset), derivedPortrait);
    }
    const geometry = await page.evaluate(() => {
      const brand = document.querySelector('.brand-wordmark').getBoundingClientRect();
      return {
        fonts: document.fonts.check('700 62px Marvin'),
        brandLeft: brand.left,
        brandRight: brand.right,
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
      };
    });
    assert.ok(geometry.fonts, 'Brand font must be loaded');
    assert.ok(geometry.brandLeft >= 0 && geometry.brandRight <= 1200, 'Wordmark must fit');
    assert.equal(geometry.width, 1200);
    assert.equal(geometry.height, 630);
    const file = join(destination, name + '-' + version + '.jpg');
    await page.screenshot({ path: file, type: 'jpeg', quality: 90, animations: 'disabled' });
    console.log(file);
  }
} finally {
  await browser.close();
}
