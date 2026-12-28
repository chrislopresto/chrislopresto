import { DotIcon, type DotIconName } from '../components/dot-icon/dot-icon';
import { CategoryIndicator, type CategoryItem } from '../components/category-navigation/category-navigation';
import type { MusicMarkKind } from './components/music-dot-art/music-dot-art';

export const musicSections = [
  { id: 'overview', label: 'Music', art: 'keyboard' },
  { id: 'performances', label: 'Performances', art: 'broadcast' },
  { id: 'recordings', label: 'Recordings', art: 'record' },
  { id: 'gear', label: 'Gear', art: 'gear' },
  { id: 'technology', label: 'Technology', art: 'technology' },
  { id: 'background', label: 'Background', art: 'background' },
  { id: 'photos', label: 'Photos', art: 'camera' },
  { id: 'contact', label: 'Contact', art: 'contact' },
] as const satisfies ReadonlyArray<{ id: string; label: string; art: MusicMarkKind }>;

export type MusicSectionId = (typeof musicSections)[number]['id'];

export function isMusicSectionId(id: unknown): id is MusicSectionId {
  return musicSections.some((section) => section.id === id);
}

export function musicSectionFromHash(hash: string): MusicSectionId | undefined {
  const id = hash.replace(/^#/, '');
  if (isMusicSectionId(id)) return id;
  if (id === 'videos' || id === 'television' || id.startsWith('performance-')) return 'performances';
  if (id === 'fine-print') return 'gear';
  if (id === 'booking') return 'contact';
}

const compactMarks = {
  keyboard: 'keyboard',
  cassette: 'music',
  record: 'vinyl',
  broadcast: 'television',
  camera: 'camera',
  gear: 'pedal',
  technology: 'mixer',
  background: 'graduation',
  contact: 'envelope',
} as const satisfies Record<MusicMarkKind, DotIconName>;

export const musicCategories = musicSections
  .filter((section) => section.id !== 'overview')
  .map((section) => ({
    ...section,
    icon: compactMarks[section.art],
    artClassName: `music-dot-art music-compact-art music-dot-art--${section.art}`,
  })) satisfies CategoryItem[];

const musicOverview: CategoryItem = {
  id: 'overview',
  label: 'Overview',
  icon: 'keyboard',
  artClassName: 'music-dot-art music-compact-art music-dot-art--keyboard',
};

/** At navigation sizes a 15-dot square stays legible; the full-resolution
 * illustrations are reserved for the music sections themselves. */
export function MusicSectionArt({ kind, size = 28 }: { kind: MusicMarkKind; size?: number }) {
  return (
    <DotIcon
      name={compactMarks[kind]}
      size={size}
      className={`music-dot-art music-compact-art music-dot-art--${kind}`}
    />
  );
}

export function MusicPageTitle() {
  return (
    <span className="music-page-title">
      <MusicSectionArt kind="keyboard" size={24} />
      <span>Music</span>
    </span>
  );
}

export function MusicSectionIndicator({ section }: { section: MusicSectionId }) {
  const item = musicCategories.find((entry) => entry.id === section) ?? musicOverview;
  return <CategoryIndicator page="music" item={item} />;
}
