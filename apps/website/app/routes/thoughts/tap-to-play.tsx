import { useState } from 'react';
import { Page } from '../../components/page/page';
import '../../styles/tap-to-play.css';

export const meta = () => [{ title: 'Tap to play | Chris LoPresto' }, { name: 'robots', content: 'noindex' }];

const photo = '/tap-to-play/room.png';
const width = 2172;
const height = 724;

// Centers and bounds in pixels of the original panorama.
const parts = [
  {
    name: 'NFC reader',
    x: 1903,
    y: 609,
    w: 54,
    h: 39,
    span: 215,
    detail: 'Tap a card on the white reader just left of the round clock.',
  },
  {
    name: 'Raspberry Pi',
    x: 2037,
    y: 264,
    w: 67,
    h: 36,
    span: 265,
    detail: 'The black box beside the camera runs the card service and Music Assistant.',
  },
  {
    name: 'WiiM Amp',
    x: 663,
    y: 593,
    w: 128,
    h: 69,
    span: 345,
    detail: 'The amp under the IKEA lamp drives both passive speakers.',
  },
  {
    name: 'Left speaker',
    x: 100,
    y: 245,
    w: 106,
    h: 111,
    span: 294,
    detail: 'On the first bookcase, just below the air conditioner.',
  },
  {
    name: 'Right speaker',
    x: 1170,
    y: 254,
    w: 96,
    h: 104,
    span: 290,
    detail: 'Beside the trophies on the second bookcase.',
  },
];

function Equipment() {
  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const part = selected === null ? undefined : parts[selected];
  const select = (index: number) => setSelected(selected === index ? null : index);

  return (
    <figure className="stereo-tour">
      <button
        type="button"
        className="stereo-toggle"
        aria-expanded={visible}
        onClick={() => {
          setVisible(!visible);
          setSelected(null);
        }}
      >
        {visible ? 'Hide equipment' : 'Show equipment'}
      </button>
      <div className="stereo-stage">
        <img src={photo} width={width} height={height} alt="The stereo on the toy room bookshelves" />
        {visible &&
          parts.map(({ name, x, y, w, h }, index) => (
            <button
              key={name}
              type="button"
              className="stereo-pin"
              aria-label={name}
              aria-pressed={selected === index}
              onClick={() => select(index)}
              style={{
                left: `${(100 * x) / width}%`,
                top: `${(100 * y) / height}%`,
                width: `${(100 * w) / width}%`,
                height: `${(100 * h) / height}%`,
                borderRadius: index >= 3 ? '50%' : '5px',
              }}
            >
              <span>{index + 1}</span>
            </button>
          ))}
      </div>
      {visible && (
        <div className="stereo-key">
          {parts.map(({ name }, index) => (
            <button key={name} type="button" aria-pressed={selected === index} onClick={() => select(index)}>
              <span>{index + 1}</span>
              {name}
            </button>
          ))}
        </div>
      )}
      <figcaption aria-live="polite">
        {part && (
          <div className="stereo-detail">
            <div
              role="img"
              aria-label={`Close-up of ${part.name}`}
              style={{
                backgroundImage: `url(${photo})`,
                backgroundSize: `${(100 * width) / part.span}% auto`,
                backgroundPosition: `${(100 * part.x) / width}% ${(100 * part.y) / height}%`,
              }}
            />
            <div>
              <h2>{part.name}</h2>
              <p>{part.detail}</p>
            </div>
          </div>
        )}
      </figcaption>
    </figure>
  );
}

export default function TapToPlay() {
  return (
    <Page className="tap-article">
      <Page.Header compact title="Tap to play">
        <p>Draft · A music player for my daughter</p>
      </Page.Header>
      <Equipment />
      <div className="stereo-diagrams">
        <img
          src="/tap-to-play/stereo.svg"
          alt="Tap-to-play flow. A USB reader connects to the Raspberry Pi, which controls the WiiM Amp over the home network. Speaker cables connect the amp to two passive speakers."
        />
        <img
          src="/tap-to-play/tap.svg"
          alt="What happens on a tap. On the Raspberry Pi, the card service looks up an album or track and asks Music Assistant to play it from Apple Music or Plex on the WiiM Amp."
        />
      </div>
    </Page>
  );
}
