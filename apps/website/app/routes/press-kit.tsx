import { useState } from 'react';
import type { MetaFunction } from 'react-router';
import { Page } from '../components/page/page';
import { Select } from '../components/select/select';
import { DEFAULT_PALETTE, palettes, parsePalette, type Palette } from '../styles/palette';
import { shareImagePath } from '../utilities/share-metadata';
import stagePhoto from '../music/images/music-stage-panorama.webp';
import '../styles/press-kit.css';

const framedHeadshot = '/press-kit/chris-lopresto-registration-portrait.jpg';
const isolatedHeadshot = '/press-kit/chris-lopresto-transparent-headshot.png';

export const meta: MetaFunction = () => [
  { title: 'Chris LoPresto | Press Kit' },
  { name: 'description', content: 'Unlisted press kit for Chris LoPresto: short bios, photos and share assets.' },
  { name: 'robots', content: 'noindex, nofollow, noimageindex' },
];

type Person = 'first' | 'third';
const bios = {
  software: {
    title: 'Software',
    first:
      'I am VP, Platform & AI Engineering at Betterment. I am an engineering leader with experience building teams, accelerating product development, and leveling up engineering and design organizations. I have a degree in Computer Science from Rutgers University.',
    third:
      'Chris LoPresto is VP, Platform & AI Engineering at Betterment. He is an engineering leader with experience building teams, accelerating product development, and leveling up engineering and design organizations. He has a degree in Computer Science from Rutgers University.',
  },
  music: {
    title: 'Music',
    first:
      'I am a piano player, keyboardist, vocalist, and multi-instrumentalist. I have performed with Roc Nation / Epic Records recording artist Hugo and appeared on Late Show with David Letterman, Jimmy Kimmel Live!, and X Factor. I have a degree in Jazz Performance (piano) from the Mason Gross School of the Arts at Rutgers University.',
    third:
      'Chris LoPresto is a piano player, keyboardist, vocalist, and multi-instrumentalist. He has performed with Roc Nation / Epic Records recording artist Hugo and appeared on Late Show with David Letterman, Jimmy Kimmel Live!, and X Factor. He has a degree in Jazz Performance (piano) from the Mason Gross School of the Arts at Rutgers University.',
  },
};

type Photo = {
  title: string;
  description: string;
  source: string;
  alt: string;
  filename: string;
  format: string;
  paper?: string;
  featured?: boolean;
  additionalDownload?: { source: string; filename: string; format: string };
};

const photos: Photo[] = [
  {
    title: 'Turquoise + mint',
    description: 'Selected photographic print and registration treatment, finished on palette paper.',
    source: '/press-kit/chris-lopresto-selected-turquoise.png',
    alt: 'Chris LoPresto selected portrait treatment in turquoise + mint',
    filename: 'chris-lopresto-selected-turquoise.png',
    format: 'PNG',
    featured: true,
  },
  {
    title: 'Teal + pink',
    description: 'Selected photographic print and registration treatment, finished on palette paper.',
    source: '/press-kit/chris-lopresto-selected-teal.png',
    alt: 'Chris LoPresto selected portrait treatment in teal + pink',
    filename: 'chris-lopresto-selected-teal.png',
    format: 'PNG',
    featured: true,
  },
  {
    title: 'Sage + gold',
    description: 'Selected photographic print and registration treatment, finished on palette paper.',
    source: '/press-kit/chris-lopresto-selected-sage.png',
    alt: 'Chris LoPresto selected portrait treatment in sage + gold',
    filename: 'chris-lopresto-selected-sage.png',
    format: 'PNG',
    featured: true,
  },
  {
    title: 'Black + white',
    description: 'Selected photographic print and registration treatment, finished on palette paper.',
    source: '/press-kit/chris-lopresto-selected-blackwhite.png',
    alt: 'Chris LoPresto selected portrait treatment in black + white',
    filename: 'chris-lopresto-selected-blackwhite.png',
    format: 'PNG',
    featured: true,
  },
  {
    title: 'Framed headshot',
    description: 'Cleaned-up portrait with print registration border.',
    source: framedHeadshot,
    alt: 'Chris LoPresto portrait with print registration border',
    filename: 'chris-lopresto-registration-portrait.jpg',
    format: 'JPEG',
  },
  {
    title: 'Neutral paper',
    description: 'Soft neutral paper behind the portrait.',
    source: '/press-kit/chris-lopresto-neutral-paper.jpg',
    alt: 'Chris LoPresto portrait on neutral paper',
    filename: 'chris-lopresto-neutral-paper.jpg',
    format: 'JPEG',
  },
  {
    title: 'Teal + mint paper',
    description: 'Muted teal and mint treatment with a finished background.',
    source: '/press-kit/chris-lopresto-teal-mint-paper.jpg',
    alt: 'Chris LoPresto portrait on teal + mint paper',
    filename: 'chris-lopresto-teal-mint-paper.jpg',
    format: 'JPEG',
  },
  {
    title: 'Sage + gold paper',
    description: 'Muted sage and gold treatment with a finished background.',
    source: '/press-kit/chris-lopresto-sage-gold-paper.jpg',
    alt: 'Chris LoPresto portrait on sage + gold paper',
    filename: 'chris-lopresto-sage-gold-paper.jpg',
    format: 'JPEG',
  },
  {
    title: 'Isolated headshot',
    description: 'Transparent background for placement on your own layout.',
    source: isolatedHeadshot,
    alt: 'Chris LoPresto portrait on a transparent background',
    filename: 'chris-lopresto-transparent-headshot.png',
    format: 'PNG',
    paper: 'neutral',
  },
  {
    title: 'Registration silhouette',
    description: 'Transparent portrait with contour-following print registration.',
    source: '/press-kit/chris-lopresto-registration-silhouette.png',
    alt: 'Chris LoPresto registration silhouette',
    filename: 'chris-lopresto-registration-silhouette.png',
    format: 'PNG',
    paper: 'mint',
  },
  {
    title: 'Teal + mint headshot',
    description: 'Transparent portrait with a teal and mint color treatment.',
    source: '/press-kit/chris-lopresto-teal-mint-headshot.png',
    alt: 'Chris LoPresto teal + mint headshot',
    filename: 'chris-lopresto-teal-mint-headshot.png',
    format: 'PNG',
    paper: 'mint',
  },
  {
    title: 'Sage + gold headshot',
    description: 'Transparent portrait with a sage and gold color treatment.',
    source: '/press-kit/chris-lopresto-sage-gold-headshot.png',
    alt: 'Chris LoPresto sage + gold headshot',
    filename: 'chris-lopresto-sage-gold-headshot.png',
    format: 'PNG',
    paper: 'sage',
  },
  {
    title: 'Turquoise + mint',
    description: 'Transparent dot-matrix artwork.',
    source: '/press-kit/chris-lopresto-dot-matrix-turquoise-mint.svg',
    alt: 'Chris LoPresto dot-matrix portrait in turquoise + mint',
    filename: 'chris-lopresto-dot-matrix-turquoise-mint.svg',
    format: 'SVG',
    paper: 'mint',
    additionalDownload: {
      source: '/press-kit/chris-lopresto-dot-matrix-turquoise-mint.png',
      filename: 'chris-lopresto-dot-matrix-turquoise-mint.png',
      format: 'PNG',
    },
  },
  {
    title: 'Teal + pink',
    description: 'Transparent dot-matrix artwork.',
    source: '/press-kit/chris-lopresto-dot-matrix-teal-pink.svg',
    alt: 'Chris LoPresto dot-matrix portrait in teal + pink',
    filename: 'chris-lopresto-dot-matrix-teal-pink.svg',
    format: 'SVG',
    paper: 'neutral',
    additionalDownload: {
      source: '/press-kit/chris-lopresto-dot-matrix-teal-pink.png',
      filename: 'chris-lopresto-dot-matrix-teal-pink.png',
      format: 'PNG',
    },
  },
  {
    title: 'Sage + gold',
    description: 'Transparent dot-matrix artwork.',
    source: '/press-kit/chris-lopresto-dot-matrix-sage-gold.svg',
    alt: 'Chris LoPresto dot-matrix portrait in sage + gold',
    filename: 'chris-lopresto-dot-matrix-sage-gold.svg',
    format: 'SVG',
    paper: 'sage',
    additionalDownload: {
      source: '/press-kit/chris-lopresto-dot-matrix-sage-gold.png',
      filename: 'chris-lopresto-dot-matrix-sage-gold.png',
      format: 'PNG',
    },
  },
  {
    title: 'Black + white',
    description: 'Transparent dot-matrix artwork.',
    source: '/press-kit/chris-lopresto-dot-matrix-black-white.svg',
    alt: 'Chris LoPresto dot-matrix portrait in black + white',
    filename: 'chris-lopresto-dot-matrix-black-white.svg',
    format: 'SVG',
    paper: 'neutral',
    additionalDownload: {
      source: '/press-kit/chris-lopresto-dot-matrix-black-white.png',
      filename: 'chris-lopresto-dot-matrix-black-white.png',
      format: 'PNG',
    },
  },
  {
    title: 'Live performance',
    description: 'Chris playing a Yamaha keyboard onstage.',
    source: stagePhoto,
    alt: 'Panoramic photograph of Chris LoPresto performing at a Yamaha keyboard',
    filename: 'Chris-LoPresto-live-performance.webp',
    format: 'WebP',
  },
];

function CopyButton({ value, label }: { value: string; label: string }) {
  const [message, setMessage] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setMessage('Copied.');
    } catch {
      setMessage('Could not copy automatically. Select and copy the text.');
    }
  }
  return (
    <div className="press-copy">
      <button type="button" className="press-action" onClick={copy}>
        {label}
      </button>
      <span role="status">{message}</span>
    </div>
  );
}

function Bio({ id }: { id: keyof typeof bios }) {
  const [person, setPerson] = useState<Person>('third');
  const bio = bios[id];
  const text = bio[person];
  return (
    <article className="press-bio" aria-labelledby={'press-bio-' + id}>
      <div className="press-bio-heading">
        <h3 id={'press-bio-' + id}>{bio.title} bio</h3>
        <label>
          In the{' '}
          <Select
            variant="inline"
            value={person}
            aria-label={bio.title + ' bio voice'}
            onChange={(event) => setPerson(event.target.value === 'first' ? 'first' : 'third')}
          >
            <option value="first">1st</option>
            <option value="third">3rd</option>
          </Select>{' '}
          person
        </label>
      </div>
      <p>{text}</p>
      <CopyButton key={person} value={text} label={'Copy ' + bio.title.toLowerCase() + ' bio'} />
    </article>
  );
}

function PhotoGroup({ title, description, photos }: { title: string; description?: string; photos: Photo[] }) {
  return (
    <div className="press-photo-group">
      <div className="press-photo-heading">
        <h3>{title}</h3>
        {description && <p>{description}</p>}
      </div>
      <div className="press-assets">
        {photos.map((photo) => (
          <article key={photo.title} className="press-asset">
            <div className="press-asset-image" data-paper={photo.paper}>
              <img src={photo.source} alt={photo.alt} loading="lazy" decoding="async" />
            </div>
            <h4>{photo.title}</h4>
            <p>{photo.description}</p>
            <div className="press-asset-actions">
              <a href={photo.source} className="press-action" download={photo.filename}>
                Download {photo.format} <span aria-hidden="true">↓</span>
              </a>
              {photo.additionalDownload && (
                <a
                  href={photo.additionalDownload.source}
                  className="press-action"
                  download={photo.additionalDownload.filename}
                >
                  Download {photo.additionalDownload.format} <span aria-hidden="true">↓</span>
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function PressKit() {
  const [sharePalette, setSharePalette] = useState<Palette>(DEFAULT_PALETTE);
  return (
    <Page className="press-kit">
      <Page.Header title="Press Kit">
        <p>Photos, bios, and links for introductions, event pages, and features.</p>
        <p className="press-unlisted">This is an unlisted page. Anyone with the URL can access it.</p>
        <a className="press-action" href="/press-kit/portrait-tuner">
          Open portrait tuner
        </a>
      </Page.Header>

      <Page.Section aria-labelledby="press-photos">
        <h2 className="page-section-title" id="press-photos">
          Photos &amp; artwork
        </h2>
        <PhotoGroup
          title="Selected portrait treatment"
          description="The current share-card portrait treatment, with a finished palette background."
          photos={photos.filter((photo) => photo.featured)}
        />
        <PhotoGroup
          title="Finished portraits"
          description="Ready-to-use images with a complete background."
          photos={photos.filter((photo) => photo.format === 'JPEG')}
        />
        <PhotoGroup
          title="Transparent portraits"
          description="Full-resolution PNGs with no background. The muted backgrounds shown below are previews only."
          photos={photos.filter((photo) => photo.format === 'PNG' && !photo.featured)}
        />
        <PhotoGroup
          title="Dot-matrix portraits"
          description="Four palettes, each with a transparent vector SVG and high-resolution PNG."
          photos={photos.filter((photo) => photo.format === 'SVG')}
        />
        <PhotoGroup title="Performance photography" photos={photos.filter((photo) => photo.format === 'WebP')} />
      </Page.Section>

      <Page.Section aria-labelledby="press-bios">
        <h2 className="page-section-title" id="press-bios">
          Short bios
        </h2>
        <div className="press-bios">
          <Bio id="software" />
          <Bio id="music" />
        </div>
      </Page.Section>

      <Page.Section aria-labelledby="press-links">
        <h2 className="page-section-title" id="press-links">
          Links &amp; share cards
        </h2>
        <p>Choose the palette for the link preview, then copy the link or download the artwork.</p>
        <label className="press-share-palette">
          Share palette
          <Select
            aria-label="Share palette"
            value={sharePalette}
            onChange={(event) => {
              const selected = parsePalette(event.target.value);
              if (selected) setSharePalette(selected);
            }}
          >
            {Object.entries(palettes).map(([id, palette]) => (
              <option key={id} value={id}>
                {palette.label}
              </option>
            ))}
          </Select>
        </label>
        <div className="press-link-list">
          {[
            { title: 'Home', path: '/', art: 'home' },
            { title: 'Music', path: '/music', art: 'music' },
            { title: 'Good Things', path: '/good-things', art: 'good-things' },
            { title: 'Thoughts', path: '/thoughts', art: 'thoughts' },
            { title: 'Contact', path: '/contact', art: 'contact' },
          ].map(({ title, path, art }) => {
            const url = 'https://chrislopresto.com' + path + '?palette=' + sharePalette;
            const image = shareImagePath(art, sharePalette);
            return (
              <article key={path} className="press-link-item">
                <img src={image} alt={title + ' share card'} loading="lazy" decoding="async" />
                <h3>{title}</h3>
                <a href={url}>{url}</a>
                <div className="press-link-actions">
                  <CopyButton value={url} label={'Copy ' + title.toLowerCase() + ' link'} />
                  <a
                    className="press-action"
                    href={image}
                    download={'Chris-LoPresto-' + art + '-' + sharePalette + '-share.jpg'}
                  >
                    Download share card <span aria-hidden="true">↓</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </Page.Section>
    </Page>
  );
}
