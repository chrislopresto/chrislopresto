import type { MetaFunction } from 'react-router';
import { useSearchParams } from 'react-router';
import { Page } from '../components/page/page';
import { FilterList } from '../components/filter-list/filter-list';
import { Heading } from '../components/heading/heading';
import { css } from '../../styled-system/css';
import { things } from '../good-things/good-things';
import { externalLinkProps } from '../utilities/link';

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
    <Page>
      <Page.Header title="Good Things">
        <p>A few good things I appreciate in life.</p>
      </Page.Header>
      <FilterList aria-label="Filter good things">
        <FilterList.Item pressed={activeTags.length === 0} onClick={clearTags}>
          all
        </FilterList.Item>
        {allTags.map((tag) => (
          <FilterList.Item key={tag} pressed={activeTags.includes(tag)} onClick={() => toggleTag(tag)}>
            {tag}
          </FilterList.Item>
        ))}
      </FilterList>
      <ul className="good-things-list">
        {filteredThings.map((thing) => (
          <li key={thing.name}>
            <div
              className={css({
                display: 'flex',
                alignItems: 'flex-start',
                gap: '4',
              })}
            >
              <img
                src={thing.image}
                alt={thing.name}
                className={css({
                  width: '80px',
                  height: '80px',
                  borderRadius: 'md',
                  objectFit: 'cover',
                  flexShrink: 0,
                })}
              />
              <div>
                <Heading variant="heading" as="h2" css={{ mb: '0.5' }}>
                  {thing.name}
                </Heading>
                <p className={css({ textStyle: 'body' })}>
                  {typeof thing.description === 'function' ? thing.description() : thing.description}
                </p>
                {thing.link && (
                  <a
                    href={thing.link}
                    {...externalLinkProps}
                    className={css({
                      textStyle: 'body',
                      color: 'link',
                      _hover: { textDecoration: 'underline' },
                    })}
                  >
                    Learn more
                  </a>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Page>
  );
}
