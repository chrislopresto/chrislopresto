import { Children } from 'react';
import type { CSSProperties, HTMLAttributes, MouseEventHandler } from 'react';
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
    <li className="mosaic-item things-gallery-item" data-tag={category}>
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
  const grid = (ratio: number) => {
    const columns = Math.ceil(Math.sqrt(count * ratio));
    return [Math.min(count, columns), Math.ceil(count / columns)];
  };
  const [mobileColumns, mobileRows] = grid(1.4);
  const [tabletColumns, tabletRows] = grid(1.9);
  const [desktopColumns, desktopRows] = grid(2.7);
  const sizing = {
    ...style,
    '--mosaic-mobile-columns': mobileColumns,
    '--mosaic-mobile-rows': mobileRows,
    '--mosaic-mobile-last-span': mobileColumns * mobileRows - count + 1,
    '--mosaic-tablet-columns': tabletColumns,
    '--mosaic-tablet-rows': tabletRows,
    '--mosaic-tablet-last-span': tabletColumns * tabletRows - count + 1,
    '--mosaic-desktop-columns': desktopColumns,
    '--mosaic-desktop-rows': desktopRows,
    '--mosaic-desktop-last-span': desktopColumns * desktopRows - count + 1,
  } as CSSProperties;

  return (
    <ul className={`mosaic ${className}`} data-density={count <= 4 ? 'sparse' : 'compact'} style={sizing} {...props}>
      {children}
    </ul>
  );
}

export const Mosaic = Object.assign(MosaicRoot, { Item });
