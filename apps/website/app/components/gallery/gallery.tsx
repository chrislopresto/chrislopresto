import { useState } from 'react';
import { Button } from '../button/button';
import { DotIcon } from '../dot-icon/dot-icon';
import { Link } from '../link/link';
import './gallery.css';

export type GalleryPhoto = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

type GalleryProps = {
  label: string;
  photos: readonly GalleryPhoto[];
};

/** A user-driven photo carousel with no autoplay and individually selectable images. */
export function Gallery({ label, photos }: GalleryProps) {
  const [selected, setSelected] = useState(0);
  if (!photos.length) return null;
  const index = Math.min(selected, photos.length - 1);
  const photo = photos[index];
  const navigate = (delta: number) => setSelected((current) => (current + delta + photos.length) % photos.length);

  return (
    <div className="site-gallery" role="region" aria-roledescription="carousel" aria-label={label}>
      <figure className="site-gallery-main">
        <Link
          className="site-gallery-photo"
          href={photo.src}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View larger photo: ${photo.caption}`}
        >
          <img
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            decoding="async"
            loading="lazy"
          />
        </Link>
        <figcaption className="site-gallery-controls">
          <Button
            variant="bare"
            className="site-gallery-arrow"
            aria-label="Previous photo"
            disabled={photos.length < 2}
            onClick={() => navigate(-1)}
          >
            <DotIcon name="chevronLeft" size={18} />
          </Button>
          <span className="site-gallery-caption" role="status" aria-live="polite">
            <strong>{photo.caption}</strong>
            <span>
              {index + 1} / {photos.length}
            </span>
          </span>
          <Button
            variant="bare"
            className="site-gallery-arrow"
            aria-label="Next photo"
            disabled={photos.length < 2}
            onClick={() => navigate(1)}
          >
            <DotIcon name="chevronRight" size={18} />
          </Button>
        </figcaption>
      </figure>
      {photos.length > 1 && (
        <div className="site-gallery-thumbnails" role="group" aria-label="Choose photo">
          {photos.map((item, i) => (
            <Button
              key={item.src}
              variant="bare"
              className="site-gallery-thumbnail"
              aria-label={`Show photo ${i + 1}: ${item.caption}`}
              aria-pressed={i === index}
              onClick={() => setSelected(i)}
            >
              <img src={item.src} alt="" width={item.width} height={item.height} decoding="async" loading="lazy" />
              <span aria-hidden="true">{item.caption}</span>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
