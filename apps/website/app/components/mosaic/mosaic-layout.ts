type TileRectangle = { x: number; y: number; width: number; height: number };

function cellVariation(rectangle: TileRectangle, salt = 0) {
  const { x, y, width, height } = rectangle;
  const hash =
    Math.imul(x + 1, 73856093) ^
    Math.imul(y + 1, 19349663) ^
    Math.imul(width + 1, 83492791) ^
    Math.imul(height + salt + 1, 2654435761);
  const mixed = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);
  const final = Math.imul(mixed ^ (mixed >>> 16), 0x45d9f3b);
  return ((final ^ (final >>> 16)) >>> 0) / 4294967296;
}

/** Partition one rectangle until each item owns a contiguous region. Every
 * split preserves full coverage; ordering by top-left keeps tab/DOM order
 * aligned with the composition. Density changes, not the poster aspect ratio. */
export function calculateMosaicLayout(count: number, ratio: number, density: number) {
  const tileCount = Math.max(1, count);
  const capacity = Math.ceil(tileCount * density);
  const columns = Math.ceil(Math.sqrt(capacity * ratio));
  const rows = Math.ceil(capacity / columns);
  const rectangles: TileRectangle[] = [{ x: 0, y: 0, width: columns, height: rows }];

  while (rectangles.length < tileCount) {
    let best = -1;
    let bestScore = -1;
    for (let index = 0; index < rectangles.length; index++) {
      const rectangle = rectangles[index];
      const area = rectangle.width * rectangle.height;
      if (area < 2) continue;
      // Favor larger regions, with a repeatable variation so the composition
      // doesn't converge on identically sized strips.
      const variation = cellVariation(rectangle);
      const preserveSquare = rectangle.width === rectangle.height && area === 4 && variation > 0.68 ? 0.18 : 1;
      const score = area * (0.4 + variation * 1.2) * preserveSquare;
      if (score > bestScore) {
        best = index;
        bestScore = score;
      }
    }
    if (best < 0) break;
    const rectangle = rectangles[best];
    const vertical =
      rectangle.width > 1 &&
      (rectangle.height === 1 || cellVariation(rectangle, 7) < rectangle.width / (rectangle.width + rectangle.height));
    const dimension = vertical ? rectangle.width : rectangle.height;
    const fraction = 0.34 + cellVariation(rectangle, 13) * 0.32;
    const offset = Math.max(1, Math.min(dimension - 1, Math.round(dimension * fraction)));
    const first = vertical ? { ...rectangle, width: offset } : { ...rectangle, height: offset };
    const second = vertical
      ? { ...rectangle, x: rectangle.x + offset, width: rectangle.width - offset }
      : { ...rectangle, y: rectangle.y + offset, height: rectangle.height - offset };
    rectangles.splice(best, 1, first, second);
  }

  rectangles.sort((a, b) => a.y - b.y || a.x - b.x);
  const cells = Array.from({ length: rows }, () => Array<string>(columns).fill('.'));
  rectangles.forEach((rectangle, index) => {
    for (let y = rectangle.y; y < rectangle.y + rectangle.height; y++) {
      for (let x = rectangle.x; x < rectangle.x + rectangle.width; x++) cells[y][x] = `tile${index}`;
    }
  });
  const areas = cells.map((row) => `"${row.join(' ')}"`).join(' ');
  return { columns, rows, rectangles, areas };
}


export type MosaicDirection = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown';
type MosaicBounds = { left: number; right: number; top: number; bottom: number };

/** Prefer a tile sharing the requested edge, followed by the nearest
 * plausible tile in that direction. Use actual viewport geometry rather
 * than row counts, since this composition has variable rectangular spans. */
export function findMosaicNeighbor(rectangles: MosaicBounds[], currentIndex: number, direction: MosaicDirection) {
  const current = rectangles[currentIndex];
  if (!current) return -1;
  const horizontal = direction === 'ArrowLeft' || direction === 'ArrowRight';
  const forward = direction === 'ArrowRight' || direction === 'ArrowDown';
  const secondaryCenter = horizontal ? (current.top + current.bottom) / 2 : (current.left + current.right) / 2;
  let best = -1;
  let bestScore = Infinity;

  rectangles.forEach((candidate, index) => {
    if (index === currentIndex) return;
    const primaryGap = horizontal
      ? forward
        ? candidate.left - current.right
        : current.left - candidate.right
      : forward
        ? candidate.top - current.bottom
        : current.top - candidate.bottom;
    if (primaryGap < -1) return;

    const candidateCenter = horizontal
      ? (candidate.top + candidate.bottom) / 2
      : (candidate.left + candidate.right) / 2;
    const perpendicularGap = horizontal
      ? Math.max(0, Math.max(current.top, candidate.top) - Math.min(current.bottom, candidate.bottom))
      : Math.max(0, Math.max(current.left, candidate.left) - Math.min(current.right, candidate.right));
    const score = Math.max(0, primaryGap) + perpendicularGap * 4 + Math.abs(candidateCenter - secondaryCenter) * 0.25;

    if (score < bestScore) {
      best = index;
      bestScore = score;
    }
  });

  return best;
}
