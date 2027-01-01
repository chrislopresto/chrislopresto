import { Mosaic } from '../components/mosaic/mosaic';
import { categoryLabel } from './categories';
import type { Thing } from './good-things';
import { externalLinkProps } from '../utilities/link';

export function descriptionFor(thing: Thing) {
  return typeof thing.description === 'function' ? thing.description() : thing.description;
}

export function ThingImageCredit({ credit }: { credit: NonNullable<Thing['imageCredit']> }) {
  return (
    <>
      Image:{' '}
      {credit.source ? (
        <a href={credit.source} {...externalLinkProps}>
          {credit.author}
        </a>
      ) : (
        credit.author
      )}
      {credit.license && (
        <>
          {' '}
          ·{' '}
          {credit.licenseUrl ? (
            <a href={credit.licenseUrl} {...externalLinkProps}>
              {credit.license}
            </a>
          ) : (
            credit.license
          )}
        </>
      )}
      {credit.note && <> · {credit.note}</>}
    </>
  );
}

export function ThingDetail({ thing, onClose }: { thing: Thing; onClose: () => void }) {
  return (
    <Mosaic.Detail
      name={thing.name}
      category={thing.tags[0]}
      categoryLabel={thing.tags.map(categoryLabel).join(' · ')}
      image={thing.image}
      imageAlt={thing.imageAlt}
      description={descriptionFor(thing)}
      imageCredit={thing.imageCredit && <ThingImageCredit credit={thing.imageCredit} />}
      onClose={onClose}
    >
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
    </Mosaic.Detail>
  );
}
