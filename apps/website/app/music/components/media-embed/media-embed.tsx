import type { ReactElement } from 'react';
import { css } from '../../../../styled-system/css';
import type { SystemStyleObject } from '../../../../styled-system/types';
import type { VideoContent } from '../../content';

export type VideoEmbedProps = {
  video: VideoContent;
  css?: SystemStyleObject;
};

const frameCss = css.raw({
  position: 'relative',
  display: 'block',
  width: '100%',
  padding: 0,
  background: '#000',
  border: '1px solid var(--music-ink)',
  boxShadow: '2px 2px 0 var(--site-color-turquoise), 4px 4px 0 var(--site-color-pink)',
});

const posterCss = css({
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  objectFit: 'contain',
  pointerEvents: 'none',
});

const iframeCss = css({
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  border: 0,
});

function videoEmbedSrc(video: VideoContent): string {
  if (video.provider === 'youtube') {
    const start = video.startSeconds ? `&start=${video.startSeconds}` : '';
    return `https://www.youtube-nocookie.com/embed/${video.id}?playsinline=1${start}`;
  }
  return `https://player.vimeo.com/video/${video.id}?playsinline=1`;
}

/** Let the provider receive the first play gesture directly. The local still
 * is a loading backdrop, not an interactive cover over the player's controls. */
export function VideoEmbed({ video, css: cssProp = {} }: VideoEmbedProps): ReactElement {
  return (
    <div className={css(frameCss, cssProp)} style={{ aspectRatio: video.aspectRatio }}>
      {video.posterSrc && <img className={posterCss} src={video.posterSrc} alt="" loading="lazy" />}
      <iframe
        className={iframeCss}
        src={videoEmbedSrc(video)}
        title={video.title}
        loading="lazy"
        allow="fullscreen; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
