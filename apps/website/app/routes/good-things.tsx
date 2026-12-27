import type { MetaFunction } from 'react-router';
import { useSearchParams } from 'react-router';
import { Page } from '../components/page/page';
import { FilterList } from '../components/filter-list/filter-list';
import { things } from '../good-things/good-things';
import { externalLinkProps } from '../utilities/link';
import '../styles/good-things.css';

export const meta: MetaFunction = () => {
  return [{ title: 'Chris LoPresto | Good Things' }, { name: 'description', content: 'Chris LoPresto | Good Things' }];
};

const allTags = [...new Set(things.flatMap((t) => t.tags))].sort();

export default function Things() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTags = searchParams.get('tags')?.split(',').filter(Boolean) ?? [];

  const filteredThings =
    activeTags.length > 0 ? things.filter((t) => t.tags.some((tag) => activeTags.includes(tag))) : things;

  function toggleTag(tag: string) {
    setSearchParams(
      (prev) => {
        const current = prev.get('tags')?.split(',').filter(Boolean) ?? [];
        const next = current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag];
        if (next.length === 0) {
          prev.delete('tags');
        } else {
          prev.set('tags', next.join(','));
        }
        return prev;
      },
      { replace: true, preventScrollReset: true },
    );
  }

  function clearTags() {
    setSearchParams(
      (prev) => {
        prev.delete('tags');
        return prev;
      },
      { replace: true, preventScrollReset: true },
    );
  }

  return (
    <Page className="good-things-page">
      <Page.Header title="Good Things">
        <p>A few good things I appreciate in life.</p>
      </Page.Header>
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
      <p className="things-status" role="status">
        {filteredThings.length} {filteredThings.length === 1 ? 'thing' : 'things'}
      </p>
      {filteredThings.length === 0 ? (
        <div className="things-empty">
          <p>No matching things.</p>
          <button type="button" onClick={clearTags}>
            Show all
          </button>
        </div>
      ) : (
        <ul className="things-gallery">
          {filteredThings.map((thing) => (
            <li key={thing.name} className="things-gallery-item" data-tag={thing.tags[0]}>
              <div className="thing-print">
                <img src={thing.image} alt={thing.name} loading="lazy" decoding="async" />
              </div>
              <div className="thing-caption">
                <p className="thing-category">{thing.tags.join(' · ')}</p>
                <h2 className="thing-title">{thing.name}</h2>
                <p className="thing-description">
                  {typeof thing.description === 'function' ? thing.description() : thing.description}
                </p>
                {thing.link && (
                  <a
                    href={thing.link}
                    {...externalLinkProps}
                    className="thing-link"
                    aria-label={`Learn more about ${thing.name}`}
                  >
                    Learn more <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
