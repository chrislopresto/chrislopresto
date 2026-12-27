import type { ReactElement } from 'react';
import { css } from '../../../../styled-system/css';
import type { SystemStyleObject } from '../../../../styled-system/types';

export type AudioSource =
  | { provider: 'spotify'; kind: 'track' | 'album'; id: string }
  | { provider: 'apple-music'; kind: 'track' | 'album'; albumId: string; trackId?: string }
  | { provider: 'soundcloud'; kind: 'track'; id: string };

export type AudioEmbedProps = {
  source: AudioSource;
  title: string;
  css?: SystemStyleObject;
};

function audioEmbed(source: AudioSource): { src: string; height: number } {
  switch (source.provider) {
    case 'spotify':
      return {
        src: `https://open.spotify.com/embed/${source.kind}/${source.id}`,
        height: source.kind === 'track' ? 152 : 352,
      };
    case 'apple-music':
      return {
        src: `https://embed.music.apple.com/us/album/${source.albumId}${source.trackId ? `?i=${source.trackId}` : ''}`,
        height: source.trackId ? 175 : 450,
      };
    case 'soundcloud':
      return {
        src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(
          `https://api.soundcloud.com/tracks/${source.id}`,
        )}&auto_play=false&show_user=true&color=%23C08A2B`,
        height: 166,
      };
  }
}

export function AudioEmbed({ source, title, css: cssProp = {} }: AudioEmbedProps): ReactElement {
  const { src, height } = audioEmbed(source);

  return (
    <iframe
      className={css({ display: 'block', marginTop: '.8rem', width: '100%', border: 0 }, cssProp)}
      style={
        source.provider === 'spotify' ? { borderRadius: 12, overflow: 'hidden', background: 'transparent' } : undefined
      }
      src={src}
      width="100%"
      height={height}
      title={title}
      loading="lazy"
      allow="autoplay; encrypted-media"
    />
  );
}
