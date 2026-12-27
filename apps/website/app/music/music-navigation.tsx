import { MusicDotArt, type MusicMarkKind } from './components/music-dot-art/music-dot-art';

export const musicSections = [
  { id: 'overview', label: 'Music', art: 'keyboard' },
  { id: 'performances', label: 'Performances', art: 'broadcast' },
  { id: 'recordings', label: 'Recordings', art: 'record' },
  { id: 'gear', label: 'Gear', art: 'gear' },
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
  if (id === 'videos' || id === 'television') return 'performances';
  if (id === 'fine-print') return 'gear';
  if (id === 'booking') return 'contact';
}

export function MusicSectionIndicator({ section }: { section: MusicSectionId }) {
  const item = musicSections.find((entry) => entry.id === section) ?? musicSections[0];
  return (
    <span
      className="music-current-section"
      data-music-section={item.id}
      role="group"
      aria-label="Current music section"
    >
      <MusicDotArt kind={item.art} decorative />
      <span className="music-current-section-label">{item.label}</span>
    </span>
  );
}
