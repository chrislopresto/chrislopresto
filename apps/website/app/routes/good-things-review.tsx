import { useEffect, useState } from 'react';
import type { MetaFunction } from 'react-router';
import { categoryLabel } from '../good-things/categories';
import { mosaicImageFor, things, type Thing } from '../good-things/good-things';
import { descriptionFor, ThingImageCredit } from '../good-things/thing-detail';
import '../styles/good-things-review.css';

export const meta: MetaFunction = () => [
  { title: 'Good Things Overview' },
  { name: 'robots', content: 'noindex, nofollow, noimageindex' },
];

const categories = ['Music', 'Books', 'Entertainment', 'Food & Drink', 'Tech', 'Everyday', 'Places'] as const;
type Category = (typeof categories)[number];
const categoryByTag: Record<string, Category> = {
  music: 'Music',
  books: 'Books',
  entertainment: 'Entertainment',
  movies: 'Entertainment',
  games: 'Entertainment',
  sports: 'Entertainment',
  'food-drink': 'Food & Drink',
  food: 'Food & Drink',
  tech: 'Tech',
  everyday: 'Everyday',
  style: 'Everyday',
  watches: 'Everyday',
  writing: 'Everyday',
  places: 'Places',
};

type Draft = {
  name?: string;
  description?: string;
  category?: Category;
  decision?: 'keep' | 'remove';
  image?: 'keep' | 'replace';
  note?: string;
  recipeIngredients?: string;
  recipeMethod?: string;
};
type Drafts = Record<string, Draft>;
const storageKey = 'good-things-review:v1';

function proposedCategory(thing: Thing): Category {
  if (thing.id === 'obsidian') return 'Tech';
  return categoryByTag[thing.tags[0]] ?? 'Everyday';
}

export function reviewPayload(drafts: Drafts) {
  return JSON.stringify(
    {
      version: 1,
      total: things.length,
      proposedCategoryMapping: categoryByTag,
      proposedItemExceptions: { obsidian: 'Tech' },
      items: Object.fromEntries(
        things.flatMap((thing) => {
          const draft = drafts[thing.id];
          if (!draft || !Object.keys(draft).length) return [];
          return [[thing.id, { proposedCategory: proposedCategory(thing), ...draft }]];
        }),
      ),
    },
    null,
    2,
  );
}

function ReviewCard({ thing, draft, onChange }: { thing: Thing; draft: Draft; onChange: (value: Draft) => void }) {
  const original = descriptionFor(thing);
  const category = draft.category ?? proposedCategory(thing);
  const description = draft.description ?? original;
  const id = thing.id;
  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    onChange({ ...draft, [key]: value });
  };
  return (
    <article className="review-card" aria-labelledby={`review-${id}`} data-decision={draft.decision ?? 'pending'}>
      <div className="review-visual">
        <div className="review-photo">
          <a href={thing.image} target="_blank" rel="noreferrer" aria-label={`Open original image for ${thing.name}`}>
            <img src={thing.image} alt={thing.name} loading="lazy" />
          </a>
          <div className="review-crop" title="Current mosaic crop">
            <img
              src={mosaicImageFor(thing)}
              alt=""
              loading="lazy"
              style={{
                objectPosition: thing.mosaicCrop?.position ?? '50% 50%',
                transformOrigin: thing.mosaicCrop?.position ?? '50% 50%',
                transform: `scale(${thing.mosaicCrop?.zoom ?? 1})`,
              }}
            />
          </div>
        </div>
        <div className="review-visual-caption">
          <span>Original · mosaic crop inset</span>
          <label>
            <span className="review-sr-only">Image decision for {thing.name}</span>
            <select
              value={draft.image ?? 'keep'}
              onChange={(event) => update('image', event.target.value as 'keep' | 'replace')}
            >
              <option value="keep">Keep image</option>
              <option value="replace">Replace image</option>
            </select>
          </label>
        </div>
        {thing.imageCredit && (
          <div className="review-credit">
            <ThingImageCredit credit={thing.imageCredit} />
          </div>
        )}
      </div>

      <div className="review-fields">
        <div className="review-card-heading">
          <h2 id={`review-${id}`}>{thing.name}</h2>
          <span className="review-status">
            {draft.decision === 'keep' ? 'Reviewed' : draft.decision === 'remove' ? 'Remove' : 'Pending'}
          </span>
        </div>
        <div className="review-field-pair">
          <label>
            Name
            <input
              value={draft.name ?? thing.name}
              onChange={(event) => update('name', event.target.value === thing.name ? undefined : event.target.value)}
            />
          </label>
          <label>
            Category
            <select
              value={category}
              onChange={(event) =>
                update(
                  'category',
                  event.target.value === proposedCategory(thing) ? undefined : (event.target.value as Category),
                )
              }
            >
              {categories.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
        </div>
        <p className="review-original-tag">
          Published category: {thing.tags.map(categoryLabel).join(', ')}
          {thing.legacyTags?.length ? ` · Former tags: ${thing.legacyTags.join(', ')}` : ''}
          {draft.category !== undefined ? ` · Draft: ${draft.category}` : ''}
        </p>
        <label className="review-description">
          Description <span>Leave blank to omit.</span>
          <textarea
            rows={3}
            value={description}
            onChange={(event) =>
              update('description', event.target.value === original ? undefined : event.target.value)
            }
          />
        </label>
        {typeof thing.description === 'function' && (
          <p className="review-original-tag">
            Current description is generated dynamically. Leave unchanged to preserve that behavior.
          </p>
        )}
        {(draft.name !== undefined || draft.description !== undefined) && (
          <details className="review-original">
            <summary>Original published text</summary>
            <b>{thing.name}</b>
            <p>{original}</p>
          </details>
        )}
        {thing.recipe && (
          <details className="review-original">
            <summary>Recipe copy</summary>
            <label>
              Ingredients (one per line)
              <textarea
                rows={4}
                value={draft.recipeIngredients ?? thing.recipe.ingredients.join('\n')}
                onChange={(event) => update('recipeIngredients', event.target.value)}
              />
            </label>
            <label>
              Method
              <textarea
                rows={3}
                value={draft.recipeMethod ?? thing.recipe.method}
                onChange={(event) => update('recipeMethod', event.target.value)}
              />
            </label>
          </details>
        )}
        <label>
          Note <span>Optional image replacement or other direction</span>
          <input
            value={draft.note ?? ''}
            placeholder="e.g. use a different photo"
            onChange={(event) => update('note', event.target.value || undefined)}
          />
        </label>
        <div className="review-card-actions">
          {thing.link && (
            <a href={thing.link} target="_blank" rel="noreferrer">
              Current link ↗
            </a>
          )}
          <button
            className="review-remove"
            type="button"
            onClick={() => update('decision', draft.decision === 'remove' ? undefined : 'remove')}
          >
            {draft.decision === 'remove' ? 'Undo remove' : 'Remove item'}
          </button>
          <button
            className="review-primary"
            type="button"
            onClick={() => update('decision', draft.decision === 'keep' ? undefined : 'keep')}
          >
            {draft.decision === 'keep' ? 'Undo review' : 'Keep & review'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function GoodThingsReview() {
  const [drafts, setDrafts] = useState<Drafts>({});
  const [ready, setReady] = useState(false);
  const [persistence, setPersistence] = useState('Draft is saved in this browser only.');
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [filter, setFilter] = useState<'pending' | 'all' | 'reviewed' | 'removed'>('all');
  const [query, setQuery] = useState('');
  const [exportVisible, setExportVisible] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Read browser storage after hydration, never during the server render.
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) setDrafts(JSON.parse(saved) as Drafts);
      } catch {
        setPersistence('Draft could not be loaded. Download a copy before closing.');
      }
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(drafts));
    } catch {
      queueMicrotask(() => setPersistence('Browser storage is unavailable. Download your draft before closing.'));
    }
  }, [drafts, ready]);

  const update = (id: string, draft: Draft) => {
    setMessage('');
    setDrafts((current) => {
      const next = { ...current };
      const clean = Object.fromEntries(Object.entries(draft).filter(([, value]) => value !== undefined)) as Draft;
      if (Object.keys(clean).length) next[id] = clean;
      else delete next[id];
      return next;
    });
  };
  const reviewed = things.filter((thing) => drafts[thing.id]?.decision).length;
  const removed = things.filter((thing) => drafts[thing.id]?.decision === 'remove').length;
  const visible = things.filter((thing) => {
    const draft = drafts[thing.id];
    const assigned = draft?.category ?? proposedCategory(thing);
    if (category !== 'All' && category !== assigned) return false;
    if (filter === 'pending' && draft?.decision) return false;
    if (filter === 'reviewed' && draft?.decision !== 'keep') return false;
    if (filter === 'removed' && draft?.decision !== 'remove') return false;
    const term = query.trim().toLocaleLowerCase();
    return (
      !term ||
      [thing.name, draft?.name, thing.tags.join(' '), descriptionFor(thing), draft?.description, assigned]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase()
        .includes(term)
    );
  });

  const download = () => {
    const url = URL.createObjectURL(new Blob([reviewPayload(drafts)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'good-things-review.json';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage('Draft downloaded. Share the file when you are ready.');
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reviewPayload(drafts));
      setMessage('Draft copied. Paste it in Slack or ChatGPT.');
    } catch {
      setExportVisible(true);
      setMessage('Clipboard unavailable. Select and copy the draft below.');
    }
  };
  return (
    <main className="good-things-review">
      <header className="review-header">
        <div className="review-kicker">Collection overview / editable draft</div>
        <h1>Good Things Overview</h1>
        <p>
          Review the existing images and exact published copy. Change what you want, remove anything that does not
          belong.
        </p>
        <div className="review-review-progress">
          <div>
            <strong>{reviewed}</strong> / {things.length} reviewed · {removed} removed
          </div>
          <progress value={reviewed} max={things.length} aria-label="Review progress" />
          <small>{persistence} Nothing is published or sent automatically.</small>
        </div>
      </header>
      <section className="review-controls" aria-label="Review controls">
        <div className="review-category-label">
          Category groups <span>Review each item’s assignment</span>
        </div>
        <div className="review-categories">
          {(['All', ...categories] as const).map((option) => {
            const count = things.filter(
              (thing) => option === 'All' || (drafts[thing.id]?.category ?? proposedCategory(thing)) === option,
            ).length;
            return (
              <button type="button" key={option} aria-pressed={category === option} onClick={() => setCategory(option)}>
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
              placeholder="Name, tag or original copy"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label>
            Status
            <select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}>
              <option value="all">All items</option>
              <option value="pending">Not yet reviewed</option>
              <option value="reviewed">Reviewed & kept</option>
              <option value="removed">Marked for removal</option>
            </select>
          </label>
          <div className="review-export">
            <button type="button" onClick={copy}>
              Copy draft
            </button>
            <button type="button" className="review-primary" onClick={download}>
              Download JSON ↓
            </button>
          </div>
        </div>
        <div role="status" className="review-message">
          {message || `${visible.length} items shown`}
        </div>
        {exportVisible && (
          <label>
            Draft JSON
            <textarea readOnly rows={8} value={reviewPayload(drafts)} />
          </label>
        )}
      </section>
      <section className="review-list" aria-label="Good Things to review" aria-busy={!ready}>
        {visible.map((thing) => (
          <ReviewCard
            key={thing.id}
            thing={thing}
            draft={drafts[thing.id] ?? {}}
            onChange={(draft) => update(thing.id, draft)}
          />
        ))}
        {visible.length === 0 && <p>No items match these filters.</p>}
      </section>
      <footer className="review-footer">
        <b>
          {reviewed} of {things.length} reviewed
        </b>
        <p>Download or copy the draft and send it back to make the changes. Untouched items remain unchanged.</p>
        <button className="review-primary" type="button" onClick={download}>
          Download JSON ↓
        </button>
      </footer>
    </main>
  );
}
