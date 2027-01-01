import { Children, createContext, isValidElement, useContext, useMemo, useState } from 'react';
import type { CSSProperties, HTMLAttributes, KeyboardEvent, MouseEventHandler } from 'react';
import { calculateMosaicLayout, findMosaicNeighbor } from './mosaic-layout';
import type { MosaicDirection } from './mosaic-layout';
import { MosaicDetail } from './mosaic-detail';
import './mosaic.css';

type MosaicItemProps = {
  name: string;
  itemId?: string;
  image: string;
  category: string;
  index: number;
  position?: string;
  zoom?: number;
  selected?: boolean;
  loading?: 'eager' | 'lazy';
  onClick: MouseEventHandler<HTMLButtonElement>;
};

const MosaicNavigation = createContext<{ activeId: string | undefined; setActiveId: (id: string) => void } | undefined>(
  undefined,
);

function moveFocus(event: KeyboardEvent<HTMLButtonElement>) {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
  const mosaic = event.currentTarget.closest('.mosaic');
  if (!mosaic) return;
  event.preventDefault();
  const tiles = [...mosaic.querySelectorAll<HTMLButtonElement>('.mosaic-tile')];
  const current = tiles.indexOf(event.currentTarget);
  const next =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? tiles.length - 1
        : findMosaicNeighbor(
            tiles.map((tile) => tile.getBoundingClientRect()),
            current,
            event.key as MosaicDirection,
          );
  if (next >= 0) tiles[next]?.focus();
}

function Item({ name, itemId, image, category, index, position, zoom, selected, loading, onClick }: MosaicItemProps) {
  const focusId = itemId ?? name;
  const navigation = useContext(MosaicNavigation);
  const crop = { '--mosaic-crop-position': position, '--mosaic-crop-zoom': zoom } as CSSProperties;
  return (
    <li className="mosaic-item things-gallery-item" data-tag={category} style={{ gridArea: `tile${index}` }}>
      <button
        className="mosaic-tile"
        type="button"
        aria-label={name}
        title={name}
        aria-haspopup="dialog"
        data-selected={selected || undefined}
        data-mosaic-active={navigation?.activeId === focusId || undefined}
        tabIndex={navigation ? -1 : 0}
        onFocus={() => navigation?.setActiveId(focusId)}
        onKeyDown={moveFocus}
        onClick={(event) => {
          navigation?.setActiveId(focusId);
          event.currentTarget.focus({ preventScroll: true });
          onClick(event);
        }}
      >
        <img src={image} alt="" style={crop} loading={loading ?? (index < 20 ? 'eager' : 'lazy')} decoding="async" />
      </button>
    </li>
  );
}

function MosaicRoot({ className = '', children, style, onFocus, onBlur, ...props }: HTMLAttributes<HTMLUListElement>) {
  const count = Math.max(1, Children.count(children));
  const ids = Children.toArray(children).flatMap((child) =>
    isValidElement<MosaicItemProps>(child) ? [child.props.itemId ?? child.props.name] : [],
  );
  const [activeId, setActiveId] = useState<string | undefined>(undefined);
  const [focusWithin, setFocusWithin] = useState(false);
  const visibleActiveId = activeId && ids.includes(activeId) ? activeId : ids[0];
  if (activeId !== undefined && activeId !== visibleActiveId) setActiveId(visibleActiveId);
  const mobile = useMemo(() => calculateMosaicLayout(count, 1.4, 1.2), [count]);
  const tablet = useMemo(() => calculateMosaicLayout(count, 1.9, 1.6), [count]);
  const desktop = useMemo(() => calculateMosaicLayout(count, 2.4, 2), [count]);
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
    <MosaicNavigation.Provider value={{ activeId: visibleActiveId, setActiveId }}>
      <ul
        className={`mosaic ${className}`}
        data-density={count <= 4 ? 'sparse' : 'compact'}
        style={sizing}
        {...props}
        tabIndex={focusWithin ? -1 : 0}
        onFocus={(event) => {
          onFocus?.(event);
          if (event.defaultPrevented) return;
          setFocusWithin(true);
          // Safari can skip native buttons in its default sequential Tab mode.
          // A single list entry proxy forwards real focus to the remembered picture.
          if (event.target === event.currentTarget) {
            event.currentTarget
              .querySelector<HTMLButtonElement>('[data-mosaic-active="true"]')
              ?.focus({ preventScroll: true });
          }
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);
        }}
      >
        {children}
      </ul>
    </MosaicNavigation.Provider>
  );
}

export const Mosaic = Object.assign(MosaicRoot, { Item, Detail: MosaicDetail });
