import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '../../components/button/button';
import { Card } from '../../components/card/card';
import { FilterList } from '../../components/filter-list/filter-list';
import { Heading } from '../../components/heading/heading';
import { Link } from '../../components/link/link';
import { Page } from '../../components/page/page';
import flowIcons from '../../images/tap-to-play/flow-icons.svg?raw';
import '../../styles/tap-to-play.css';

export const meta = () => [{ title: 'Tap to play | Chris LoPresto' }, { name: 'robots', content: 'noindex' }];

const photo = '/tap-to-play/room.png';
const width = 2172;
const height = 724;

// Measured in original panorama pixels. The paths follow the equipment silhouettes.
const parts = [
  {
    name: 'NFC reader',
    title: 'NFC reader',
    x: 1903,
    y: 608,
    w: 40,
    h: 24,
    span: 180,
    path: 'M1885 598 Q1886 596 1891 596 L1917 596 Q1921 596 1922 600 L1924 615 Q1924 620 1918 620 H1888 Q1883 620 1884 615 Z',
    detail:
      'The ACS ACR1552U USB reader detects the unique ID of each card. The card contains no audio: its ID tells the Raspberry Pi which album or song to play.',
  },
  {
    name: 'Raspberry Pi',
    title: 'Raspberry Pi 5',
    x: 2037,
    y: 264,
    w: 51,
    h: 24,
    span: 180,
    path: 'M2013 259 L2027 253 L2058 253 Q2062 253 2063 257 V270 Q2063 274 2058 274 H2014 Z',
    detail:
      'The little black computer runs the NFC card service and Music Assistant. When a card is tapped, it looks up the saved selection and requests playback over the home network.',
  },
  {
    name: 'WiiM Amp',
    title: 'WiiM Amp',
    x: 663,
    y: 590,
    w: 111,
    h: 60,
    span: 216,
    path: 'M610 567 L630 557 L687 560 L716 582 Q719 585 718 592 L717 610 Q717 616 710 617 L633 620 Q626 620 621 615 L608 602 L608 572 Q608 568 610 567 Z',
    detail:
      'A network streamer and amplifier in a single box. Music Assistant controls it over Wi-Fi, and ordinary speaker wire connects it to the two passive speakers.',
  },
  {
    name: 'Left speaker',
    title: 'Left Mirage speaker',
    x: 103,
    y: 244,
    w: 82,
    h: 92,
    span: 210,
    path: 'M104 198 C126 198 143 218 144 242 C145 264 135 283 121 289 L77 290 Q62 280 62 251 C61 222 77 198 104 198 Z',
    detail:
      'One of a pair of passive Mirage speakers from my dad. The WiiM Amp drives the left channel directly through speaker cable; the speaker needs no separate power or network connection.',
  },
  {
    name: 'Right speaker',
    title: 'Right Mirage speaker',
    x: 1170,
    y: 255,
    w: 79,
    h: 86,
    span: 210,
    path: 'M1170 212 C1192 212 1207 230 1209 254 C1210 275 1200 293 1185 297 H1153 Q1131 291 1130 258 C1130 232 1145 212 1170 212 Z',
    detail:
      'The matching right-channel speaker sits on the second bookcase. Spacing the pair across the room gives the music a proper stereo image.',
  },
];

const cardPhotos = [
  {
    src: '/tap-to-play/cards-albums.webp',
    alt: 'Eight album cards with printed cover artwork and album titles',
    caption: 'Albums',
  },
  {
    src: '/tap-to-play/cards-tracks.webp',
    alt: 'Eight song cards with individual song titles and symbols',
    caption: 'Individual tracks',
  },
  {
    src: '/tap-to-play/cards-collection.webp',
    alt: 'The album and song cards spread out together',
    caption: 'The collection',
  },
];

function Cards() {
  return (
    <section className="stereo-cards" aria-labelledby="stereo-cards-heading">
      <Heading id="stereo-cards-heading" as="h2" variant="heading">
        Music cards
      </Heading>
      <div className="stereo-card-photos">
        {cardPhotos.map(({ src, alt, caption }) => (
          <figure key={src}>
            <Link href={src} className="stereo-photo-link" aria-label={`View larger photo: ${caption}`}>
              <img src={src} width={1440} height={1440} alt={alt} loading="lazy" decoding="async" />
            </Link>
            <figcaption>{caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

// The close-up is twice as wide as it is high. CSS background-position
// percentages refer to the leftover space, not the original image coordinates.
function cropPosition(center: number, total: number, span: number) {
  return Math.max(0, Math.min(100, ((center - span / 2) / (total - span)) * 100));
}

function Equipment() {
  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const clipId = useId();
  const detailsId = useId();
  const part = selected === null ? undefined : parts[selected];
  const select = (index: number) => setSelected((current) => (current === index ? null : index));

  return (
    <figure className="stereo-tour">
      <div className="stereo-toolbar">
        <Button
          aria-expanded={visible}
          aria-controls={detailsId}
          onClick={() => {
            setVisible((current) => !current);
            setSelected(null);
          }}
        >
          {visible ? 'Hide equipment' : 'Show equipment'}
        </Button>
      </div>
      <div className="stereo-stage" data-equipment-visible={visible}>
        <img
          className="stereo-panorama"
          src={photo}
          width={width}
          height={height}
          alt="The stereo on the toy room bookshelves"
        />
        {visible && (
          <>
            <svg className="stereo-equipment-overlay" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
              <defs>
                <clipPath id={clipId}>
                  {parts.map(({ name, path }) => (
                    <path key={name} d={path} />
                  ))}
                </clipPath>
              </defs>
              <image href={photo} width={width} height={height} clipPath={`url(#${clipId})`} />
              {parts.map(({ name, path }, index) => (
                <g key={name} className="stereo-outline" data-selected={selected === index}>
                  <path className="stereo-outline-keyline" d={path} vectorEffect="non-scaling-stroke" />
                  <path className="stereo-outline-color" d={path} vectorEffect="non-scaling-stroke" />
                </g>
              ))}
            </svg>
            {parts.map(({ name, x, y, w, h }, index) => (
              <Button
                key={name}
                variant="bare"
                className="stereo-pin"
                aria-label={name}
                aria-pressed={selected === index}
                aria-controls={detailsId}
                tabIndex={-1}
                onClick={() => select(index)}
                style={{
                  left: `${(100 * x) / width}%`,
                  top: `${(100 * (y - h / 2)) / height}%`,
                  width: `${(100 * w) / width}%`,
                  height: `${(100 * h) / height}%`,
                }}
              >
                <span className="stereo-number" aria-hidden="true">
                  {index + 1}
                </span>
              </Button>
            ))}
          </>
        )}
      </div>
      <figcaption id={detailsId} hidden={!visible}>
        {visible && (
          <FilterList className="stereo-key" aria-label="Stereo equipment">
            {parts.map(({ name }, index) => (
              <FilterList.Item key={name} pressed={selected === index} onClick={() => select(index)}>
                <span className="stereo-number" aria-hidden="true">
                  {index + 1}
                </span>
                {name}
              </FilterList.Item>
            ))}
          </FilterList>
        )}
        <div aria-live="polite">
          {part && (
            <Card>
              <Card.Body>
                <div className="stereo-detail">
                  <div
                    className="stereo-closeup"
                    role="img"
                    aria-label={`Close-up of ${part.name}`}
                    style={{
                      backgroundImage: `url(${photo})`,
                      backgroundSize: `${(100 * width) / part.span}% auto`,
                      backgroundPosition: `${cropPosition(part.x, width, part.span)}% ${cropPosition(part.y, height, part.span / 2)}%`,
                    }}
                  />
                  <div className="stereo-detail-copy">
                    <Heading as="h2" variant="heading">
                      {part.title}
                    </Heading>
                    <p>{part.detail}</p>
                  </div>
                </div>
              </Card.Body>
            </Card>
          )}
        </div>
      </figcaption>
    </figure>
  );
}

type FlowIconName = 'card' | 'reader' | 'pi' | 'amp' | 'speakers' | 'service' | 'database' | 'music';

function FlowIcon({ name }: { name: FlowIconName }) {
  return (
    <svg className="flow-icon" aria-hidden="true" focusable="false">
      <use href={`#tap-icon-${name}`} />
    </svg>
  );
}

function FlowNode({ name, label, detail }: { name: FlowIconName; label: string; detail?: string }) {
  return (
    <div className={`flow-node flow-node-${name}`} data-flow-node={name}>
      <FlowIcon name={name} />
      <div>
        <strong>{label}</strong>
        {detail && <small>{detail}</small>}
      </div>
    </div>
  );
}

function FlowArrow({ name, label }: { name: string; label: string }) {
  return (
    <div className={`flow-arrow flow-arrow-${name}`}>
      <span className="flow-arrow-line" aria-hidden="true" />
      <small>{label}</small>
    </div>
  );
}

function FlowDiagrams() {
  const diagramRef = useRef<HTMLElement>(null);
  const [signalVisible, setSignalVisible] = useState(false);
  const [signalPaused, setSignalPaused] = useState(false);

  useEffect(() => {
    const diagram = diagramRef.current;
    if (!diagram) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setSignalVisible(entry.isIntersecting);
      },
      { threshold: 0.25 },
    );
    observer.observe(diagram);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={diagramRef}
      className="stereo-diagrams"
      aria-labelledby="tap-flow-heading"
      data-signal-active={signalVisible && !signalPaused}
    >
      <div className="flow-symbols" dangerouslySetInnerHTML={{ __html: flowIcons }} />
      <div className="flow-layout">
        <div className="flow-title">
          <Heading id="tap-flow-heading" as="h2" variant="heading">
            Tap-to-play flow
          </Heading>
          <Button variant="bare" className="flow-signal-toggle" onClick={() => setSignalPaused((paused) => !paused)}>
            {signalPaused ? 'Resume signal' : 'Pause signal'}
          </Button>
        </div>
        <FlowNode name="card" label="NFC card" />
        <FlowArrow name="tap" label="Tap" />
        <FlowNode name="reader" label="NFC reader" detail="Reads the card ID" />
        <FlowArrow name="usb" label="USB" />
        <FlowNode name="pi" label="Raspberry Pi" />
        <svg
          className="flow-expansion-lines flow-expansion-top"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 0 L100 0" vectorEffect="non-scaling-stroke" />
        </svg>
        <svg
          className="flow-expansion-lines flow-expansion-bottom"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 0 L100 100" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="flow-software">
          <Heading as="h3" variant="heading">
            What happens on a tap
          </Heading>
          <div className="flow-software-grid">
            <FlowNode name="service" label="Card service" detail="Looks up the selection" />
            <div className="flow-database-link" aria-hidden="true">
              <span className="flow-branch-line flow-branch-database" />
            </div>
            <div className="flow-sidecar flow-database">
              <FlowNode name="database" label="Card database" detail="ID → album or track" />
            </div>
            <FlowArrow name="selection" label="Selection + player" />
            <FlowNode name="music" label="Music Assistant" detail="Requests playback" />
            <div className="flow-provider-links" aria-hidden="true">
              <span className="flow-branch-line flow-provider-request" />
              <span className="flow-branch-line flow-provider-return" />
            </div>
            <div className="flow-sidecar flow-providers">
              <strong>Music providers</strong>
              <div className="flow-provider-list">
                <span>Apple Music</span>
                <span>Plex</span>
              </div>
            </div>
          </div>
        </div>
        <FlowArrow name="network" label="Playback command · Home network" />
        <FlowNode name="amp" label="WiiM Amp" />
        <FlowArrow name="cables" label="Speaker cables" />
        <FlowNode name="speakers" label="Passive speakers" />
      </div>
    </section>
  );
}

export default function TapToPlay() {
  return (
    <Page className="tap-article">
      <Page.Header compact title="Tap to play">
        <p>Draft · A music player for my daughter</p>
      </Page.Header>
      <Equipment />
      <Cards />
      <FlowDiagrams />
    </Page>
  );
}
