# Curating Good Things

Good Things is a hand-curated collection, not a live feed. A source list can help collect candidates; adding something to a private list does not publish it.

## Review and add

1. Collect candidates from a dedicated **Good Things** list, tag, or shelf in any source (music, books, films, places, gear, etc.). Start with a CSV or manual export: `id, name, category, description, url, image_source, image_author, image_license`. Keep raw exports and private notes out of this repository.
2. Normalize names and source URLs. Compare against existing stable `id` values and known aliases; do not collapse distinct entries (for example an artist and an album by that artist). Resolve ambiguous matches before importing.
3. Review the candidate and any personal description with the site owner. Use concise, approved facts. Never infer private biographical details or publish unrelated account information.
4. Obtain a legitimate, visually recognizable image: an owner-provided photo, original artwork, open-licensed image, or appropriate official reference artwork. Prefer 800–1000px WebP images, strip metadata, and preserve source, author, exact license URL and modification notes where applicable. Do not claim an open license for promotional artwork.
5. Put the image in `app/images/good-things/`, import it into `app/good-things/good-things.ts`, and append a `Thing` record. Assign a unique stable lowercase slug `id` once; keep it stable even if the display name changes. Use an existing category where suitable; add a new category color in `app/styles/good-things.css` only when needed. Include credited sources and a useful external link.
6. The mosaic uses a deterministic rectangle partition to increase tile density and vary image spans within its bounded aspect ratio. It uses poster-only tight crops; optionally set `mosaicCrop.position` and `mosaicCrop.zoom` to preserve a recognizable focal point without altering the full source image. For a considered print composition, add the ID to `mosaicOrder` in `app/routes/good-things.tsx`. Items without a curated position appear at the end in data order. The text index retains data order, and filters preserve relative mosaic order. Keyboard focus follows the stable item ID when a filter retains it, otherwise the first remaining item. As the bounded poster grows denser, the full text index remains available for larger touch targets. Do not reorder the first entries lightly: the homepage uses them for a preview.
7. Update the explicit inventory count in the route test and browser smoke as appropriate. Run `mise run ci`, build the Workers preview, and review desktop and phone screenshots, image decoding, keyboard/detail dialogs, category counts, and accent-insensitive search. Publish only after the owner reviews the PR preview.

## Future source adapters

An adapter can transform a source list, tag, shelf or CSV into the candidate schema above. Give each import a source-specific ID for deduplication, preserve its source URL, and keep candidate review separate from the public collection. Do not import automatically or store integration credentials in Git; propose a reviewed change instead.
