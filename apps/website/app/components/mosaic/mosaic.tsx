import { Children } from 'react';
import type { CSSProperties, HTMLAttributes, MouseEventHandler } from 'react';
import { calculateMosaicLayout } from './mosaic-layout';
import './mosaic.css';

type MosaicItemProps = {
  name: string;
  image: string;
  category: string;
  index: number;
  position?: string;
  zoom?: number;
  onClick: MouseEventHandler<HTMLButtonElement>;
};

function Item({ name, image, category, index, position, zoom, onClick }: MosaicItemProps) {
  const crop = { '--mosaic-crop-position': position, '--mosaic-crop-zoom': zoom } as CSSProperties;
  return (
    <li className="mosaic-item things-gallery-item" data-tag={category} style={{ gridArea: `tile${index}` }}>
      <button
        className="mosaic-tile"
        type="button"
        aria-label={name}
        title={name}
        aria-haspopup="dialog"
        onClick={onClick}
      >
        <img src={image} alt="" style={crop} loading={index < 20 ? 'eager' : 'lazy'} decoding="async" />
      </button>
    </li>
  );
}

function MosaicRoot({ className = '', children, style, ...props }: HTMLAttributes<HTMLUListElement>) {
  const count = Math.max(1, Children.count(children));
  const mobile = calculateMosaicLayout(count, 1.4, 1.2);
  const tablet = calculateMosaicLayout(count, 1.9, 1.6);
  const desktop = calculateMosaicLayout(count, 2.4, 2);
  const sizing = {
    ...style,
    '--mosaic-mobile-columns': mobile.columns,
    '--mosaic-mobile-rows': mobile.rows,
    '--mosaic-mobile-areas': mobile.areas,
    '--mosaic-tablet-columns': tablet.columns,
    '--mosaic-tablet-rows': tablet.rows,
    '--mosaic-tablet-areas': tablet.areas,
    '--mosaic-desktop-columns': desktop.columns,
    '--mosaic-desktop-rows': desktop.rows,
    '--mosaic-desktop-areas': desktop.areas,
  } as CSSProperties;

  return (
    <ul className={`mosaic ${className}`} data-density={count <= 4 ? 'sparse' : 'compact'} style={sizing} {...props}>
      {children}
    </ul>
  );
}

export const Mosaic = Object.assign(MosaicRoot, { Item });
