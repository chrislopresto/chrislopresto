import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { MetaFunction } from 'react-router';
import { useNavigationType, useSearchParams } from 'react-router';
import { Page } from '../components/page/page';
import { FilterList } from '../components/filter-list/filter-list';
import { Mosaic } from '../components/mosaic/mosaic';
import { mosaicImageFor, things } from '../good-things/good-things';
import type { Thing } from '../good-things/good-things';
import { externalLinkProps } from '../utilities/link';
import '../styles/good-things.css';

export const meta: MetaFunction = () => {
  return [{ title: 'Chris LoPresto | Good Things' }, { name: 'description', content: 'Chris LoPresto | Good Things' }];
};

const allTags = [...new Set(things.flatMap((t) => t.tags))].sort();

// The print composition interleaves categories and shapes; the index retains the collection order.
const mosaicOrder = [
  'nomos-ahoi-neomatik-siren-blue',
  'el-yucateco-green-chile-habanero',
  'lochby-pocket-notebook',
  'crescent-lake',
  'adidas-samba-og',
  'phantom-tollbooth',
  'wall-e',
  'yamaha-yc88',
  'spirited',
  'yeti-tumblers',
  'raycast',
  'subaru-impreza',
  'lincoln-highway',
  'peter-gabriel',
  'cafe-du-monde-coffee-chicory',
  '1984',
  'sara-bareilles',
  'withnail-and-i',
  'arturia-minifreak-49',
  'what-art-does',
  'readwise',
  'tears-for-fears',
  'billy-joel',
  'the-beatles',
  'obsidian',
  'negroni',
  'good-strategy-bad-strategy',
  'politics-and-the-english-language',
  'breitling-superocean',
  'trakke-bannoch-pro',
  'bill-evans',
  'hitchhikers-guide',
  'new-york-mets',
  'brad-mehldau',
  'simple-sabotage-field-manual',
  'shigeru-kawai-sk-3',
  'chemex-coffeemaker',
  'keith-jarrett',
  'tactile-turn-slim-switch-pen',
  'bjork',
  'timex-snoopy-space-traveler',
  'miles-davis',
  'miles-davis-kind-of-blue',
  'almanack-of-naval-ravikant',
  'raspberry-pi-5',
  'monty-python',
  'samsung-frame',
  'oh-crap-potty-training',
  'john-denver',
  'baseball-100',
  'seiko-seikomatic-self-dater',
  'bela-fleck-and-the-flecktones',
  'kef-speakers',
  'mutemath',
  'depeche-mode',
  'beatles-bob-spitz',
  'radiohead',
  'agents-of-good-roots',
  'old-fashioned',
  'chris-thile',
  'wiim-amp',
  'timex-marlin-snoopy',
  'the-smiths',
  'elton-john',
  'design-that-scales',
  'sting',
  'brahms-german-requiem',
  'cloudflare',
  'spinal-tap',
  'nyt-crossword',
  'things-3',
];

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function descriptionFor(thing: Thing) {
  return typeof thing.description === 'function' ? thing.description() : thing.description;
}

function ThingDetail({ thing, onClose }: { thing: Thing; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const element = dialog.current;
    if (!element?.open) element?.showModal();
    closeButton.current?.focus({ preventScroll: true });
    return () => window.clearTimeout(closeTimer.current);
  }, []);

  function closeNow() {
    window.clearTimeout(closeTimer.current);
    dialog.current?.close();
  }

  function dismiss() {
    if (!dialog.current?.open || closingRef.current) return;
    const motion = document.documentElement.dataset.motion;
    if (motion === 'reduced' || (motion !== 'on' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      closeNow();
      return;
    }
    closingRef.current = true;
    setClosing(true);
    closeTimer.current = window.setTimeout(closeNow, 220);
  }

  return (
    // Native dialog backdrop click supplements Escape and the Close button.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialog}
      className="thing-detail"
      data-tag={thing.tags[0]}
      aria-labelledby="thing-detail-title"
      aria-describedby="thing-detail-description"
      data-closing={closing}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onAnimationEnd={(event) => {
        if (
          event.target === dialog.current &&
          event.animationName === 'thing-detail-out' &&
          !event.pseudoElement &&
          closingRef.current
        )
          closeNow();
      }}
      onClick={(event) => {
        const element = dialog.current;
        if (!element || event.target !== element) return;
        const rect = element.getBoundingClientRect();
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          dismiss();
      }}
    >
      <div className="thing-detail-header">
        <p className="thing-category">{thing.tags.join(' · ')}</p>
        <button
          ref={closeButton}
          type="button"
          onClick={dismiss}
          className="thing-detail-close"
          aria-label="Close details"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="thing-detail-body">
        <figure className="thing-detail-media">
          <div className="thing-detail-image">
            <img src={thing.image} alt={thing.name} />
          </div>
          {thing.imageCredit && (
            <figcaption className="thing-image-credit">
              Image:{' '}
              {thing.imageCredit.source ? (
                <a href={thing.imageCredit.source} {...externalLinkProps}>
                  {thing.imageCredit.author}
                </a>
              ) : (
                thing.imageCredit.author
              )}
              {thing.imageCredit.license && (
                <>
                  {' '}
                  ·{' '}
                  {thing.imageCredit.licenseUrl ? (
                    <a href={thing.imageCredit.licenseUrl} {...externalLinkProps}>
                      {thing.imageCredit.license}
                    </a>
                  ) : (
                    thing.imageCredit.license
                  )}
                </>
              )}
              {thing.imageCredit.note && <> · {thing.imageCredit.note}</>}
            </figcaption>
          )}
        </figure>
        <div className="thing-detail-copy">
          <h2 id="thing-detail-title" className="thing-title">
            {thing.name}
          </h2>
          <p id="thing-detail-description" className="thing-description">
            {descriptionFor(thing)}
          </p>
          {thing.recipe && (
            <section className="thing-recipe" aria-label="My recipe">
              <h3>My recipe</h3>
              <ul>
                {thing.recipe.ingredients.map((ingredient) => (
                  <li key={ingredient}>{ingredient}</li>
                ))}
              </ul>
              <p>{thing.recipe.method}</p>
            </section>
          )}
          {thing.link && (
            <a
              href={thing.link}
              {...externalLinkProps}
              className="thing-link"
              aria-label={thing.linkText ? `${thing.linkText} — ${thing.name}` : `Learn more about ${thing.name}`}
            >
              {thing.linkText ?? 'Learn more'} <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default function Things() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigationType = useNavigationType();
  const committedParams = searchParams.toString();
  const [urlState, setUrlState] = useState({
    committed: committedParams,
    navigationType,
    pending: null as string | null,
  });

  // Control values are immediate while the router commits a matching URL.
  // Reconcile only when the router's committed location changes, preserving
  // a newer pending edit and honoring external/back/forward navigation.
  const locationChanged = urlState.committed !== committedParams || urlState.navigationType !== navigationType;
  const shouldReconcile = locationChanged && (navigationType !== 'REPLACE' || urlState.pending === committedParams);
  const pending = shouldReconcile ? null : urlState.pending;
  if (locationChanged) {
    setUrlState({ committed: committedParams, navigationType, pending });
  }

  const params = new URLSearchParams(pending ?? committedParams);
  const activeTagKey = params.get('tags') ?? '';
  const activeTags = activeTagKey.split(',').filter(Boolean);
  const query = params.get('q') ?? '';
  const view = params.get('view') === 'list' ? 'list' : 'mosaic';
  const [selected, setSelected] = useState<Thing | null>(null);
  const returnFocus = useRef<HTMLButtonElement | null>(null);
  const toolsRef = useRef<HTMLDivElement>(null);
  const [viewFocusWithin, setViewFocusWithin] = useState(false);
  const normalizedQuery = normalizeSearch(query.trim());

  // Reveal the most recently selected tag in the mobile tray without moving the page.
  useEffect(() => {
    const tray = toolsRef.current?.querySelector<HTMLElement>('.things-filters');
    if (!tray || tray.scrollWidth <= tray.clientWidth) return;
    const tag = activeTagKey.split(',').filter(Boolean).at(-1) ?? 'all';
    const button = [...tray.querySelectorAll<HTMLButtonElement>('[data-tag]')].find((item) => item.dataset.tag === tag);
    if (!button) return;
    const trayBounds = tray.getBoundingClientRect();
    const buttonBounds = button.getBoundingClientRect();
    if (buttonBounds.left < trayBounds.left) {
      tray.scrollBy({ left: buttonBounds.left - trayBounds.left - 4, behavior: 'auto' });
    } else if (buttonBounds.right > trayBounds.right) {
      tray.scrollBy({ left: buttonBounds.right - trayBounds.right + 4, behavior: 'auto' });
    }
  }, [activeTagKey]);

  const filteredThings = things.filter(
    (thing) =>
      (!activeTags.length || thing.tags.some((tag) => activeTags.includes(tag))) &&
      (!normalizedQuery ||
        normalizeSearch(
          [
            thing.name,
            descriptionFor(thing),
            ...thing.tags,
            ...(thing.recipe?.ingredients ?? []),
            thing.recipe?.method,
          ].join(' '),
        ).includes(normalizedQuery)),
  );

  const mosaicThings = [...filteredThings].sort((a, b) => {
    const position = (thing: Thing) => {
      const index = mosaicOrder.indexOf(thing.id);
      return index === -1 ? mosaicOrder.length : index;
    };
    return position(a) - position(b);
  });

  function updateParams(update: (params: URLSearchParams) => void) {
    const previous = pending ?? committedParams;
    const next = new URLSearchParams(previous);
    update(next);
    const value = next.toString();
    if (value === previous) return;
    setUrlState({ committed: committedParams, navigationType, pending: value });
    setSearchParams(next, { replace: true, preventScrollReset: true });
  }

  function toggleTag(tag: string) {
    updateParams((params) => {
      const current = params.get('tags')?.split(',').filter(Boolean) ?? [];
      const next = current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag];
      if (next.length) params.set('tags', next.join(','));
      else params.delete('tags');
    });
  }

  function clearTags() {
    updateParams((params) => params.delete('tags'));
  }

  function clearFilters() {
    updateParams((params) => {
      params.delete('tags');
      params.delete('q');
    });
  }

  function moveViewFocus(event: KeyboardEvent<HTMLButtonElement>) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const group = event.currentTarget.closest('.things-view-toggle');
    const buttons = [...(group?.querySelectorAll<HTMLButtonElement>('button') ?? [])];
    const index = buttons.indexOf(event.currentTarget);
    if (!buttons.length || index < 0) return;
    event.preventDefault();
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? buttons.length - 1
          : (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
    buttons[next]?.focus();
  }

  function chooseView(next: 'mosaic' | 'list') {
    updateParams((params) => {
      if (next === 'list') params.set('view', 'list');
      else params.delete('view');
    });
  }

  function showDetail(thing: Thing, trigger: HTMLButtonElement) {
    returnFocus.current = trigger;
    setSelected(thing);
  }

  function closeDetail() {
    setSelected(null);
    // Native dialog normally restores focus. Only supply a fallback if focus is left in the closed dialog or page body.
    // Do not steal focus back from a control the visitor has already moved to.
    const active = document.activeElement;
    if (!active || active === document.body || active.closest('.thing-detail')) {
      returnFocus.current?.focus({ preventScroll: true });
    }
  }

  return (
    <Page className="good-things-page">
      <Page.Header title="Good Things">
        <p>A few good things I appreciate in life.</p>
      </Page.Header>
      <div className="things-tools" ref={toolsRef}>
        <FilterList className="things-filters" aria-label="Filter good things">
          <FilterList.Item data-tag="all" pressed={activeTags.length === 0} onClick={clearTags}>
            all
          </FilterList.Item>
          {allTags.map((tag) => (
            <FilterList.Item key={tag} data-tag={tag} pressed={activeTags.includes(tag)} onClick={() => toggleTag(tag)}>
              {tag}
            </FilterList.Item>
          ))}
        </FilterList>
        <div className="things-view-tools">
          <label className="things-search">
            <span className="things-visually-hidden">Search good things</span>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="10.5" cy="10.5" r="5.5" />
              <path d="m15 15 4.5 4.5" />
            </svg>
            <input
              type="search"
              placeholder="Find a thing…"
              value={query}
              onChange={(event) => {
                const value = event.currentTarget.value;
                updateParams((params) => {
                  if (value) params.set('q', value);
                  else params.delete('q');
                });
              }}
            />
          </label>
          <FilterList
            className="things-view-toggle"
            aria-label="Good Things view"
            tabIndex={viewFocusWithin ? -1 : 0}
            onFocus={(event) => {
              setViewFocusWithin(true);
              if (event.target === event.currentTarget) {
                event.currentTarget
                  .querySelector<HTMLButtonElement>('[aria-pressed="true"]')
                  ?.focus({ preventScroll: true });
              }
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setViewFocusWithin(false);
            }}
          >
            <FilterList.Item
              pressed={view === 'mosaic'}
              tabIndex={-1}
              onKeyDown={moveViewFocus}
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true });
                chooseView('mosaic');
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2 2h8v10H2zM12 2h6v4h-6zM12 8h6v4h-6zM2 14h6v4H2zM10 14h8v4h-8z" />
              </svg>
              Mosaic
            </FilterList.Item>
            <FilterList.Item
              pressed={view === 'list'}
              tabIndex={-1}
              onKeyDown={moveViewFocus}
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true });
                chooseView('list');
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2 3h3v3H2zM7 3h11v3H7zM2 8h3v3H2zM7 8h11v3H7zM2 13h3v3H2zM7 13h11v3H7z" />
              </svg>
              List
            </FilterList.Item>
          </FilterList>
        </div>
      </div>
      <div className="things-caption">
        <p className="things-status" role="status">
          {filteredThings.length} {filteredThings.length === 1 ? 'thing' : 'things'}
        </p>
        <p>
          {view === 'mosaic' ? 'Select any picture to explore' : 'Select a title to explore'}
          {view === 'mosaic' && <span className="things-keyboard-hint"> · Arrow keys to move</span>}
        </p>
      </div>
      {view === 'mosaic' && (
        <p id="mosaic-keyboard-instructions" className="things-visually-hidden">
          Use the arrow keys to move between pictures, Home or End to jump to the first or last picture, and Enter or
          Space to open details. Tab leaves the mosaic.
        </p>
      )}
      {filteredThings.length === 0 ? (
        <div className="things-empty">
          <p>No matching things.</p>
          <button type="button" onClick={clearFilters}>
            Show all
          </button>
        </div>
      ) : view === 'mosaic' ? (
        <Mosaic
          className="things-gallery"
          aria-label="Good Things mosaic"
          aria-describedby="mosaic-keyboard-instructions"
          role="list"
        >
          {mosaicThings.map((thing, index) => (
            <Mosaic.Item
              key={thing.id}
              itemId={thing.id}
              name={thing.name}
              image={mosaicThings.length > 8 ? mosaicImageFor(thing) : thing.image}
              category={thing.tags[0]}
              index={index}
              position={thing.mosaicCrop?.position ?? (thing.tags.includes('books') ? '50% 34%' : undefined)}
              zoom={thing.mosaicCrop?.zoom}
              selected={selected?.id === thing.id}
              onClick={(event) => showDetail(thing, event.currentTarget)}
            />
          ))}
        </Mosaic>
      ) : (
        // Safari drops list semantics when CSS removes markers.
        // eslint-disable-next-line jsx-a11y/no-redundant-roles
        <ul className="things-list" aria-label="Good Things list" role="list">
          {filteredThings.map((thing) => (
            <li key={thing.id} className="thing-list-item" data-tag={thing.tags[0]}>
              <div className="thing-list-thumbnail">
                <img src={thing.image} alt="" loading="lazy" decoding="async" />
              </div>
              <div className="thing-list-copy">
                <p className="thing-category">{thing.tags.join(' · ')}</p>
                <h2 className="thing-title">
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={(event) => showDetail(thing, event.currentTarget)}
                  >
                    {thing.name}
                  </button>
                </h2>
                <p className="thing-description">{descriptionFor(thing)}</p>
                {thing.link && (
                  <a
                    href={thing.link}
                    {...externalLinkProps}
                    className="thing-link"
                    aria-label={thing.linkText ? `${thing.linkText} — ${thing.name}` : `Learn more about ${thing.name}`}
                  >
                    {thing.linkText ?? 'Learn more'} <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {selected && <ThingDetail thing={selected} onClose={closeDetail} />}
    </Page>
  );
}
