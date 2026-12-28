import { useState } from 'react';
import type { MetaFunction } from 'react-router';
import { Page } from '../components/page/page';
import { Select } from '../components/select/select';
import dotPortrait from '../images/home-share-headshot-dot-matrix.svg';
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

const photos = [
  {
    title: 'Framed headshot',
    description: 'Cleaned-up portrait with print registration border.',
    source: framedHeadshot,
    alt: 'Chris LoPresto portrait with print registration border',
    filename: 'chris-lopresto-registration-portrait.jpg',
    format: 'JPEG',
  },
  {
    title: 'Isolated headshot',
    description: 'Transparent background for placement on your own layout.',
    source: isolatedHeadshot,
    alt: 'Chris LoPresto portrait on a transparent background',
    filename: 'chris-lopresto-transparent-headshot.png',
    format: 'PNG',
  },
  {
    title: 'Registration silhouette',
    description: 'Transparent portrait with contour-following print registration.',
    source: '/press-kit/chris-lopresto-registration-silhouette.png',
    alt: 'Chris LoPresto registration silhouette',
    filename: 'chris-lopresto-registration-silhouette.png',
    format: 'PNG',
  },
  {
    title: 'Teal + mint headshot',
    description: 'Transparent portrait with a teal and mint color treatment.',
    source: '/press-kit/chris-lopresto-teal-mint-headshot.png',
    alt: 'Chris LoPresto teal + mint headshot',
    filename: 'chris-lopresto-teal-mint-headshot.png',
    format: 'PNG',
  },
  {
    title: 'Sage + gold headshot',
    description: 'Transparent portrait with a sage and gold color treatment.',
    source: '/press-kit/chris-lopresto-sage-gold-headshot.png',
    alt: 'Chris LoPresto sage + gold headshot',
    filename: 'chris-lopresto-sage-gold-headshot.png',
    format: 'PNG',
  },
  {
    title: 'Dot-matrix portrait',
    description: 'Vector artwork based on the headshot.',
    source: dotPortrait,
    alt: 'Dot-matrix portrait of Chris LoPresto',
    filename: 'Chris-LoPresto-dot-matrix.svg',
    format: 'SVG',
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

export default function PressKit() {
  return (
    <Page className="press-kit">
      <Page.Header title="Press Kit">
        <p>Photos, bios, and links for introductions, event pages, and features.</p>
        <p className="press-unlisted">This is an unlisted page. Anyone with the URL can access it.</p>
      </Page.Header>

      <Page.Section aria-labelledby="press-photos">
        <h2 className="page-section-title" id="press-photos">
          Photos &amp; artwork
        </h2>
        <div className="press-assets">
          {photos.map((photo) => (
            <article key={photo.title} className="press-asset">
              <div className="press-asset-image">
                <img src={photo.source} alt={photo.alt} loading="lazy" decoding="async" />
              </div>
              <h3>{photo.title}</h3>
              <p>{photo.description}</p>
              <a href={photo.source} className="press-action" download={photo.filename}>
                Download {photo.format} <span aria-hidden="true">↓</span>
              </a>
            </article>
          ))}
        </div>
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
        <div className="press-link-list">
          {[
            { title: 'Home', path: '/', art: 'home' },
            { title: 'Music', path: '/music', art: 'music' },
          ].map(({ title, path, art }) => {
            const url = 'https://chrislopresto.com' + path;
            return (
              <article key={path} className="press-link-item">
                <img src={'/sharing/' + art + '-v2.jpg'} alt={title + ' share card'} loading="lazy" decoding="async" />
                <h3>{title}</h3>
                <a href={url}>{url}</a>
                <div className="press-link-actions">
                  <CopyButton value={url} label={'Copy ' + title.toLowerCase() + ' link'} />
                  <a
                    className="press-action"
                    href={'/sharing/' + art + '-v2.jpg'}
                    download={'Chris-LoPresto-' + art + '-share.jpg'}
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
