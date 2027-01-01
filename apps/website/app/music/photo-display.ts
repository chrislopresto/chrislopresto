import original0 from './images/chris-lopresto-la-vibes.jpg';
import narrow0 from './images/chris-lopresto-la-vibes-480.webp';
import wide0 from './images/chris-lopresto-la-vibes-960.webp';
import original1 from './images/chris-lopresto-festival.jpg';
import narrow1 from './images/chris-lopresto-festival-480.webp';
import wide1 from './images/chris-lopresto-festival-720.webp';
import original2 from './images/chris-lopresto-stage-rig.jpg';
import narrow2 from './images/chris-lopresto-stage-rig-480.webp';
import wide2 from './images/chris-lopresto-stage-rig-960.webp';
import original3 from './images/chris-lopresto-electro-vibes.jpg';
import narrow3 from './images/chris-lopresto-electro-vibes-480.webp';
import wide3 from './images/chris-lopresto-electro-vibes-960.webp';
import original4 from './images/chris-lopresto-letterman-rig.jpg';
import narrow4 from './images/chris-lopresto-letterman-rig-480.webp';
import wide4 from './images/chris-lopresto-letterman-rig-960.webp';
import original5 from './images/chris-lopresto-salvage.jpg';
import narrow5 from './images/chris-lopresto-salvage-480.webp';
import wide5 from './images/chris-lopresto-salvage-960.webp';

type DisplayPhoto = { narrow: string; wide: string; wideWidth: number; width: number; height: number };

// Originals remain in the collection and detail views. The non-interactive photo
// prints use width-appropriate WebP display variants with intrinsic dimensions.
const displayPhotos = new Map<string, DisplayPhoto>([
  [original0, { narrow: narrow0, wide: wide0, wideWidth: 960, width: 1440, height: 1440 }],
  [original1, { narrow: narrow1, wide: wide1, wideWidth: 720, width: 720, height: 431 }],
  [original2, { narrow: narrow2, wide: wide2, wideWidth: 960, width: 1365, height: 2048 }],
  [original3, { narrow: narrow3, wide: wide3, wideWidth: 960, width: 1365, height: 2048 }],
  [original4, { narrow: narrow4, wide: wide4, wideWidth: 960, width: 2048, height: 1530 }],
  [original5, { narrow: narrow5, wide: wide5, wideWidth: 960, width: 2048, height: 2048 }],
]);

export function photoDisplay(src: string) {
  return displayPhotos.get(src);
}
