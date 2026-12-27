import { useEffect, useRef, useState } from 'react';
import { css } from '../../styled-system/css';
import { musicRootCss } from './theme';
import {
  contactParts,
  education,
  flagshipVideo,
  galleryPhotos,
  gear,
  identityLines,
  reelVideos,
  soundcloudTracks,
  streamingReleases,
  techHighlights,
  tvCredits,
} from './content';
import type { StreamingRelease, VideoContent } from './content';
import { VideoFacade } from './components/media-embed/media-embed';
import { AudioEmbed, type AudioSource } from './components/media-embed/audio-embed';
import { ServiceToggle, type StreamingService } from './components/service-toggle/service-toggle';
import { ObfuscatedContact } from './components/obfuscated-contact/obfuscated-contact';
import { MusicSection, SectionHeading, TippedPhoto } from './components/music-section/music-section';
import { GigTriangle } from './components/gig-triangle/gig-triangle';
import { MusicDotArt } from './components/music-dot-art/music-dot-art';
import studioSoloPhoto from './images/chris-lopresto-studio-solo.jpg';
import lettermanRigPhoto from './images/chris-lopresto-letterman-rig.jpg';
import salvagePhoto from './images/chris-lopresto-salvage.jpg';
import earlyGigPhoto from './images/chris-lopresto-early-gig.jpg';

const sections = [
  { id: 'performances', label: 'Performances' },
  { id: 'recordings', label: 'Recordings' },
  { id: 'gear', label: 'Gear' },
  { id: 'photos', label: 'Photos' },
  { id: 'contact', label: 'Contact' },
] as const;

type SectionId = (typeof sections)[number]['id'];

type Performance = {
  name: string;
  detail?: string;
  date?: string;
  dateLabel?: string;
  videos: VideoContent[];
};

/** Only performance dates documented in the source are used for chronology.
 * Upload dates do not establish when a gig actually took place.
 */
const performances: Performance[] = [
  {
    name: 'Late Night with David Letterman',
    date: '2011-05-10',
    dateLabel: 'May 10, 2011',
    videos: [flagshipVideo],
  },
  {
    name: 'Jimmy Kimmel Live!',
    detail: 'Roc Nation / Epic Records recording artist Hugo.',
    videos: reelVideos.filter((video) => video.provider === 'vimeo'),
  },
  ...reelVideos.filter((video) => video.provider !== 'vimeo').map((video) => ({ name: video.title, videos: [video] })),
  ...tvCredits.slice(2).map((credit) => ({
    name: credit.show,
    detail: credit.detail,
    videos: [],
  })),
];

const datedPerformances = performances
  .filter((performance) => performance.date)
  .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
const undatedPerformances = performances.filter((performance) => !performance.date);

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

function PerformanceCard({ performance }: { performance: Performance }) {
  return (
    <article className="music-performance">
      <div className="music-performance-heading">
        <h3>{performance.name}</h3>
        {performance.date && <time dateTime={performance.date}>{performance.dateLabel}</time>}
      </div>
      {performance.detail && <p className="music-media-note">{performance.detail}</p>}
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

function PerformanceCollection({ items }: { items: Performance[] }) {
  return (
    <div className="music-performance-grid">
      {items.map((performance) => (
        <PerformanceCard key={performance.name} performance={performance} />
      ))}
    </div>
  );
}

export function MusicPage() {
  const [service, setService] = useState<StreamingService>('spotify');
  const [activeSection, setActiveSection] = useState<SectionId>('performances');
  const pageRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  // Keep the local navigation docked exactly to the shared sticky header,
  // even when a viewport resize or font load changes either layout.
  useEffect(() => {
    const page = pageRef.current;
    const nav = navRef.current;
    const header = document.querySelector<HTMLElement>('.site-global-header');
    if (!page || !nav) return;
    let frame = 0;
    const measure = () => {
      page.style.setProperty('--music-header-offset', `${header?.getBoundingClientRect().height ?? 0}px`);
      page.style.setProperty('--music-nav-height', `${nav.getBoundingClientRect().height}px`);
    };
    const update = () => {
      const navBottom = (header?.getBoundingClientRect().height ?? 0) + nav.getBoundingClientRect().height + 24;
      let current: SectionId = sections[0].id;
      for (const { id } of sections) {
        const section = page.querySelector<HTMLElement>(`#${id}`);
        if (section && section.getBoundingClientRect().top <= navBottom) current = id;
      }
      setActiveSection(current);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(() => {
      measure();
      update();
    });
    observer.observe(nav);
    if (header) observer.observe(header);
    measure();
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={`music-page ${css(musicRootCss)}`} ref={pageRef}>
      <section className="music-hero" aria-labelledby="music-title">
        <div>
          <div className="music-hero-heading">
            <div>
              <h1 id="music-title">Music</h1>
              <p className="music-hero-credential">Session musician · keyboards / vocals</p>
            </div>
            <MusicDotArt kind="keyboard" />
          </div>
          <dl className="music-rider">
            <div>
              <dt>Also play</dt>
              <dd>Piano, synths, guitars, bass, flute</dd>
            </div>
            <div>
              <dt>Genres</dt>
              <dd>Rock, jazz, singer/songwriter</dd>
            </div>
          </dl>
        </div>
        <TippedPhoto
          css={{ maxWidth: '100%' }}
          src={studioSoloPhoto}
          alt="Chris LoPresto alone at a grand piano in a dark rehearsal room"
          width={600}
          height={600}
          caption="Studio solitude."
          hand="2012"
        />
      </section>

      <nav aria-label="Music sections" className="music-jump-nav" ref={navRef}>
        {sections.map(({ id, label }) => (
          <a key={id} href={`#${id}`} aria-current={activeSection === id ? 'location' : undefined}>
            {label}
          </a>
        ))}
      </nav>

      <MusicSection id="performances" aria-labelledby="performances-title">
        <span className="music-anchor-alias" id="videos" aria-hidden="true" />
        <span className="music-anchor-alias" id="television" aria-hidden="true" />
        <SectionHeading id="performances-title" mark="broadcast">
          Performances
        </SectionHeading>
        <PerformanceCollection items={[...datedPerformances, ...undatedPerformances]} />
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
                <h3>{release.title}</h3>
                <p>{release.role}</p>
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
              {release.subTracks && (
                <ul className="music-subtracks">
                  {release.subTracks.map((subTrack) => (
                    <li key={subTrack}>{subTrack}</li>
                  ))}
                </ul>
              )}
              <AudioEmbed
                key={service}
                source={audioSourceFor(release, service)}
                title={release.title}
                css={{ marginTop: 'var(--site-spacing-sm)' }}
              />
            </li>
          ))}
        </ul>

        <h3 className="music-subheading">Unreleased · SoundCloud</h3>
        <ul className="music-track-list">
          {soundcloudTracks.map((track) => (
            <li key={track.no}>
              <div className="music-track-heading">
                <h4>{track.title}</h4>
                <p>{track.role}</p>
              </div>
              <p className="music-media-note">{track.memo}</p>
              <AudioEmbed
                source={{ provider: 'soundcloud', kind: 'track', id: track.soundcloudTrackId }}
                title={track.title}
                css={{ marginTop: 'var(--site-spacing-sm)' }}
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
        <div className="music-gear-grid">
          <div>
            <h3>Instruments</h3>
            <dl className="music-gear-list">
              {gear.map((item) => (
                <div key={item.kind}>
                  <dt>{item.kind}</dt>
                  <dd>
                    <ul>
                      {item.items.map((instrument) => (
                        <li key={instrument.name}>
                          {instrument.url ? (
                            <a className="music-inline-link" href={instrument.url}>
                              {instrument.name}
                            </a>
                          ) : (
                            instrument.name
                          )}
                        </li>
                      ))}
                    </ul>
                    {item.aside && <p className="music-media-note">{item.aside}</p>}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3>Technology</h3>
            <ul className="music-tech-list">
              {techHighlights.map((item) => (
                <li key={item}>{item.includes('·') ? <strong>{item}</strong> : item}</li>
              ))}
            </ul>
            <div className="music-backstory">
              <h3>Background</h3>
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
          </div>
        </div>
      </MusicSection>

      <MusicSection id="photos" aria-labelledby="photos-title">
        <SectionHeading id="photos-title" mark="camera">
          Photos
        </SectionHeading>
        <div className="music-photo-gallery">
          <div>
            <TippedPhoto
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
              css={{ maxWidth: '100%' }}
            />
          </div>
          {galleryPhotos.map((photo) => (
            <div key={photo.src}>
              <TippedPhoto
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading="lazy"
                caption={photo.caption}
                hand={photo.hand}
                css={{ maxWidth: '100%' }}
              />
            </div>
          ))}
          <div>
            <TippedPhoto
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
              css={{ maxWidth: '100%' }}
            />
          </div>
          <div>
            <TippedPhoto
              src={earlyGigPhoto}
              alt="A Kodachrome photo of Chris LoPresto as a baby reaching up to the keys of a mahogany upright piano"
              width={689}
              height={519}
              loading="lazy"
              caption="Early residency."
              hand="1982 · Always the piano."
              css={{ maxWidth: '100%' }}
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
            <p className="music-media-note music-contact-note">Humans only. Please no bots.</p>
          </div>
          <figure>
            <GigTriangle />
          </figure>
        </div>
      </MusicSection>
    </div>
  );
}
