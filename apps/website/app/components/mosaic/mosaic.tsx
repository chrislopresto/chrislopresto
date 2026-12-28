import type { HTMLAttributes, MouseEventHandler } from 'react';
import './mosaic.css';

type MosaicItemProps = {
  name: string;
  image: string;
  category: string;
  index: number;
  onClick: MouseEventHandler<HTMLButtonElement>;
};

function Item({ name, image, category, index, onClick }: MosaicItemProps) {
  return (
    <li className="mosaic-item things-gallery-item" data-tag={category}>
      <button className="mosaic-tile" type="button" aria-label={name} aria-haspopup="dialog" onClick={onClick}>
        <img src={image} alt="" loading={index < 5 ? 'eager' : 'lazy'} decoding="async" />
        <span className="mosaic-number" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="mosaic-title" aria-hidden="true">
          {name}
        </span>
      </button>
    </li>
  );
}

function MosaicRoot({ className = '', ...props }: HTMLAttributes<HTMLUListElement>) {
  return <ul className={`mosaic ${className}`} {...props} />;
}

export const Mosaic = Object.assign(MosaicRoot, { Item });
