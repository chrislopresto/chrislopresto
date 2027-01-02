import { Popover } from '@base-ui/react/popover';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { AnimationToggle } from '../../components/animation-toggle/animation-toggle';
import { Button } from '../../components/button/button';
import { DotIcon } from '../../components/dot-icon/dot-icon';
import { Gallery } from '../../components/gallery/gallery';
import { Heading } from '../../components/heading/heading';
import { Link } from '../../components/link/link';
import { Page } from '../../components/page/page';
import acsLogo from '../../images/tap-to-play/acs-logo.svg';
import flowIcons from '../../images/tap-to-play/flow-icons.svg?raw';
import mirageLogo from '../../images/tap-to-play/mirage-logo.png';
import raspberryPiLogo from '../../images/tap-to-play/raspberry-pi-logo.png';
import wiimLogo from '../../images/tap-to-play/wiim-logo.svg';
import '../../styles/tap-to-play.css';
import { flowMotionCss } from './tap-flow-motion';

const flowSignalStyles = flowMotionCss();

export const meta = () => [{ title: 'Tap to play | Chris LoPresto' }, { name: 'robots', content: 'noindex' }];

const photo = '/tap-to-play/room.png';
const width = 2172;
const height = 724;

type EquipmentRegion = {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  cropWidth: number;
  cropHeight: number;
  path: string;
};

type ShoppingItem = {
  name: string;
  description: string;
  href: string;
  retailer: string;
};

type EquipmentPart = {
  name: string;
  productName: string;
  productUrl: string;
  logo: { src: string; brand: string; tone: 'color' | 'white' };
  shopping: ShoppingItem;
  regions: EquipmentRegion[];
  detail: string;
};

// Measured in original panorama pixels. A part can have multiple physical regions.
const parts: EquipmentPart[] = [
  {
    name: 'NFC reader',
    productName: 'ACS ACR1552U USB NFC Reader IV',
    productUrl: 'https://www.acs.com.hk/en/products/575/',
    // Monochrome vector emblem from the official ACS Brand Identity guidelines, page 2.
    logo: { src: acsLogo, brand: 'ACS', tone: 'color' },
    shopping: {
      name: 'ACS ACR1552U-MF',
      description: 'USB-C NFC reader for reading the ID of each music card.',
      href: 'https://store.gototags.com/acs-acr1552u-nfc-usb-c-reader/',
      retailer: 'GoToTags',
    },
    regions: [
      {
        label: 'NFC reader',
        x: 1903,
        y: 608,
        w: 40,
        h: 24,
        cropWidth: 180,
        cropHeight: 90,
        path: 'M1885 598 Q1886 596 1891 596 L1917 596 Q1921 596 1922 600 L1924 615 Q1924 620 1918 620 H1888 Q1883 620 1884 615 Z',
      },
    ],
    detail:
      'The ACS ACR1552U USB reader detects the unique ID of each card. The card contains no audio: its ID tells the Raspberry Pi which media item to play.',
  },
  {
    name: 'Raspberry Pi',
    productName: 'Raspberry Pi 5',
    productUrl: 'https://www.raspberrypi.com/products/raspberry-pi-5/',
    // The original Raspberry Pi trademark artwork, used for identification.
    logo: { src: raspberryPiLogo, brand: 'Raspberry Pi', tone: 'color' },
    shopping: {
      name: 'CanaKit Raspberry Pi 5 starter kit',
      description: 'Pi, case, cooling, power supply and 128 GB microSD card.',
      href: 'https://www.canakit.com/canakit-raspberry-pi-5-starter-kit-turbine-black.html',
      retailer: 'CanaKit',
    },
    regions: [
      {
        label: 'Raspberry Pi',
        x: 2037,
        y: 264,
        w: 51,
        h: 24,
        cropWidth: 180,
        cropHeight: 90,
        path: 'M2013 259 L2027 253 L2058 253 Q2062 253 2063 257 V270 Q2063 274 2058 274 H2014 Z',
      },
    ],
    detail:
      'The little black computer runs the NFC card service and Music Assistant. When a card is tapped, it looks up the saved media item and requests playback over the home network.',
  },
  {
    name: 'WiiM Amp',
    productName: 'WiiM Amp',
    productUrl: 'https://www.wiimhome.com/wiimamp/',
    logo: { src: wiimLogo, brand: 'WiiM', tone: 'white' },
    shopping: {
      name: 'WiiM Amp',
      description: 'Network streaming amplifier that powers the passive speakers.',
      href: 'https://www.crutchfield.com/p_399WIMAMPG/WiiM-Amp-Space-Gray.html',
      retailer: 'Crutchfield',
    },
    regions: [
      {
        label: 'WiiM Amp',
        x: 663,
        y: 595,
        w: 110,
        h: 50,
        cropWidth: 216,
        cropHeight: 108,
        // The metallic plate above the dark top edge is the lamp base, not the amp.
        path: 'M609 569 L626 582 Q631 586 638 586 L709 583 Q715 582 717 581 L718 588 L717 607 Q717 614 710 616 L634 619 Q627 619 622 615 L608 602 L608 573 Z',
      },
    ],
    detail:
      'A network streamer and amplifier in a single box. Music Assistant controls it over Wi-Fi, and ordinary speaker wire connects it to the two passive speakers.',
  },
  {
    name: 'Speakers',
    productName: 'Mirage OmniSat OS 1PB-1',
    productUrl: 'https://radique.com/product/mirage-omnisat-os-1pb-1-omnipolar-satellite-made-in-canada-2/',
    // Original Mirage wordmark from the manufacturer's 2006 OM Design brochure.
    logo: { src: mirageLogo, brand: 'Mirage', tone: 'white' },
    shopping: {
      name: 'Mirage OmniSat OS 1PB-1',
      description: 'My dad’s old passive speakers. Any suitable pair of passive speakers will work.',
      href: 'https://radique.com/product/mirage-omnisat-os-1pb-1-omnipolar-satellite-made-in-canada-2/',
      retailer: 'Radique (used)',
    },
    regions: [
      {
        label: 'Left speaker',
        x: 103,
        y: 244,
        w: 82,
        h: 92,
        cropWidth: 150,
        cropHeight: 150,
        path: 'M104 198 C126 198 143 218 144 242 C145 264 135 283 121 289 L77 290 Q62 280 62 251 C61 222 77 198 104 198 Z',
      },
      {
        label: 'Right speaker',
        x: 1170,
        y: 255,
        w: 79,
        h: 86,
        cropWidth: 150,
        cropHeight: 150,
        path: 'M1170 212 C1192 212 1207 230 1209 254 C1210 275 1200 293 1185 297 H1153 Q1131 291 1130 258 C1130 232 1145 212 1170 212 Z',
      },
    ],
    detail:
      'A pair of passive Mirage OmniSat speakers from my dad. The WiiM Amp drives the left and right channels directly through speaker cables, and spacing the speakers across the room creates a stereo image.',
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
      <Gallery label="Music card photos" photos={cardPhotos.map((item) => ({ ...item, width: 1440, height: 1440 }))} />
    </section>
  );
}

const shoppingItems: ShoppingItem[] = [
  ...parts.map(({ shopping }) => shopping),
  {
    name: 'Speaker wire',
    description: 'Two lengths of ordinary speaker wire to connect the amp to the speakers.',
    href: 'https://www.crutchfield.com/p_007CC16L/Crutchfield-Speaker-Wire-50-ft-roll.html',
    retailer: 'Crutchfield',
  },
  {
    name: 'Black NTAG215 NFC cards',
    description: '50 blank, credit-card-sized PVC cards.',
    href: 'https://www.amazon.com/dp/B0DJX6GXFL',
    retailer: 'Amazon',
  },
  {
    name: 'Avery 2 × 3″ printable labels',
    description: 'White adhesive labels, eight per sheet, for the card artwork.',
    href: 'https://www.avery.com/blank/labels/94237',
    retailer: 'Avery',
  },
  {
    name: 'Epson EcoTank Photo ET-8500',
    description: 'Refillable color photo printer for the labels; use any compatible color printer.',
    href: 'https://www.bhphotovideo.com/c/product/1639047-REG/epson_c11cj20201_ecotank_et_8500_all_in_one_printer.html',
    retailer: 'B&H',
  },
  {
    name: 'USB-A to USB-C adapter',
    description: 'Data-capable adapter for connecting the USB-C reader to the Pi.',
    href: 'https://www.cablematters.com/pc-1722-125-2-pack-10gbps-usb-a-male-to-usb-c-female-adapter.aspx',
    retailer: 'Cable Matters',
  },
];

function ShoppingList() {
  return (
    <section className="stereo-shopping" aria-labelledby="stereo-shopping-heading">
      <Heading id="stereo-shopping-heading" as="h2" variant="heading">
        Shopping list
      </Heading>
      <ul className="stereo-shopping-list">
        {shoppingItems.map(({ name, description, href, retailer }) => (
          <li key={name}>
            <strong>{name}</strong>
            <p>{description}</p>
            <Link href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} at ${retailer}`}>
              {retailer} <span aria-hidden="true">↗</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="stereo-trademark">Raspberry Pi is a trademark of Raspberry Pi Ltd.</p>
    </section>
  );
}

// The detail view uses the same original-pixel paths as the panorama, so the
// color cutout and outline stay locked to the subject at any crop or viewport.
function cropOrigin(center: number, total: number, span: number) {
  return Math.max(0, Math.min(total - span, center - span / 2));
}

function EquipmentCloseup({ region }: { region: EquipmentRegion }) {
  const clipId = useId();
  const { label, x, y, cropWidth, cropHeight, path } = region;
  const viewBox = `${cropOrigin(x, width, cropWidth)} ${cropOrigin(y, height, cropHeight)} ${cropWidth} ${cropHeight}`;

  return (
    <svg className="stereo-closeup" viewBox={viewBox} role="img" aria-label={`Close-up of ${label}`}>
      <defs>
        <clipPath id={clipId}>
          <path d={path} />
        </clipPath>
      </defs>
      <image className="stereo-closeup-background" href={photo} width={width} height={height} />
      <image
        className="stereo-closeup-subject"
        href={photo}
        width={width}
        height={height}
        clipPath={`url(#${clipId})`}
      />
      <g className="stereo-closeup-outline">
        <path className="stereo-outline-keyline" d={path} vectorEffect="non-scaling-stroke" />
        <path className="stereo-outline-color" d={path} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

function EquipmentCircle({ index }: { index: number }) {
  return (
    <span className="stereo-gear-circle" data-gear-index={index} aria-hidden="true">
      {index + 1}
    </span>
  );
}

function Equipment() {
  const [visible, setVisible] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const actionsRef = useRef<Popover.Root.Actions>(null);
  const clipId = useId();
  const stageId = useId();
  const toggleHighlights = () => {
    if (visible) actionsRef.current?.close();
    setVisible((current) => !current);
  };

  return (
    <Popover.Root<number> actionsRef={actionsRef} onOpenChange={setDetailsOpen}>
      {({ payload }) => {
        const selected = detailsOpen ? payload : undefined;
        const part = payload === undefined ? undefined : parts[payload];
        const focused = visible && selected !== undefined;
        const outlinedRegions = parts.flatMap(({ regions }, index) =>
          index === selected ? regions.map((region) => ({ ...region, index })) : [],
        );

        return (
          <figure className="stereo-tour">
            <div
              id={stageId}
              className="stereo-stage"
              data-equipment-visible={visible}
              data-equipment-focused={focused}
            >
              <img
                className="stereo-panorama"
                src={photo}
                width={width}
                height={height}
                alt="The stereo on the toy room bookshelves"
              />
              {focused && (
                <svg className="stereo-equipment-overlay" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
                  <defs>
                    <clipPath id={clipId}>
                      {outlinedRegions.map(({ label, path }) => (
                        <path key={label} d={path} />
                      ))}
                    </clipPath>
                  </defs>
                  <image href={photo} width={width} height={height} clipPath={`url(#${clipId})`} />
                  {outlinedRegions.map(({ label, path, index }) => (
                    <g key={label} className="stereo-outline" data-selected={selected === index}>
                      <path className="stereo-outline-keyline" d={path} vectorEffect="non-scaling-stroke" />
                      <path className="stereo-outline-color" d={path} vectorEffect="non-scaling-stroke" />
                    </g>
                  ))}
                </svg>
              )}
              {visible &&
                parts.flatMap(({ name, regions }, index) =>
                  regions.map(({ label, x, y, h }) => (
                    <div
                      key={label}
                      className="stereo-pin-position"
                      style={{
                        left: `${(100 * x) / width}%`,
                        top: `${(100 * (y - h / 2)) / height}%`,
                      }}
                    >
                      <Popover.Trigger
                        payload={index}
                        render={<Button variant="bare" />}
                        className="stereo-pin"
                        aria-label={regions.length > 1 ? `${name}: ${label}` : name}
                        aria-pressed={selected === index}
                        data-pin-align={x / width < 0.16 ? 'start' : x / width > 0.8 ? 'end' : 'center'}
                      >
                        <span className="stereo-marker stereo-tag" aria-hidden="true">
                          <EquipmentCircle index={index} />
                          <span className="stereo-marker-label">{name}</span>
                        </span>
                      </Popover.Trigger>
                    </div>
                  )),
                )}
            </div>
            <figcaption className="stereo-toolbar">
              <Button
                variant="bare"
                className="stereo-highlight-toggle"
                role="switch"
                aria-checked={visible}
                aria-controls={stageId}
                onClick={toggleHighlights}
              >
                <span className="stereo-switch-track" aria-hidden="true" />
                Explore equipment
              </Button>
            </figcaption>
            <Popover.Portal>
              <Popover.Positioner
                className="stereo-detail-positioner"
                align="center"
                side="right"
                sideOffset={8}
                collisionPadding={12}
                collisionAvoidance={{ side: 'flip', align: 'shift', fallbackAxisSide: 'end' }}
                positionMethod="fixed"
              >
                <Popover.Popup className="stereo-detail-popup">
                  {part && (
                    <div className="stereo-detail">
                      <div className="stereo-detail-heading">
                        <Popover.Title render={<Heading as="h2" variant="heading" />}>{part.name}</Popover.Title>
                        <Popover.Close render={<Button variant="bare" />} aria-label="Close equipment details">
                          <DotIcon name="close" size={20} />
                        </Popover.Close>
                      </div>
                      <div className="stereo-detail-photos" data-pair={part.regions.length > 1}>
                        {part.regions.map((region) => (
                          <EquipmentCloseup key={region.label} region={region} />
                        ))}
                      </div>
                      <Popover.Description>{part.detail}</Popover.Description>
                      <div className="stereo-product-reference">
                        <img
                          className="stereo-brand-logo"
                          data-tone={part.logo.tone}
                          src={part.logo.src}
                          alt={`${part.logo.brand} logo`}
                        />
                        <Link
                          className="stereo-product-link"
                          href={part.productUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {part.productName} <span aria-hidden="true">↗</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </figure>
        );
      }}
    </Popover.Root>
  );
}

type FlowIconName = 'card' | 'reader' | 'pi' | 'amp' | 'speakers' | 'service' | 'database' | 'music';

function FlowIcon({ name }: { name: FlowIconName }) {
  return (
    <svg className="flow-icon" aria-hidden="true" focusable="false">
      <use href={`#tap-icon-${name}`} />
      {name === 'speakers' && (
        <svg className="flow-sound-waves" viewBox="-32 -17 64 34" width="100%" height="100%" overflow="visible">
          {[7, 12, 17].map((radius, index) => (
            <g key={radius} className={`flow-sound-wave flow-sound-wave-${index}`}>
              {[-16, 16].map((center) => (
                <path key={center} d={`M${center - radius} -14 A${radius} ${radius} 0 0 1 ${center + radius} -14`} />
              ))}
            </g>
          ))}
        </svg>
      )}
    </svg>
  );
}

// Music Assistant's favicon silhouette, rendered in the same palette-aware dots.
const musicAssistantLogoPath =
  'M68.371 2.73837C72.0263 -0.912791 77.9927 -0.912791 81.629 2.73837L143.371 64.5432C147.026 68.1943 150 75.4021 150 80.5667V136.886L149.997 137.108C149.868 142.162 145.696 146.25 140.625 146.25H9.375C4.22349 146.25 1.50296e-05 142.012 0 136.867V80.5478C7.52069e-05 75.3832 2.99271 68.1754 6.62903 64.5243L68.371 2.73837ZM22.5 75.0003C19.7386 75.0003 17.5 77.2389 17.5 80.0003V128.75H27.5V80.0003C27.5 77.2389 25.2614 75.0003 22.5 75.0003ZM42.5 75.0003C39.7386 75.0003 37.5 77.2389 37.5 80.0003V128.75H47.5V80.0003C47.5 77.2389 45.2614 75.0003 42.5 75.0003ZM62.5 75.0003C59.7386 75.0003 57.5 77.2389 57.5 80.0003V128.75H67.5V80.0003C67.5 77.2389 65.2614 75.0003 62.5 75.0003ZM98.9954 75.2671C96.3753 74.395 93.5442 75.8122 92.6721 78.4323L75.9241 128.75H86.4636L102.16 81.5903C103.032 78.9703 101.615 76.1393 98.9954 75.2671ZM117.943 78.4323C117.07 75.8123 114.239 74.3951 111.619 75.2671C108.999 76.1392 107.582 78.9702 108.454 81.5903L124.151 128.75H134.69L117.943 78.4323Z';

function MusicAssistantDotLogo() {
  const patternId = useId();
  const edgePatternId = useId();
  const edgeMaskId = useId();
  const spacing = 150 / 24;
  // The first closed subpath is the house exterior; the remaining paths are the cutouts.
  const silhouette = musicAssistantLogoPath.slice(0, musicAssistantLogoPath.indexOf('Z') + 1);
  return (
    <svg
      className="flow-icon"
      viewBox="0 0 150 150"
      data-assistant-logo="music-assistant"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id={patternId} width={spacing} height={spacing} patternUnits="userSpaceOnUse">
          <circle cx={spacing / 2} cy={spacing / 2} r={spacing * 0.44} fill="var(--site-ink)" />
        </pattern>
        <pattern id={edgePatternId} width={spacing} height={spacing} patternUnits="userSpaceOnUse">
          <circle
            cx={spacing / 2}
            cy={spacing / 2}
            r={spacing * 0.44}
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="inherit"
          />
        </pattern>
        <mask id={edgeMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="150" height="150">
          <path d={silhouette} fill="none" stroke="white" strokeWidth={spacing * 2.5} />
        </mask>
      </defs>
      <path d={musicAssistantLogoPath} fill={`url(#${patternId})`} fillRule="evenodd" />
      <path
        d={musicAssistantLogoPath}
        fill={`url(#${edgePatternId})`}
        fillRule="evenodd"
        mask={`url(#${edgeMaskId})`}
        data-flow-edge="true"
      />
    </svg>
  );
}

function FlowNode({ name, label, detail }: { name: FlowIconName; label: string; detail?: string }) {
  return (
    <div className={`flow-node flow-node-${name}`} data-flow-node={name}>
      {name === 'music' ? <MusicAssistantDotLogo /> : <FlowIcon name={name} />}
      <div>
        <strong>{label}</strong>
        {detail && <small>{detail}</small>}
      </div>
    </div>
  );
}

function FlowArrow({ name, label }: { name: string; label: ReactNode }) {
  return (
    <div className={`flow-arrow flow-arrow-${name}`}>
      <span className="flow-arrow-line" aria-hidden="true" />
      <small>{label}</small>
    </div>
  );
}

// Brand silhouettes are from Simple Icons (applemusic.svg and the Plex chevron).
// The dot pattern is palette-aware, rather than a rasterized brand image.
const providerLogoPaths = {
  appleMusic:
    'M23.994 6.124a9.23 9.23 0 00-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043a5.022 5.022 0 00-1.877-.726 10.496 10.496 0 00-1.564-.15c-.04-.003-.083-.01-.124-.013H5.986c-.152.01-.303.017-.455.026-.747.043-1.49.123-2.193.4-1.336.53-2.3 1.452-2.865 2.78-.192.448-.292.925-.363 1.408-.056.392-.088.785-.1 1.18 0 .032-.007.062-.01.093v12.223c.01.14.017.283.027.424.05.815.154 1.624.497 2.373.65 1.42 1.738 2.353 3.234 2.801.42.127.856.187 1.293.228.555.053 1.11.06 1.667.06h11.03a12.5 12.5 0 001.57-.1c.822-.106 1.596-.35 2.295-.81a5.046 5.046 0 001.88-2.207c.186-.42.293-.87.37-1.324.113-.675.138-1.358.137-2.04-.002-3.8 0-7.595-.003-11.393zm-6.423 3.99v5.712c0 .417-.058.827-.244 1.206-.29.59-.76.962-1.388 1.14-.35.1-.706.157-1.07.173-.95.045-1.773-.6-1.943-1.536a1.88 1.88 0 011.038-2.022c.323-.16.67-.25 1.018-.324.378-.082.758-.153 1.134-.24.274-.063.457-.23.51-.516a.904.904 0 00.02-.193c0-1.815 0-3.63-.002-5.443a.725.725 0 00-.026-.185c-.04-.15-.15-.243-.304-.234-.16.01-.318.035-.475.066-.76.15-1.52.303-2.28.456l-2.325.47-1.374.278c-.016.003-.032.01-.048.013-.277.077-.377.203-.39.49-.002.042 0 .086 0 .13-.002 2.602 0 5.204-.003 7.805 0 .42-.047.836-.215 1.227-.278.64-.77 1.04-1.434 1.233-.35.1-.71.16-1.075.172-.96.036-1.755-.6-1.92-1.544-.14-.812.23-1.685 1.154-2.075.357-.15.73-.232 1.108-.31.287-.06.575-.116.86-.177.383-.083.583-.323.6-.714v-.15c0-2.96 0-5.922.002-8.882 0-.123.013-.25.042-.37.07-.285.273-.448.546-.518.255-.066.515-.112.774-.165.733-.15 1.466-.296 2.2-.444l2.27-.46c.67-.134 1.34-.27 2.01-.403.22-.043.442-.088.663-.106.31-.025.523.17.554.482.008.073.012.148.012.223.002 1.91.002 3.822 0 5.732z',
  plex: 'M12.426 21.87H5.256L11.997 11.874 5.256 1.869H12.426L19.17 11.874Z',
} as const;

function ProviderLogo({ name }: { name: keyof typeof providerLogoPaths }) {
  const patternId = useId();
  return (
    <svg className="flow-provider-logo" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={patternId} width="1.5" height="1.5" patternUnits="userSpaceOnUse">
          <circle cx="0.75" cy="0.75" r="0.63" fill="currentColor" stroke="currentColor" strokeWidth="inherit" />
        </pattern>
      </defs>
      <path d={providerLogoPaths[name]} fill={`url(#${patternId})`} />
    </svg>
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
      <style>{flowSignalStyles}</style>
      <div className="flow-symbols" dangerouslySetInnerHTML={{ __html: flowIcons }} />
      <div className="flow-layout">
        <div className="flow-title">
          <Heading id="tap-flow-heading" as="h2" variant="heading">
            How it works
          </Heading>
          <AnimationToggle
            className="flow-signal-toggle"
            paused={signalPaused}
            onToggle={() => setSignalPaused((paused) => !paused)}
          />
        </div>
        <FlowNode name="card" label="Music Card" detail="NFC" />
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
            <FlowNode name="service" label="Card service" detail="Finds the media item" />
            <div className="flow-database-link" aria-hidden="true">
              <span className="flow-branch-line flow-database-request" />
              <span className="flow-branch-line flow-database-return" />
            </div>
            <div className="flow-sidecar flow-database">
              <FlowNode name="database" label="Card database" detail="ID → media item (album, track, or playlist)" />
            </div>
            <FlowArrow
              name="selection"
              label={
                <>
                  <Link
                    className="flow-api-link"
                    href="https://www.music-assistant.io/api/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Play API
                  </Link>
                  <span>media item +</span>
                  <span>music source +</span>
                  <span>music player</span>
                </>
              }
            />
            <FlowNode name="music" label="Music Assistant" detail="Queues playback" />
            <div className="flow-provider-links" aria-hidden="true">
              <span className="flow-branch-line flow-provider-request" />
              <span className="flow-branch-line flow-provider-return" />
            </div>
            <div className="flow-sidecar flow-providers">
              <strong>Music sources</strong>
              <div className="flow-provider-list">
                <div className="flow-provider">
                  <ProviderLogo name="appleMusic" />
                  <span>Apple Music</span>
                </div>
                <div className="flow-provider">
                  <ProviderLogo name="plex" />
                  <span>Plex</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <FlowArrow name="network" label="Playback command · Home network" />
        <FlowNode name="amp" label="WiiM Amp" />
        <FlowArrow name="cables" label="Speaker cables" />
        <FlowNode name="speakers" label="Speakers" />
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
      <ShoppingList />
    </Page>
  );
}
