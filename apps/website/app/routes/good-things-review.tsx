import { Fragment, useEffect, useState } from 'react';
import type { MetaFunction } from 'react-router';
import { categoryLabel, categorySlugs } from '../good-things/categories';
import { mosaicImageFor, things, type Thing } from '../good-things/good-things';
import { descriptionFor, ThingDetail } from '../good-things/thing-detail';
import { useMosaicSelection } from '../components/mosaic/mosaic-detail';
import '../styles/good-things.css';
import '../styles/good-things-review.css';

export const meta: MetaFunction = () => [
  { title: 'Good Things Overview' },
  { name: 'robots', content: 'noindex, nofollow, noimageindex' },
];

const categories = categorySlugs.map(categoryLabel);
type Draft = {
  name?: string;
  description?: string;
  category?: string;
  link?: string;
  linkText?: string;
  decision?: 'keep' | 'remove';
  image?: 'keep' | 'replace';
  note?: string;
  recipeIngredients?: string;
  recipeMethod?: string;
};
type Drafts = Record<string, Draft>;
const storageKey = 'good-things-review:v1';

function publishedCategory(thing: Thing) {
  return categoryLabel(thing.tags[0]);
}

function cleanDraft(thing: Thing, draft: Draft): Draft {
  const original: Draft = {
    name: thing.name,
    description: descriptionFor(thing),
    category: publishedCategory(thing),
    link: thing.link ?? '',
    linkText: thing.linkText ?? '',
    image: 'keep',
    note: '',
    recipeIngredients: thing.recipe?.ingredients.join('\n') ?? '',
    recipeMethod: thing.recipe?.method ?? '',
  };
  return Object.fromEntries(
    Object.entries(draft).filter(([key, value]) => value !== undefined && value !== original[key as keyof Draft]),
  ) as Draft;
}

export function reviewPayload(drafts: Drafts) {
  return JSON.stringify(
    {
      version: 1,
      total: things.length,
      items: Object.fromEntries(
        things.flatMap((thing) => {
          const draft = cleanDraft(thing, drafts[thing.id] ?? {});
          if (!Object.keys(draft).length) return [];
          return [[thing.id, { proposedCategory: publishedCategory(thing), ...draft }]];
        }),
      ),
    },
    null,
    2,
  );
}

export function reviewInstructions(drafts: Drafts) {
  return [
    'Update the Good Things content using the following draft. Match items by their stable IDs.',
    'Apply only explicit changed fields; leave all omitted fields and other items unchanged. An empty string removes the corresponding value. Category is the new category label; proposedCategory is the published category for reference only. Keep means reviewed, remove means delete the item. Image replace and note are instructions for the image or copy. Recipe ingredients are one per line. Preserve dynamic descriptions unless explicitly edited.',
    '',
    reviewPayload(drafts),
  ].join('\n');
}

type EditorProps = {
  thing: Thing;
  draft: Draft;
  update: <K extends keyof Draft>(key: K, value: Draft[K]) => void;
};

function editorLabel(field: string, thing: Thing) {
  return field + ' — ' + thing.name;
}

function NameEditor({ thing, draft, update }: EditorProps) {
  return (
    <input
      aria-label={editorLabel('Name', thing)}
      value={draft.name ?? thing.name}
      onChange={(event) => update('name', event.target.value)}
    />
  );
}

function CategoryEditor({ thing, draft, update }: EditorProps) {
  return (
    <select
      aria-label={editorLabel('Category', thing)}
      value={draft.category ?? publishedCategory(thing)}
      onChange={(event) => update('category', event.target.value)}
    >
      {categories.map((category) => (
        <option key={category}>{category}</option>
      ))}
    </select>
  );
}

function DescriptionEditor({ thing, draft, update }: EditorProps) {
  return (
    <textarea
      aria-label={editorLabel('Description', thing)}
      title={
        typeof thing.description === 'function' ? 'Dynamic description; leave unchanged to preserve it' : undefined
      }
      rows={2}
      value={draft.description ?? descriptionFor(thing)}
      onChange={(event) => update('description', event.target.value)}
    />
  );
}

function LinkEditor({ thing, draft, update }: EditorProps) {
  return (
    <input
      type="url"
      aria-label={editorLabel('Link', thing)}
      value={draft.link ?? thing.link ?? ''}
      placeholder="https://…"
      onChange={(event) => update('link', event.target.value)}
    />
  );
}

function LinkTextEditor({ thing, draft, update }: EditorProps) {
  return (
    <input
      aria-label={editorLabel('Link text', thing)}
      value={draft.linkText ?? thing.linkText ?? ''}
      placeholder="Learn more"
      onChange={(event) => update('linkText', event.target.value)}
    />
  );
}

function StatusEditor({ thing, draft, update }: EditorProps) {
  return (
    <select
      aria-label={editorLabel('Status', thing)}
      value={draft.decision ?? ''}
      onChange={(event) => update('decision', (event.target.value || undefined) as Draft['decision'])}
    >
      <option value="">Pending</option>
      <option value="keep">Keep / reviewed</option>
      <option value="remove">Remove</option>
    </select>
  );
}

function ImageEditor({ thing, draft, update }: EditorProps) {
  return (
    <select
      aria-label={editorLabel('Image', thing)}
      value={draft.image ?? 'keep'}
      onChange={(event) => update('image', event.target.value as Draft['image'])}
    >
      <option value="keep">Keep image</option>
      <option value="replace">Replace image</option>
    </select>
  );
}

function NoteEditor({ thing, draft, update }: EditorProps) {
  return (
    <textarea
      aria-label={editorLabel('Note', thing)}
      rows={2}
      value={draft.note ?? ''}
      placeholder="Image, credit or other direction"
      onChange={(event) => update('note', event.target.value)}
    />
  );
}

function IngredientEditor({ thing, draft, update }: EditorProps) {
  return (
    <textarea
      aria-label={editorLabel('Recipe ingredients', thing)}
      rows={2}
      value={draft.recipeIngredients ?? thing.recipe?.ingredients.join('\n') ?? ''}
      placeholder="One per line"
      onChange={(event) => update('recipeIngredients', event.target.value)}
    />
  );
}

function MethodEditor({ thing, draft, update }: EditorProps) {
  return (
    <textarea
      aria-label={editorLabel('Recipe method', thing)}
      rows={2}
      value={draft.recipeMethod ?? thing.recipe?.method ?? ''}
      onChange={(event) => update('recipeMethod', event.target.value)}
    />
  );
}

function linkLabel(link: string) {
  try {
    return new URL(link).hostname.replace(/^www\./, '');
  } catch {
    return link;
  }
}

function statusLabel(draft: Draft) {
  if (draft.decision === 'remove') return 'Remove';
  if (draft.decision === 'keep') return 'Reviewed';
  return 'Pending';
}

type RowProps = EditorProps & {
  sheet: boolean;
  editing: boolean;
  onEdit: () => void;
  onView: (trigger: HTMLButtonElement) => void;
  onReset: () => void;
};

function ReviewRow({ sheet, editing, onEdit, onView, onReset, ...props }: RowProps) {
  const { thing, draft } = props;
  const editable = sheet || editing;
  const changed = Object.keys(draft).length > 0;
  const category = draft.category ?? publishedCategory(thing);
  const categorySlug = categorySlugs.find((slug) => categoryLabel(slug) === category) ?? thing.tags[0];
  const link = draft.link ?? thing.link ?? '';
  const description = draft.description ?? descriptionFor(thing);
  return (
    <Fragment>
      <tr
        aria-label={thing.name}
        data-decision={draft.decision}
        data-changed={changed || undefined}
        data-editing={editable || undefined}
      >
        <td className="review-thumbnail-cell">
          <button
            type="button"
            className="review-thumbnail"
            aria-label={editorLabel('View published details', thing)}
            onClick={(event) => onView(event.currentTarget)}
            data-tag={categorySlug}
          >
            <img src={mosaicImageFor(thing)} width={36} height={36} loading="lazy" alt="" />
          </button>
        </td>
        <th scope="row" className="review-name-cell">
          {editable ? (
            <NameEditor {...props} />
          ) : (
            <span className="review-clamp" title={draft.name ?? thing.name}>
              {draft.name ?? thing.name}
            </span>
          )}
          {changed && <span className="review-changed">Draft</span>}
        </th>
        <td className="review-actions-cell">
          <button
            type="button"
            className="review-text-button"
            aria-label={editorLabel('View', thing)}
            onClick={(event) => onView(event.currentTarget)}
          >
            View
          </button>
          {!sheet && (
            <button
              type="button"
              className="review-text-button"
              aria-label={editorLabel(editing ? 'Done editing' : 'Edit', thing)}
              aria-expanded={editing}
              onClick={(event) => {
                const row = event.currentTarget.closest('tr');
                onEdit();
                if (!editing) requestAnimationFrame(() => row?.querySelector('input')?.focus({ preventScroll: true }));
              }}
            >
              {editing ? 'Done' : 'Edit'}
            </button>
          )}
          {changed && editable && (
            <button
              type="button"
              className="review-text-button"
              aria-label={editorLabel('Reset draft', thing)}
              onClick={onReset}
            >
              Reset
            </button>
          )}
        </td>
        <td className="review-category-cell">
          {editable ? (
            <CategoryEditor {...props} />
          ) : (
            <span className="review-category-pill" data-tag={categorySlug}>
              {category}
            </span>
          )}
        </td>
        <td className="review-description-cell">
          {editable ? (
            <DescriptionEditor {...props} />
          ) : (
            <span className="review-clamp" title={description}>
              {description || '—'}
            </span>
          )}
        </td>
        <td className="review-link-cell">
          {editable ? (
            <LinkEditor {...props} />
          ) : (
            <span className="review-link-label" title={link || undefined}>
              {link ? linkLabel(link) : '—'}
            </span>
          )}
        </td>
        <td className="review-status-cell">
          {editable ? <StatusEditor {...props} /> : <span>{statusLabel(draft)}</span>}
        </td>
        {sheet && (
          <>
            <td className="review-extra-cell">
              <LinkTextEditor {...props} />
            </td>
            <td className="review-extra-cell">
              <ImageEditor {...props} />
            </td>
            <td className="review-wide-cell">
              <NoteEditor {...props} />
            </td>
            <td className="review-wide-cell">
              <IngredientEditor {...props} />
            </td>
            <td className="review-wide-cell">
              <MethodEditor {...props} />
            </td>
          </>
        )}
      </tr>
      {editing && !sheet && (
        <tr className="review-inline-details">
          <td colSpan={7}>
            <div className="review-detail-fields">
              <div className="review-detail-field">
                <span>Link text</span>
                <LinkTextEditor {...props} />
              </div>
              <div className="review-detail-field">
                <span>Image</span>
                <ImageEditor {...props} />
              </div>
              <div className="review-detail-field">
                <span>Note</span>
                <NoteEditor {...props} />
              </div>
              <div className="review-detail-field">
                <span>Recipe ingredients</span>
                <IngredientEditor {...props} />
              </div>
              <div className="review-detail-field">
                <span>Recipe method</span>
                <MethodEditor {...props} />
              </div>
            </div>
            {typeof thing.description === 'function' && (
              <p className="review-muted">
                The published description is generated dynamically. Leave it unchanged to preserve the calculation.
              </p>
            )}
          </td>
        </tr>
      )}
    </Fragment>
  );
}

export default function GoodThingsReview() {
  const [drafts, setDrafts] = useState<Drafts>({});
  const [ready, setReady] = useState(false);
  const [canPersist, setCanPersist] = useState(false);
  const [persistence, setPersistence] = useState('Drafts are saved in this browser.');
  const [category, setCategory] = useState('All');
  const [filter, setFilter] = useState<'all' | 'changed' | 'pending' | 'reviewed' | 'removed'>('all');
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [exportVisible, setExportVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const { selected, showDetail, closeDetail } = useMosaicSelection<Thing>();

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved !== null) {
          const parsed = JSON.parse(saved) as Drafts;
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('Invalid draft data');
          }
          if (
            Object.values(parsed).some(
              (draft) =>
                !draft ||
                typeof draft !== 'object' ||
                Array.isArray(draft) ||
                Object.values(draft).some((value) => typeof value !== 'string'),
            )
          ) {
            throw new Error('Invalid draft entry');
          }
          setDrafts(
            Object.fromEntries(
              things.flatMap((thing) => {
                const draft = cleanDraft(thing, parsed[thing.id] ?? {});
                return Object.keys(draft).length ? [[thing.id, draft]] : [];
              }),
            ),
          );
        }
        setCanPersist(true);
      } catch {
        setPersistence('Saved drafts could not be read and were left untouched. Download new edits before closing.');
      }
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready || !canPersist) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(drafts));
    } catch {
      queueMicrotask(() => setPersistence('Browser storage is unavailable. Download your draft before closing.'));
    }
  }, [drafts, ready, canPersist]);

  function update(thing: Thing, change: Partial<Draft>, reset = false) {
    setMessage('');
    setDrafts((current) => {
      const next = { ...current };
      const draft = reset ? {} : cleanDraft(thing, { ...current[thing.id], ...change });
      if (Object.keys(draft).length) next[thing.id] = draft;
      else delete next[thing.id];
      return next;
    });
  }

  const reviewed = things.filter((thing) => drafts[thing.id]?.decision).length;
  const changed = Object.keys(drafts).length;
  const visible = things.filter((thing) => {
    const draft = drafts[thing.id];
    // Keep the original category group stable while editing a category cell.
    if (category !== 'All' && category !== publishedCategory(thing)) return false;
    if (filter === 'changed' && !draft) return false;
    if (filter === 'pending' && draft?.decision) return false;
    if (filter === 'reviewed' && draft?.decision !== 'keep') return false;
    if (filter === 'removed' && draft?.decision !== 'remove') return false;
    const term = query.trim().toLowerCase();
    return (
      !term ||
      [
        thing.name,
        draft?.name,
        publishedCategory(thing),
        draft?.category,
        descriptionFor(thing),
        draft?.description,
        thing.link,
        draft?.link,
        draft?.note,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(term)
    );
  });

  function download() {
    const url = URL.createObjectURL(new Blob([reviewPayload(drafts)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'good-things-review.json';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage('Draft downloaded.');
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(reviewInstructions(drafts));
      setMessage('Instructions copied. Paste them into Slack or ChatGPT.');
    } catch {
      setExportVisible(true);
      setMessage('Clipboard unavailable. Select and copy the instructions below.');
    }
  }

  return (
    <main className="good-things-review mosaic-palette">
      <header className="review-header">
        <div className="review-kicker">Content workspace</div>
        <h1>Good Things Overview</h1>
        <p>
          Review and edit the collection. <a href="/good-things">Public page ↗</a>
        </p>
      </header>

      <section className="review-controls" aria-label="Review controls">
        <div className="review-toolbar">
          <div role="group" aria-label="Overview mode" className="review-mode">
            <button
              type="button"
              aria-pressed={mode === 'view'}
              onClick={() => {
                setMode('view');
                setEditingId(null);
              }}
            >
              View
            </button>
            <button
              type="button"
              aria-pressed={mode === 'edit'}
              onClick={() => {
                setMode('edit');
                setEditingId(null);
              }}
            >
              Edit
            </button>
          </div>
          <div className="review-counts">
            <strong>{changed} changed</strong> · {reviewed}/{things.length} reviewed
          </div>
          <div className="review-export">
            <button type="button" className="review-primary" onClick={copy} disabled={!ready || changed === 0}>
              Copy instructions
            </button>
            <button
              type="button"
              onClick={() => setExportVisible(!exportVisible)}
              aria-expanded={exportVisible}
              disabled={!ready || changed === 0}
            >
              Show draft
            </button>
            <button type="button" onClick={download} disabled={!ready || changed === 0}>
              Download JSON
            </button>
            <button type="button" disabled={!ready || changed === 0} onClick={() => setConfirmClear(!confirmClear)}>
              Clear drafts
            </button>
          </div>
        </div>
        {confirmClear && (
          <div className="review-clear-confirm" role="group" aria-label="Confirm clearing drafts">
            <span>Discard all local drafts? Copy or download them first if needed.</span>
            <button
              type="button"
              onClick={() => {
                setDrafts({});
                setConfirmClear(false);
                setExportVisible(false);
                setMessage('Drafts cleared.');
              }}
            >
              Discard all
            </button>
            <button type="button" onClick={() => setConfirmClear(false)}>
              Cancel
            </button>
          </div>
        )}
        <div className="review-categories" role="group" aria-label="Published category">
          {['All', ...categories].map((option) => {
            const count = things.filter((thing) => option === 'All' || publishedCategory(thing) === option).length;
            return (
              <button key={option} type="button" aria-pressed={category === option} onClick={() => setCategory(option)}>
                {option} <span>{count}</span>
              </button>
            );
          })}
        </div>
        <div className="review-filters">
          <label>
            Find an item
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name, category, copy or link"
            />
          </label>
          <label>
            Status
            <select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}>
              <option value="all">All items</option>
              <option value="changed">Changed</option>
              <option value="pending">Not yet reviewed</option>
              <option value="reviewed">Reviewed &amp; kept</option>
              <option value="removed">Marked for removal</option>
            </select>
          </label>
        </div>
        <p className="review-message" role="status">
          {message || visible.length + ' items shown. ' + persistence + ' Nothing is published automatically.'}
        </p>
        {exportVisible && (
          <label className="review-draft">
            Copyable update instructions
            <textarea
              readOnly
              rows={8}
              value={reviewInstructions(drafts)}
              onFocus={(event) => event.currentTarget.select()}
            />
          </label>
        )}
      </section>

      <p className="review-table-hint">
        {mode === 'edit'
          ? 'Edit any cell. Tab to move between fields; scroll horizontally for the rest of the columns.'
          : 'Select View for the published dialog, or Edit to change a row. Scroll horizontally if needed.'}
      </p>
      {/* Keyboard users need a focusable scroll region to reach offscreen sheet columns. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div className="review-table-scroll" role="region" aria-label="Good Things table" tabIndex={0}>
        <table className={'review-table' + (mode === 'edit' ? ' review-sheet' : '')} aria-busy={!ready}>
          <thead>
            <tr>
              <th scope="col">Photo</th>
              <th scope="col">Name</th>
              <th scope="col">Actions</th>
              <th scope="col">Category</th>
              <th scope="col">Description</th>
              <th scope="col">Link</th>
              <th scope="col">Status</th>
              {mode === 'edit' && (
                <>
                  <th scope="col">Link text</th>
                  <th scope="col">Image</th>
                  <th scope="col">Note</th>
                  <th scope="col">Recipe ingredients</th>
                  <th scope="col">Recipe method</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {visible.map((thing) => (
              <ReviewRow
                key={thing.id}
                thing={thing}
                draft={drafts[thing.id] ?? {}}
                update={(key, value) => update(thing, { [key]: value })}
                sheet={mode === 'edit'}
                editing={editingId === thing.id}
                onEdit={() => setEditingId(editingId === thing.id ? null : thing.id)}
                onView={(trigger) => showDetail(thing, trigger)}
                onReset={() => update(thing, {}, true)}
              />
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={mode === 'edit' ? 12 : 7}>No items match these filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {selected && <ThingDetail thing={selected} onClose={closeDetail} />}
    </main>
  );
}
