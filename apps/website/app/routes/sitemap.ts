import { sharePages, siteOrigin } from '../utilities/share-metadata';

export function loader() {
  // Only canonical public content pages belong here; unlisted utilities and
  // filter, appearance, and preview URLs are intentionally excluded.
  const locations = Object.values(sharePages)
    .map(({ path }) => new URL(path, siteOrigin).href.replace(/&/g, '&amp;'))
    .map((url) => `  <url><loc>${url}</loc></url>`)
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locations}\n</urlset>\n`,
    {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      },
    },
  );
}
