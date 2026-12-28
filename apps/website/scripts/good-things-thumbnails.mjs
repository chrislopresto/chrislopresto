import { spawnSync } from 'node:child_process';
import { mkdir, readdir } from 'node:fs/promises';
import { dirname, extname, join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';

// Run after adding or replacing a Good Things image. Requires ImageMagick 7 (magick).
// The web build needs no image-processing dependency; commit the generated assets.
const source = join(dirname(fileURLToPath(import.meta.url)), '../app/images/good-things');
const destination = join(source, 'mosaic');
await mkdir(destination, { recursive: true });
const files = await readdir(source, { withFileTypes: true });
const names = files
  .filter((file) => file.isFile() && /\.(jpe?g|png|webp)$/i.test(extname(file.name)))
  .map((file) => file.name)
  .sort();
for (const name of names) {
  const output = join(destination, `${parse(name).name}.webp`);
  const result = spawnSync(
    'magick',
    [join(source, name), '-auto-orient', '-strip', '-resize', '360x360>', '-quality', '75', output],
    { stdio: 'inherit' },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Failed to generate thumbnail for ${name}`);
}
console.log(`Generated ${names.length} poster thumbnails.`);
