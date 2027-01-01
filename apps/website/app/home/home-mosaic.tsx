import { useId } from 'react';
import type { ReactNode } from 'react';
import { Mosaic } from '../components/mosaic/mosaic';
import { useMosaicSelection } from '../components/mosaic/mosaic-detail';
import { categoryLabel } from '../good-things/categories';
import { mosaicImageFor, things } from '../good-things/good-things';
import type { Thing } from '../good-things/good-things';
import { ThingDetail, ThingImageCredit, descriptionFor } from '../good-things/thing-detail';
import { flagshipVideo, galleryPhotos, reelVideos, streamingReleases } from '../music/content';
import type { GalleryPhoto, VideoContent } from '../music/content';
import { photoDisplay } from '../music/photo-display';
import { SiteLink as Link } from '../styles/page-transition';
import { externalLinkProps } from '../utilities/link';
import stagePanorama from '../music/images/music-stage-panorama.webp';
import stageThumbnail from '../music/images/music-stage-panorama-480.webp';
import lettermanStill from '../music/images/home-letterman.webp';
import kimmelStill from '../music/images/vimeo-kimmel-bread-and-butter-poster.jpg';
import mekongStill from '../music/images/home-mekong.webp';
import villaSatoriCover from '../music/images/home-villa-satori.webp';
import villaSatoriThumbnail from '../music/images/home-villa-satori-480.webp';
import railsConfPhoto from '../images/chris-lopresto-speaking-at-rails-conf-2018.jpg';
import emberConfPhoto from '../images/chris-lopresto-speaking-at-ember-conf-2016.jpg';
import railsConfThumbnail from '../images/chris-lopresto-speaking-at-rails-conf-2018-480.webp';
import emberConfThumbnail from '../images/chris-lopresto-speaking-at-ember-conf-2016-480.webp';
import railsConfSlide from '../images/home-railsconf-slide.webp';
import emberConfSlide from '../images/home-emberconf-slide.webp';

type PreviewItem = {
  id: string;
  name: string;
  image: string;
  mosaicImage?: string;
  imageAlt?: string;
  category: string;
  categoryLabel?: string;
  description: string;
  position?: string;
  zoom?: number;
  imageCredit?: ReactNode;
  destination: string;
  destinationLabel: string;
  external?: { url: string; label: string; play?: boolean };
  thing?: Thing;
};

// The homepage is an explicit sample, not a second catalogue. Add items to the
// Good Things collection without changing this collection's composition.
const goodThingsById = new Map(things.map((thing) => [thing.id, thing]));

function selectThings(ids: string[]) {
  return ids.flatMap((id) => {
    const thing = goodThingsById.get(id);
    return thing ? [thing] : [];
  });
}

function goodThingItem(thing: Thing): PreviewItem {
  return {
    id: thing.id,
    name: thing.name,
    image: thing.image,
    mosaicImage: mosaicImageFor(thing),
    category: thing.tags[0],
    categoryLabel: thing.tags.map(categoryLabel).join(' · '),
    description: descriptionFor(thing),
    position: thing.mosaicCrop?.position ?? (thing.tags.includes('books') ? '50% 34%' : undefined),
    zoom: thing.mosaicCrop?.zoom,
    destination: '/good-things',
    destinationLabel: 'All Good Things',
    thing,
  };
}

function performance(video: VideoContent, image: string): PreviewItem {
  const url =
    video.provider === 'youtube' ? `https://www.youtube.com/watch?v=${video.id}` : `https://vimeo.com/${video.id}`;
  return {
    id: video.id,
    name: video.title,
    image,
    imageAlt: video.posterAlt,
    category: 'performance',
    categoryLabel: 'Performances',
    description: video.caption,
    zoom: video.provider === 'youtube' ? 1.25 : undefined,
    destination: '/music#performances',
    destinationLabel: 'More performances',
    external: { url, label: video.provider === 'youtube' ? 'Watch on YouTube' : 'Watch on Vimeo', play: true },
  };
}

function photo(id: string, galleryPhoto: GalleryPhoto): PreviewItem {
  return {
    id,
    name: galleryPhoto.caption,
    image: galleryPhoto.src,
    mosaicImage: photoDisplay(galleryPhoto.src)?.narrow,
    imageAlt: galleryPhoto.alt,
    category: 'stage-photo',
    categoryLabel: 'Photos',
    description: galleryPhoto.alt + (galleryPhoto.hand ? ` · ${galleryPhoto.hand}` : ''),
    destination: '/music#photos',
    destinationLabel: 'More photos',
  };
}

function instrument(thing: Thing): PreviewItem {
  return {
    ...goodThingItem(thing),
    category: 'gear',
    categoryLabel: 'Gear',
    destination: '/music#gear',
    destinationLabel: 'More gear',
    external: thing.link ? { url: thing.link, label: 'Instrument details' } : undefined,
    imageCredit: thing.imageCredit && <ThingImageCredit credit={thing.imageCredit} />,
    thing: undefined,
  };
}

const musicItems: PreviewItem[] = [
  {
    id: 'stage-panorama',
    name: 'At the keys',
    image: stagePanorama,
    mosaicImage: stageThumbnail,
    imageAlt: 'Chris LoPresto playing a Yamaha keyboard under stage lighting',
    category: 'stage-photo',
    categoryLabel: 'Photos',
    description: 'Session musician · keyboards / vocals',
    destination: '/music',
    destinationLabel: 'Music page',
    position: '52% 55%',
  },
  ...selectThings(['yamaha-yc88']).map(instrument),
  performance(flagshipVideo, lettermanStill),
  {
    id: 'lena-hall-somebody',
    name: streamingReleases[0].title,
    image: villaSatoriCover,
    mosaicImage: villaSatoriThumbnail,
    imageAlt: 'Lena Hall holding a record on the cover of The Villa Satori: Growing up Haight Ashbury',
    category: 'recording',
    categoryLabel: 'Recordings · piano',
    description: streamingReleases[0].memo,
    imageCredit: (
      <>
        Album artwork:{' '}
        <a
          href="https://music.apple.com/us/album/the-villa-satori-growing-up-haight-ashbury/1506418468"
          {...externalLinkProps}
        >
          The Villa Satori
        </a>{' '}
        · Lena Hall
      </>
    ),
    destination: '/music#recordings',
    destinationLabel: 'More recordings',
    external: {
      url: 'https://music.apple.com/us/album/somebody/1506418468?i=1506418472&uo=4',
      label: 'Listen on Apple Music',
      play: true,
    },
    position: '50% 42%',
  },
  photo('painted-piano', galleryPhotos[0]),
  performance(reelVideos[0], kimmelStill),
  photo('festival', galleryPhotos[1]),
  performance(reelVideos[2], mekongStill),
  ...selectThings(['arturia-minifreak-49']).map(instrument),
  photo('x-factor', galleryPhotos[7]),
];

const goodThingsItems = selectThings([
  'nomos-ahoi-neomatik-siren-blue',
  'wall-e',
  'crescent-lake',
  'what-art-does',
  'adidas-samba-og',
  'old-fashioned',
  'readwise',
  'new-york-mets',
  'el-yucateco-green-chile-habanero',
]).map(goodThingItem);

const railsConfPath = '/thoughts/hot-swapping-our-rails-front-end-in-secret';
const emberConfPath = '/thoughts/living-style-guide-driven-development';

const thoughtsItems: PreviewItem[] = [
  {
    id: 'rails-conf',
    name: 'Hot Swapping Our Rails Front End in Secret',
    image: railsConfPhoto,
    mosaicImage: railsConfThumbnail,
    imageAlt: 'Chris LoPresto speaking at RailsConf 2018',
    category: 'talk',
    categoryLabel: 'RailsConf 2018',
    description:
      'How the team at Betterment replaced the front end code base to launch a new responsive brand across all our apps, in 8 weeks.',
    destination: railsConfPath,
    destinationLabel: 'Explore the talk',
  },
  {
    id: 'ember-conf-slide',
    name: 'The promise of living style guide driven development',
    image: emberConfSlide,
    imageAlt: 'Slide showing how living style guides simplify web design and shorten feedback cycles',
    category: 'slides',
    categoryLabel: 'EmberConf 2016 · Slides',
    description: 'Simplify the web design process, shorten feedback cycles, and showcase design state.',
    destination: emberConfPath,
    destinationLabel: 'Explore the talk',
  },
  {
    id: 'rails-conf-slide',
    name: 'Rebranding Betterment',
    image: railsConfSlide,
    imageAlt: 'Slide showing a six-month rebrand timeline and eight-week implementation window',
    category: 'slides',
    categoryLabel: 'RailsConf 2018 · Slides',
    description: 'Six months to create a new brand identity. Two months to implement it.',
    destination: railsConfPath,
    destinationLabel: 'Explore the talk',
  },
  {
    id: 'ember-conf',
    name: 'Living Style Guide Driven Development',
    image: emberConfPhoto,
    mosaicImage: emberConfThumbnail,
    imageAlt: 'Chris LoPresto speaking at EmberConf 2016',
    category: 'talk',
    categoryLabel: 'EmberConf 2016',
    description:
      'Creating a living design system is essential to developing a cohesive experience over the lifetime of a product.',
    destination: emberConfPath,
    destinationLabel: 'Explore the talk',
  },
];

const previews = {
  music: { name: 'Music highlights', items: musicItems },
  'good-things': { name: 'Good Things highlights', items: goodThingsItems },
  thoughts: { name: 'Thoughts highlights', items: thoughtsItems },
};

export function HomeMosaic({ section }: { section: keyof typeof previews }) {
  const instructionsId = useId();
  const { selected, showDetail, closeDetail } = useMosaicSelection<PreviewItem>();
  const { name, items } = previews[section];

  return (
    <div className="home-mosaic mosaic-palette" data-preview={section}>
      <p id={instructionsId} className="mosaic-instructions">
        Use the arrow keys to move between pictures, Home or End to jump to the first or last picture, and Enter or
        Space to open details. Tab leaves the mosaic.
      </p>
      <Mosaic aria-label={name} aria-describedby={instructionsId} role="list">
        {items.map((item, index) => (
          <Mosaic.Item
            key={item.id}
            itemId={item.id}
            name={item.name}
            image={item.mosaicImage ?? item.image}
            category={item.category}
            index={index}
            loading="lazy"
            position={item.position}
            zoom={item.zoom}
            selected={selected?.id === item.id}
            onClick={(event) => showDetail(item, event.currentTarget)}
          />
        ))}
      </Mosaic>
      {selected &&
        (selected.thing ? (
          <ThingDetail thing={selected.thing} onClose={closeDetail} />
        ) : (
          <Mosaic.Detail
            name={selected.name}
            category={selected.category}
            categoryLabel={selected.categoryLabel}
            image={selected.image}
            imageAlt={selected.imageAlt}
            description={selected.description}
            imageCredit={selected.imageCredit}
            onClose={closeDetail}
          >
            {selected.external?.play && (
              <a href={selected.external.url} {...externalLinkProps} className="home-action-link home-play-link">
                <span aria-hidden="true">▶</span> {selected.external.label} <span aria-hidden="true">↗</span>
              </a>
            )}
            <Link to={selected.destination} className="thing-link">
              {selected.destinationLabel} <span aria-hidden="true">→</span>
            </Link>
            {selected.external && !selected.external.play && (
              <a href={selected.external.url} {...externalLinkProps} className="thing-link">
                {selected.external.label} <span aria-hidden="true">↗</span>
              </a>
            )}
          </Mosaic.Detail>
        ))}
    </div>
  );
}
