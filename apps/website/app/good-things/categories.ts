// Canonical category slugs are used in URLs, filters, cards and mosaic metadata.
const labels: Record<string, string> = {
  music: 'Music',
  books: 'Books',
  entertainment: 'Entertainment',
  'food-drink': 'Food & Drink',
  tech: 'Tech',
  everyday: 'Everyday',
  places: 'Places',
};

export const categorySlugs = Object.keys(labels);

export function categoryLabel(tag: string): string {
  return Object.hasOwn(labels, tag) ? labels[tag] : tag;
}

// Old bookmarks remain useful. Writing formerly mixed physical stationery
// and software, so that legacy filter selects both new groups.
const legacyAliases: Record<string, string[]> = {
  watches: ['everyday'],
  style: ['everyday'],
  writing: ['everyday', 'tech'],
  movies: ['entertainment'],
  games: ['entertainment'],
  sports: ['entertainment'],
  food: ['food-drink'],
};

export function normalizeCategoryTags(value: string | null): string[] {
  return [
    ...new Set(
      (value ?? '')
        .split(',')
        .filter(Boolean)
        .flatMap((tag) => (Object.hasOwn(legacyAliases, tag) ? legacyAliases[tag] : [tag])),
    ),
  ];
}
