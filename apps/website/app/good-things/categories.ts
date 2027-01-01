// Canonical category slugs are used in URLs, filters, cards and mosaic metadata.
const labels = {
  music: 'Music',
  books: 'Books',
  entertainment: 'Entertainment',
  'food-drink': 'Food & Drink',
  tech: 'Tech',
  everyday: 'Everyday',
  places: 'Places',
} as const;

export type CategorySlug = keyof typeof labels;
export const categorySlugs = Object.keys(labels) as CategorySlug[];

function isCategorySlug(tag: string): tag is CategorySlug {
  return Object.hasOwn(labels, tag);
}

export function categoryLabel(tag: string): string {
  return isCategorySlug(tag) ? labels[tag] : tag;
}

export function parseCategoryTags(value: string | null): CategorySlug[] {
  return [...new Set((value ?? '').split(',').filter(isCategorySlug))];
}
