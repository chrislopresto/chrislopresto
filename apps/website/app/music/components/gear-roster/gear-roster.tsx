import type { CSSProperties } from 'react';
import type { GearGroup } from '../../content';
import { GearDotArt } from './gear-dot-art';
import './gear-roster.css';

export function GearRoster({ groups }: { groups: readonly GearGroup[] }) {
  const instruments = groups.flatMap((group) => group.items);
  const credits = instruments.filter((instrument) => instrument.imageCredit);
  return (
    <>
      <dl className="music-gear-roster">
        {groups.map((group) => (
          <div className="music-gear-group" key={group.kind} data-gear-art={group.art}>
            <dt className="music-gear-group-heading">
              <GearDotArt kind={group.art} />
              <span>{group.kind}</span>
            </dt>
            <dd>
              <ul className="music-gear-items">
                {group.items.map((instrument) => (
                  <li key={instrument.name}>
                    <a className="music-gear-instrument" href={instrument.url}>
                      <span
                        className="music-gear-thumbnail"
                        style={{ '--gear-silhouette': `url("${instrument.image}")` } as CSSProperties}
                      >
                        <img src={instrument.image} alt="" loading="lazy" decoding="async" />
                      </span>
                      <span className="music-gear-instrument-name">{instrument.name}</span>
                      <span className="music-gear-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              {group.aside && <p className="music-gear-aside">{group.aside}</p>}
            </dd>
          </div>
        ))}
      </dl>
      {credits.length > 0 && (
        <details className="music-gear-credits">
          <summary>Image credits</summary>
          <p>Product photos represent the instrument models; finishes may vary.</p>
          <ul>
            {credits.map((item) => (
              <li key={item.name}>
                {item.name}:{' '}
                {item.imageCredit?.source ? (
                  <a href={item.imageCredit.source}>{item.imageCredit.author}</a>
                ) : (
                  item.imageCredit?.author
                )}
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}
