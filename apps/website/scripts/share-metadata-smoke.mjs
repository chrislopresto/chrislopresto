import assert from 'node:assert/strict';

const base = process.argv[2];
assert.ok(base, 'Worker URL is required');
const production = 'https://chrislopresto.com';
const rails = '/thoughts/hot-swapping-our-rails-front-end-in-secret';
const ember = '/thoughts/living-style-guide-driven-development';
const routes = [
  ['/', 'home'],
  ['/music', 'music'],
  ['/good-things', 'good-things'],
  ['/thoughts', 'thoughts'],
  ['/contact', 'contact'],
  [rails, 'rails-conf'],
  [rails + '/transcript', 'rails-conf'],
  [rails + '/slides', 'rails-conf'],
  [ember, 'ember-conf'],
  [ember + '/transcript', 'ember-conf'],
  [ember + '/slides', 'ember-conf'],
];

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]));
}

function jpegSize(bytes) {
  assert.equal(bytes.readUInt16BE(0), 0xffd8, 'JPEG starts with SOI');
  let cursor = 2;
  while (cursor < bytes.length - 4) {
    assert.equal(bytes[cursor++], 0xff, 'Expected JPEG marker');
    while (bytes[cursor] === 0xff) cursor++;
    const marker = bytes[cursor++];
    const length = bytes.readUInt16BE(cursor);
    if ([0xc0, 0xc1, 0xc2, 0xc3].includes(marker)) {
      return [bytes.readUInt16BE(cursor + 5), bytes.readUInt16BE(cursor + 3)];
    }
    cursor += length;
  }
  throw new Error('JPEG dimensions could not be read');
}

const checked = new Set();
async function checkImage(url) {
  if (checked.has(url)) return;
  const response = await fetch(url);
  assert.ok(response.ok, url + ' image should succeed');
  assert.match(response.headers.get('content-type'), /^image\/jpeg/);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.deepEqual(jpegSize(bytes), [1200, 630]);
  assert.ok(bytes.length < 500_000, 'Social image should be small enough for fast crawler retrieval');
  checked.add(url);
}

for (const [path, art] of routes) {
  for (const requested of ['', 'teal', 'turquoise', 'sage', 'blackwhite', 'INVALID']) {
    const palette = ['teal', 'turquoise', 'sage', 'blackwhite'].includes(requested) ? requested : 'turquoise';
    const response = await fetch(base + path + (requested ? '?palette=' + requested : ''));
    assert.ok(response.ok, path + ' should succeed');
    const robots = response.headers.get('x-robots-tag') ?? '';
    if (new URL(base).hostname !== new URL(production).hostname) {
      assert.match(robots, /noindex/i, 'Non-production documents must not be indexed');
    } else {
      assert.doesNotMatch(robots, /noindex/i, 'Public production pages remain indexable');
    }
    const html = await response.text();
    const head = html.match(/<head>([\s\S]*?)<\/head>/)?.[1];
    assert.ok(head, 'Server-rendered metadata must be in the initial HTML head');
    const metas = [...head.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => attributes(tag));
    const meta = (key) => {
      const matches = metas.filter((tag) => (tag.property ?? tag.name) === key);
      assert.equal(matches.length, 1, path + ' should have one ' + key);
      return matches[0].content;
    };
    const image = new URL(
      '/sharing/' +
        art +
        (art === 'home' || art === 'thoughts' ? '-v6-' : art === 'music' || art === 'contact' ? '-v4-' : '-v3-') +
        palette +
        '.jpg',
      base,
    ).href;
    const canonical = new URL(path, production).href;
    const socialUrl = ['teal', 'turquoise', 'sage', 'blackwhite'].includes(requested)
      ? canonical + '?palette=' + requested
      : canonical;
    assert.equal(meta('og:url'), socialUrl);
    assert.equal(meta('og:image'), image);
    assert.equal(meta('og:image:type'), 'image/jpeg');
    assert.equal(meta('og:image:width'), '1200');
    assert.equal(meta('og:image:height'), '630');
    assert.equal(meta('twitter:card'), 'summary_large_image');
    assert.equal(meta('twitter:image'), image);
    assert.equal(meta('twitter:image:alt'), meta('og:image:alt'));
    assert.ok(meta('og:image:alt').length > 8);
    assert.ok(meta('og:title').length > 4);
    assert.ok(meta('og:description').length > 15);
    assert.equal(meta('twitter:title'), meta('og:title'));
    assert.equal(meta('twitter:description'), meta('og:description'));
    assert.equal(meta('og:site_name'), 'Chris LoPresto');
    assert.equal(meta('apple-mobile-web-app-title'), 'Chris LoPresto');
    const links = [...head.matchAll(/<link\b[^>]*>/g)].map(([tag]) => attributes(tag));
    assert.equal(links.find((tag) => tag.rel === 'canonical').href, canonical);
    assert.equal(links.find((tag) => tag.rel === 'apple-touch-icon').href, '/apple-touch-icon.png?v=cl');
    if (!requested) {
      const schema = head.match(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)?.[1];
      if (path === '/' || path === '/music' || path.startsWith('/thoughts/')) {
        assert.ok(schema, 'Expected server-rendered structured data on ' + path);
        const graph = JSON.parse(schema)['@graph'];
        const person = graph.find((entry) => entry['@type'] === 'Person');
        assert.equal(person?.['@id'], production + '/#person');
        const entity = graph.find((entry) => entry.url === canonical && entry['@type'] !== 'Person');
        assert.ok(entity, 'Structured data uses the canonical URL, not the preview hostname');
        if (path.endsWith('/transcript')) {
          assert.equal(entity['@type'], 'Article');
          assert.ok(graph.some((entry) => entry['@type'] === 'BreadcrumbList'));
        } else if (path === '/') {
          assert.equal(entity['@type'], 'ProfilePage');
          assert.equal(entity.mainEntity['@id'], person['@id']);
        }
      }
    }
    await checkImage(image);
    console.log('Complete server-rendered share metadata: ' + path + ' (' + (requested || 'default') + ')');
  }
}

// Old links remain valid for historical shares/caches.
await checkImage(base + '/share-home.jpg');
await checkImage(base + '/share-music.jpg');
const icon = await fetch(base + '/apple-touch-icon.png?v=cl');
assert.ok(icon.ok);
const png = Buffer.from(await icon.arrayBuffer());
assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [180, 180]);
console.log('All share images and the iOS icon have the expected dimensions.');

const sitemapResponse = await fetch(base + '/sitemap.xml');
assert.ok(sitemapResponse.ok, 'The sitemap should be available');
assert.match(sitemapResponse.headers.get('content-type'), /application\/xml/);
const sitemap = await sitemapResponse.text();
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
assert.deepEqual(
  sitemapUrls.sort(),
  routes.map(([path]) => new URL(path, production).href).sort(),
  'The sitemap contains exactly the public canonical routes',
);
const robotsResponse = await fetch(base + '/robots.txt');
assert.ok(robotsResponse.ok);
assert.match(await robotsResponse.text(), /^Sitemap: https:\/\/chrislopresto\.com\/sitemap\.xml$/m);
for (const path of [
  '/press-kit',
  '/press-kit/portrait-tuner',
  '/good-things/overview',
  '/design-system',
  '/design-system/studies',
]) {
  const response = await fetch(base + path);
  assert.ok(response.ok, path + ' remains available by direct URL');
  assert.match(await response.text(), /<meta name="robots" content="noindex[^"]*"/);
}
const missing = await fetch(base + '/this-route-does-not-exist');
assert.equal(missing.status, 404);
const missingHtml = await missing.text();
assert.match(missingHtml, /Page not found/);
assert.match(missingHtml, /Back to the homepage/);
assert.match(missingHtml, /<meta name="robots" content="noindex"/);
console.log('Sitemap, robots, index visibility, structured data and branded 404 checks passed.');
