import { useEffect, useRef, useState, type ReactNode } from 'react';
import { css } from '../../styled-system/css';
import { musicRootCss } from './theme';
import {
  contactParts,
  education,
  flagshipVideo,
  galleryPhotos,
  gear,
  identityLines,
  lenaHallPhotoCoverage,
  recordingCredits,
  reelVideos,
  soundcloudTracks,
  streamingReleases,
  techHighlights,
  tvCredits,
  xFactorVideo,
} from './content';
import type { StreamingRelease, VideoContent } from './content';
import { VideoFacade } from './components/media-embed/media-embed';
import { AudioEmbed, type AudioSource } from './components/media-embed/audio-embed';
import { ServiceToggle, type StreamingService } from './components/service-toggle/service-toggle';
import { ObfuscatedContact } from './components/obfuscated-contact/obfuscated-contact';
import { MusicSection, SectionHeading } from './components/music-section/music-section';
import { GigTriangle } from './components/gig-triangle/gig-triangle';
import { MusicDotArt } from './components/music-dot-art/music-dot-art';
import { GearRoster } from './components/gear-roster/gear-roster';
import { musicCategories, musicSectionFromHash } from './music-navigation';
import { CategoryNavigation, useCategorySection } from '../components/category-navigation/category-navigation';
import { DotIcon } from '../components/dot-icon/dot-icon';
import stagePhoto from './images/music-stage-muted-cropped.webp';
import stagePanorama from './images/music-stage-panorama.webp';
import studioSoloPhoto from './images/chris-lopresto-studio-solo.jpg';
import lettermanRigPhoto from './images/chris-lopresto-letterman-rig.jpg';
import salvagePhoto from './images/chris-lopresto-salvage.jpg';
import earlyGigPhoto from './images/chris-lopresto-early-gig.jpg';
import hennessyPhoto from './images/hennessy-beijing.webp';

type PerformanceStill = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  logo?: boolean;
};

type Performance = {
  id: string;
  name: string;
  shortName: string;
  detail?: string;
  date?: string;
  dateLabel?: string;
  datePrecision?: 'day' | 'month' | 'year';
  dateSource?: string;
  stills?: PerformanceStill[];
  venue?: string;
  links?: Array<{ label: string; href: string }>;
  videos: VideoContent[];
};

/** Only documented performance dates are used. An upload date is not
 * a performance date. Partial dates keep their original precision.
 */
const performances: Performance[] = [
  {
    id: 'letterman',
    name: 'Late Show with David Letterman',
    shortName: 'Late Show with David Letterman',
    date: '2011-05-10',
    dateLabel: 'May 10, 2011',
    datePrecision: 'day',
    dateSource: 'https://www.inquirer.com/philly/entertainment/20110510_TV_Today.html',
    videos: [flagshipVideo],
  },
  {
    id: 'kimmel',
    name: 'Jimmy Kimmel Live!',
    shortName: 'Jimmy Kimmel Live!',
    detail: 'Roc Nation / Epic Records recording artist Hugo.',
    date: '2010-10-12',
    dateLabel: 'Oct 12, 2010',
    datePrecision: 'day',
    dateSource: 'https://www.latimes.com/archives/la-xpm-2010-oct-12-la-et-tvtalk12-20101012-story.html',
    videos: reelVideos.filter((video) => video.provider === 'vimeo'),
  },
  {
    id: 'lena-hall-54-below',
    name: 'Lena Hall — Somebody',
    shortName: 'Lena Hall · Feinstein’s/54 Below',
    detail: 'Depeche Mode cover.',
    date: '2015-12-05',
    dateLabel: 'Dec 5, 2015',
    datePrecision: 'day',
    venue: 'Feinstein’s/54 Below · New York City',
    links: [{ label: 'Watch on YouTube', href: 'https://youtu.be/9UvB1X_ku4w?is=s51SqOBa4lwKUYYv' }],
    videos: [],
  },
  {
    id: 'caleb-hawley',
    name: 'GIG with Caleb Hawley — Full Out',
    shortName: 'GIG with Caleb Hawley',
    detail: 'Keyboards / vocals.',
    date: '2011-03-06',
    dateLabel: 'Mar 6, 2011',
    datePrecision: 'day',
    dateSource: 'https://www.gigtheshow.com/fullshows',
    venue: 'Highline Ballroom · New York City',
    links: [
      { label: 'Watch on YouTube', href: 'https://www.youtube.com/watch?v=inBNf_YfmSM' },
      { label: 'Official show archive', href: 'https://www.gigtheshow.com/fullshows' },
    ],
    videos: [],
  },
  ...reelVideos
    .filter((video) => video.provider !== 'vimeo')
    .map((video): Performance => {
      const metadata: Partial<
        Record<
          string,
          Pick<
            Performance,
            'id' | 'shortName' | 'date' | 'dateLabel' | 'datePrecision' | 'dateSource' | 'stills' | 'venue'
          >
        >
      > = {
        'eQT-dIrLnjU': {
          id: 'mekong',
          shortName: 'Hugo · Music video shoot',
          date: '2010',
          dateLabel: '2010',
          datePrecision: 'year',
        },
        hu55FP2DB5g: {
          id: 'rockwood',
          shortName: 'Hugo · Rockwood Music Hall',
          date: '2010-08',
          dateLabel: 'Aug 2010',
          datePrecision: 'month',
          dateSource: 'https://www.concertarchives.org/bands/hugo?year=2010',
        },
        'L-5vFTePPSc': {
          id: 'stephanie-white',
          shortName: 'Session - Rockwood Music Hall',
          date: '2010-08',
          dateLabel: 'Aug 2010',
          datePrecision: 'month',
        },
      };
      return {
        ...(metadata[video.id] ?? { id: video.id, shortName: video.title }),
        name: video.title,
        videos: [video],
      };
    }),
  ...tvCredits.slice(2, 4).map((credit): Performance => {
    const metadata: Partial<
      Record<
        string,
        Pick<
          Performance,
          'id' | 'shortName' | 'date' | 'dateLabel' | 'datePrecision' | 'dateSource' | 'stills' | 'venue'
        >
      >
    > = {
      'Hennessy Art Of Mixing / MTV Asia': {
        id: 'mtv-asia',
        shortName: 'Hennessy Artistry',
        date: '2010-09-04',
        dateLabel: 'Sep 4, 2010',
        datePrecision: 'day',
        venue: 'National Indoor Stadium · Beijing',
        stills: [
          {
            src: hennessyPhoto,
            width: 1100,
            height: 733,
            alt: 'Hennessy Artistry concert stage under magenta lighting before a packed audience',
            caption: 'Hennessy Artistry Beijing',
          },
        ],
      },
      'X Factor / US Season 1': {
        id: 'x-factor',
        shortName: 'X Factor',
        date: '2011-10',
        dateLabel: 'Oct 2011',
        datePrecision: 'month',
        dateSource:
          'https://www.latimes.com/archives/blogs/show-tracker/story/2011-10-14/the-x-factor-recap-our-first-visit-to-the-judges-homes',
      },
    };
    return {
      ...(metadata[credit.show] ?? { id: credit.show.toLowerCase().replace(/\W+/g, '-'), shortName: credit.show }),
      name: credit.show,
      detail: credit.detail,
      videos: credit.show === 'X Factor / US Season 1' ? [xFactorVideo] : [],
    };
  }),
];

const timeline = [
  ...performances.filter((performance) => performance.date).sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')),
  ...performances.filter((performance) => !performance.date),
];

function audioSourceFor(release: StreamingRelease, service: StreamingService): AudioSource {
  if (service === 'spotify') {
    return { provider: 'spotify', kind: release.kind, id: release.spotifyId };
  }
  return {
    provider: 'apple-music',
    kind: release.kind,
    albumId: release.appleMusicAlbumId,
    trackId: release.appleMusicTrackId,
  };
}

/** The sleeve mark borrows the signature orange disc and three print
 * registration offsets. The artist is already named in the record title. */
function RecordDisc({ initials }: { initials: string }) {
  return (
    <span className="music-record-disc" aria-hidden="true">
      <span>{initials}</span>
    </span>
  );
}

function PerformanceDate({ performance }: { performance: Performance }) {
  return performance.date ? (
    <time
      dateTime={performance.date}
      data-date-precision={performance.datePrecision}
      title={performance.dateSource ? `Source: ${performance.dateSource}` : undefined}
    >
      {performance.dateLabel}
    </time>
  ) : null;
}

function PerformanceCard({ performance, active }: { performance: Performance; active: boolean }) {
  return (
    <article
      className="music-performance music-timeline-event"
      id={`performance-${performance.id}`}
      data-active={active}
    >
      {performance.date && (
        <div className="music-timeline-date">
          <PerformanceDate performance={performance} />
        </div>
      )}
      <div className="music-performance-heading">
        <h3>{performance.name}</h3>
      </div>
      {performance.venue && <p className="music-performance-venue">{performance.venue}</p>}
      {performance.detail && <p className="music-media-note">{performance.detail}</p>}
      {performance.links && (
        <ul className="music-source-links">
          {performance.links.map((link) => (
            <li key={link.href}>
              <a className="music-inline-link" href={link.href} target="_blank" rel="noreferrer">
                {link.label} <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {performance.stills && (
        <div
          className={`music-performance-stills ${performance.stills.length > 1 ? 'music-performance-stills--paired' : ''}`}
        >
          {performance.stills.map((still) => (
            <figure key={still.src} className={still.logo ? 'music-performance-logo' : 'music-performance-still'}>
              <img src={still.src} alt={still.alt} width={still.width} height={still.height} loading="lazy" />
              {still.caption && <figcaption>{still.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}
      {performance.videos.length > 0 && (
        <div className="music-video-grid">
          {performance.videos.map((video) => (
            <div className="music-video" key={video.id}>
              <VideoFacade video={video} variant="card" />
              {video.title !== performance.name && (
                <h4>{video.title.replace(/ · Live on Letterman$| — Jimmy Kimmel Live!$/, '')}</h4>
              )}
              {/* The two Kimmel clips describe the same appearance. Its
                 artist credit is displayed once in the performance header. */}
              {!performance.detail && <p className="music-media-note">{video.caption}</p>}
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

type PhotoPrintProps = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  loading?: 'lazy' | 'eager';
  caption?: ReactNode;
  hand?: ReactNode;
};

/** Photographs keep their natural aspect ratio, with captions outside the
 * print frame instead of boxed inside a generic UI card. */
function PhotoPrint({ src, alt, width, height, loading, caption, hand }: PhotoPrintProps) {
  return (
    <figure className="music-photo-print">
      <div className="music-photo-image">
        <img src={src} alt={alt} width={width} height={height} loading={loading} />
      </div>
      {(caption || hand) && (
        <figcaption>
          {caption && <span>{caption}</span>}
          {hand && <span className="music-photo-annotation">{hand}</span>}
        </figcaption>
      )}
    </figure>
  );
}

function PerformanceCollection({ items, active }: { items: Performance[]; active: string | null }) {
  return (
    <div className="music-performance-timeline">
      <nav aria-label="Performance timeline" className="music-timeline-index">
        <ol>
          {items.map((performance) => (
            <li key={performance.id}>
              <a
                href={`#performance-${performance.id}`}
                aria-current={active === performance.id ? 'location' : undefined}
              >
                <PerformanceDate performance={performance} />
                <span>{performance.shortName}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="music-timeline-events">
        {items.map((performance) => (
          <PerformanceCard key={performance.id} performance={performance} active={active === performance.id} />
        ))}
      </div>
    </div>
  );
}

export function MusicPage() {
  const [service, setService] = useState<StreamingService>('spotify');
  const [activePerformance, setActivePerformance] = useState<string | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const activeSection = useCategorySection({
    page: 'music',
    pageRef,
    categories: musicCategories,
    resolveHash: musicSectionFromHash,
  });

  // Track the event within the active performance section at the same
  // reading edge as the shared category navigator.
  useEffect(() => {
    const page = pageRef.current;
    const header =
      document.querySelector<HTMLElement>('.site-header-stack') ??
      document.querySelector<HTMLElement>('.site-global-header');
    if (!page) return;
    let frame = 0;
    const update = () => {
      let currentPerformance: string | null = null;
      if (activeSection === 'performances') {
        const dock = document.querySelector<HTMLElement>('.music-section-dock');
        const readingEdge =
          Math.max(header?.getBoundingClientRect().bottom ?? 0, dock?.getBoundingClientRect().bottom ?? 0) + 32;
        for (const performance of timeline) {
          const event = page.querySelector<HTMLElement>(`#performance-${performance.id}`);
          if (event && event.getBoundingClientRect().top <= readingEdge) currentPerformance = performance.id;
        }
        if (!currentPerformance && timeline.length) currentPerformance = timeline[0].id;
      }
      setActivePerformance(currentPerformance);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(onScroll);
    observer.observe(page);
    if (header) observer.observe(header);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [activeSection]);

  useEffect(() => {
    if (!activePerformance) return;
    const index = pageRef.current?.querySelector<HTMLElement>('.music-timeline-index');
    const link = index?.querySelector<HTMLElement>(`a[href="#performance-${activePerformance}"]`);
    if (!index || !link || index.clientHeight === 0) return;
    const rail = index.getBoundingClientRect();
    const current = link.getBoundingClientRect();
    if (current.top < rail.top) index.scrollTop -= rail.top - current.top;
    else if (current.bottom > rail.bottom) index.scrollTop += current.bottom - rail.bottom;
  }, [activePerformance]);

  return (
    <div
      className={`music-page ${css(musicRootCss)}`}
      ref={pageRef}
      data-category-page="music"
      data-active-section={activeSection}
    >
      <section className="music-hero" aria-labelledby="music-title">
        <div className="music-hero-copy">
          <div className="music-hero-heading">
            <div>
              <h1 id="music-title" className="music-hero-accessible-title">
                Music
              </h1>
              <p className="music-hero-credential">
                <span>Session musician ·</span> <span>keyboards / vocals</span>
              </p>
            </div>
            <MusicDotArt kind="keyboard" />
          </div>
        </div>
        <figure className="music-stage-portrait">
          <picture>
            <source media="(min-width: 900px)" srcSet={stagePanorama} width={2200} height={880} />
            <img
              src={stagePhoto}
              alt="Chris LoPresto playing a Yamaha keyboard onstage beside strings of lights"
              width={1600}
              height={1000}
              fetchPriority="high"
            />
          </picture>
        </figure>
      </section>

      <CategoryNavigation
        items={musicCategories}
        activeSection={activeSection}
        label="Music sections"
        className="music-jump-nav"
      />

      <MusicSection id="performances" aria-labelledby="performances-title">
        <span className="music-anchor-alias" id="videos" aria-hidden="true" />
        <span className="music-anchor-alias" id="television" aria-hidden="true" />
        <SectionHeading id="performances-title" mark="broadcast">
          Performances
        </SectionHeading>
        <PerformanceCollection items={timeline} active={activePerformance} />
      </MusicSection>

      <MusicSection id="recordings" aria-labelledby="recordings-title">
        <SectionHeading id="recordings-title" mark="record">
          Recordings
        </SectionHeading>
        <p className="music-media-note">Selected session work. Pick your player.</p>
        <ServiceToggle value={service} onChange={setService} css={{ marginBlock: 'var(--site-spacing-sm)' }} />

        <ul className="music-track-list">
          {streamingReleases.map((release) => (
            <li key={release.no}>
              <div className="music-track-heading">
                <RecordDisc initials={release.label} />
                <div className="music-record-meta">
                  <h3>{release.title}</h3>
                  <p>{release.role}</p>
                </div>
              </div>
              <p className="music-media-note">
                {release.memoParts
                  ? release.memoParts.map((part, index) =>
                      typeof part === 'string' ? (
                        part
                      ) : (
                        <a key={index} className="music-inline-link" href={part.href}>
                          {part.text}
                        </a>
                      ),
                    )
                  : release.memo}
              </p>
              <AudioEmbed key={service} source={audioSourceFor(release, service)} title={release.title} />
            </li>
          ))}
          {recordingCredits.map((credit) => (
            <li key={credit.title} className="music-recording-credit" id="recording-forever-young">
              <div className="music-track-heading">
                <RecordDisc initials={credit.label} />
                <div className="music-record-meta">
                  <h3>{credit.title}</h3>
                  <p>{credit.role}</p>
                </div>
              </div>
              <p className="music-media-note">{credit.memo}</p>
              <blockquote className="music-credit-quote">
                <p>“{credit.quote}”</p>
                <cite>
                  <a className="music-inline-link" href={credit.source} target="_blank" rel="noreferrer">
                    Benjamin Wagner · Track-by-track notes <span aria-hidden="true">↗</span>
                  </a>
                </cite>
              </blockquote>
            </li>
          ))}
        </ul>

        <h3 className="music-subheading">Unreleased · SoundCloud</h3>
        <ul className="music-track-list">
          {soundcloudTracks.map((track) => (
            <li key={track.no}>
              <div className="music-track-heading">
                <RecordDisc initials="CL" />
                <div className="music-record-meta">
                  <h4>{track.title}</h4>
                  <p>{track.role}</p>
                </div>
              </div>
              <p className="music-media-note">{track.memo}</p>
              <AudioEmbed
                source={{ provider: 'soundcloud', kind: 'track', id: track.soundcloudTrackId }}
                title={track.title}
              />
            </li>
          ))}
        </ul>
      </MusicSection>

      <MusicSection id="gear" aria-labelledby="gear-title">
        <span className="music-anchor-alias" id="fine-print" aria-hidden="true" />
        <SectionHeading id="gear-title" mark="gear">
          Gear
        </SectionHeading>
        <GearRoster groups={gear} />
      </MusicSection>

      <MusicSection id="technology" aria-labelledby="technology-title">
        <SectionHeading id="technology-title" mark="technology">
          Technology
        </SectionHeading>
        <ul className="music-tech-list">
          {techHighlights.map((item) => (
            <li key={item}>{item.includes('·') ? <strong>{item}</strong> : item}</li>
          ))}
        </ul>
      </MusicSection>

      <MusicSection id="background" aria-labelledby="background-title">
        <SectionHeading id="background-title" mark="background">
          Background
        </SectionHeading>
        <div className="music-backstory">
          <p className="music-media-note">
            {identityLines
              .slice(1)
              .map((line) => line.replace(/\.$/, ''))
              .join(' · ')}
          </p>
          <p className="music-media-note">Live, studio, touring, technology; pop, folk, Latin.</p>
          <p className="music-media-note">
            {education.school}, {education.university}
          </p>
          <ul className="music-degrees music-media-note">
            {education.degrees.map((degree) => (
              <li key={degree.kind}>
                {degree.kind} — {degree.detail}
              </li>
            ))}
          </ul>
        </div>
      </MusicSection>

      <MusicSection id="photos" aria-labelledby="photos-title">
        <SectionHeading id="photos-title" mark="camera">
          Photos
        </SectionHeading>
        <article className="music-photo-coverage" id="lena-hall-photo-coverage" aria-labelledby="lena-hall-photo-title">
          <h3 id="lena-hall-photo-title">{lenaHallPhotoCoverage.title}</h3>
          <p className="music-media-note">
            {lenaHallPhotoCoverage.date} · Photos by {lenaHallPhotoCoverage.credit}
          </p>
          <ul className="music-source-links">
            {lenaHallPhotoCoverage.photos.map((photo) => (
              <li key={photo.href}>
                <a className="music-inline-link" href={photo.href} target="_blank" rel="noreferrer">
                  {photo.title} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
          <a
            className="music-inline-link music-source-article"
            href={lenaHallPhotoCoverage.source}
            target="_blank"
            rel="noreferrer"
          >
            View original BroadwayWorld photo coverage <span aria-hidden="true">↗</span>
          </a>
        </article>
        <div className="music-photo-gallery">
          <div>
            <PhotoPrint
              src={studioSoloPhoto}
              alt="Chris LoPresto alone at a grand piano in a dark rehearsal room"
              width={600}
              height={600}
              loading="lazy"
              caption="Studio solitude."
              hand="2012"
            />
          </div>
          <div>
            <PhotoPrint
              src={lettermanRigPhoto}
              alt="Letterman stage rig: Hammond B3 organ, drum kit, and MacBook on a road case at the Ed Sullivan Theater"
              loading="lazy"
              caption={
                <>
                  <strong>Old school + new school — Ed Sullivan Theater, 2011.</strong>
                  <br />
                  Touring rig with a B3 upgrade for Letterman
                </>
              }
              hand="It's always best to blend the decades"
            />
          </div>
          {galleryPhotos.map((photo) => (
            <div key={photo.src}>
              <PhotoPrint
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading="lazy"
                caption={photo.caption}
                hand={photo.hand}
              />
            </div>
          ))}
          <div>
            <PhotoPrint
              src={salvagePhoto}
              alt="Chris LoPresto sitting cross-legged on a brick street playing a wrecked upright piano"
              loading="lazy"
              caption={
                <>
                  <strong>Anything sounds good if you commit.</strong>
                  <br />
                  Some ideas come easy. Some you have to work for.
                </>
              }
              hand="Live, no overdubs"
            />
          </div>
          <div>
            <PhotoPrint
              src={earlyGigPhoto}
              alt="A Kodachrome photo of Chris LoPresto as a baby reaching up to the keys of a mahogany upright piano"
              width={689}
              height={519}
              loading="lazy"
              caption="Early residency."
              hand="1982 · Always the piano."
            />
          </div>
        </div>
      </MusicSection>

      <MusicSection id="contact" aria-labelledby="contact-title">
        <span className="music-anchor-alias" id="booking" aria-hidden="true" />
        <SectionHeading id="contact-title" mark="contact">
          Contact
        </SectionHeading>
        <div className="music-contact-grid">
          <div>
            <ObfuscatedContact contact={contactParts} />
            <p className="music-media-note music-contact-note">
              <span>
                <DotIcon name="human" size={18} /> Humans only.
              </span>
              <span>
                <span className="music-no-bots-icon">
                  <DotIcon name="robot" size={18} />
                </span>{' '}
                Please no bots.
              </span>
            </p>
          </div>
          <figure>
            <GigTriangle />
          </figure>
        </div>
      </MusicSection>
    </div>
  );
}
