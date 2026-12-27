import type { FC, ReactNode } from 'react';
import { css, cva } from '../../../../styled-system/css';
import type { SystemStyleObject } from '../../../../styled-system/types';
import { wrapCss } from '../../theme';
import { MusicSectionArt } from '../../music-navigation';
import type { MusicMarkKind } from '../music-dot-art/music-dot-art';

/** Album-like section rhythm on the site's palette tokens. */
const sectionToneCss = cva({
  base: {
    paddingBlock: 'clamp(1.5rem, 4vw, 3rem)',
    minWidth: 0,
    borderTop: '1px solid var(--music-rule)',
  },
  variants: {
    tone: {
      paper: {},
      paperDeep: {
        background: 'var(--music-paper-deep)',
        paddingInline: 'var(--site-spacing-md)',
        '@media (min-width: 700px)': { paddingInline: 'var(--site-spacing-xl)' },
      },
      inner: {
        background: 'var(--music-inner)',
        color: 'var(--music-ink)',
        paddingInline: 'var(--site-spacing-md)',
        '@media (min-width: 700px)': { paddingInline: 'var(--site-spacing-xl)' },
        '--music-section-rule': 'var(--music-cream-dim)',
        '--music-section-cat': 'var(--music-cream-dim)',
        '--music-section-heading': 'var(--music-ink)',
        '--music-section-note': 'var(--music-cream-dim)',
      },
    },
  },
  defaultVariants: { tone: 'paper' },
});

export type MusicSectionTone = 'paper' | 'paperDeep' | 'inner';

type MusicSectionProps = {
  tone?: MusicSectionTone;
  id?: string;
  'aria-labelledby'?: string;
  'aria-label'?: string;
  /** Styles for the <section> itself. */
  css?: SystemStyleObject;
  children?: ReactNode;
};

export const MusicSection: FC<MusicSectionProps> = ({
  tone = 'paper',
  id,
  css: cssProp = {},
  children,
  ...ariaProps
}) => (
  <section id={id} {...ariaProps} className={css(sectionToneCss.raw({ tone }), cssProp)}>
    <div className={css(wrapCss)}>{children}</div>
  </section>
);

/** The "Side A ——— cat. details" rule that opens each section. */
export const SideLabel: FC<{ disc: string; cat: string; css?: SystemStyleObject }> = ({
  disc,
  cat,
  css: cssProp = {},
}) => (
  <div
    className={css(
      {
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '.45rem',
        marginBottom: '.65rem',
      },
      cssProp,
    )}
  >
    <span
      className={css({
        fontWeight: 700,
        fontFamily: 'var(--music-font-mono)',
        fontSize: 'var(--site-type-small)',
        color: 'var(--music-mahogany)',
        whiteSpace: 'nowrap',
      })}
    >
      {disc}
    </span>
    <span
      aria-hidden="true"
      className={css({
        flex: '1',
        borderBottom: '1px solid var(--music-rule)',
      })}
    />
    <span
      className={css({
        fontSize: 'var(--site-type-small)',
        fontFamily: 'var(--music-font-mono)',
        letterSpacing: '.02em',
        color: 'var(--music-section-cat, var(--music-olive))',
        // Let the catalog text wrap on narrow phones instead of clipping.
        '@media (min-width: 541px)': { whiteSpace: 'nowrap' },
      })}
    >
      {cat}
    </span>
  </div>
);

/** Expressive shared section type with larger category artwork. */
export const SectionHeading: FC<{
  id?: string;
  css?: SystemStyleObject;
  children?: ReactNode;
  mark?: MusicMarkKind;
}> = ({ id, css: cssProp = {}, children, mark }) => (
  <h2
    id={id}
    className={`section-type ${css(
      {
        margin: '.4rem 0 .7rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: '0.55rem',
        '& .music-compact-art': { width: '1.55rem', height: '1.55rem', maxWidth: 'none', flex: '0 0 auto' },
        color: 'var(--music-section-heading, var(--music-ink))',
      },
      cssProp,
    )}`}
  >
    {mark && <MusicSectionArt kind={mark} size={25} />}
    {children}
  </h2>
);

/** Short typewritten note under a section heading. */
export const SectionNote: FC<{ css?: SystemStyleObject; children?: ReactNode }> = ({ css: cssProp = {}, children }) => (
  <p
    className={css(
      {
        fontSize: 'var(--site-type-body)',
        maxWidth: '42rem',
        color: 'var(--music-section-note, var(--music-ink-soft))',
        marginTop: 0,
        marginBottom: 'var(--site-spacing-lg)',
      },
      cssProp,
    )}
  >
    {children}
  </p>
);

/** Rubber-stamped eyebrow (hero + booking). */
export const EyebrowStamp: FC<{ css?: SystemStyleObject; children?: ReactNode }> = ({
  css: cssProp = {},
  children,
}) => (
  <span
    className={css(
      {
        display: 'inline-block',
        fontSize: 'var(--site-type-small)',
        fontWeight: 700,
        fontFamily: 'var(--music-font-mono)',
        color: 'var(--music-mahogany)',
        borderBottom: '2px solid var(--music-accent)',
        paddingBottom: '.2rem',
        marginBottom: 'var(--site-spacing-sm)',
      },
      cssProp,
    )}
  >
    {children}
  </span>
);

const tippedCss = cva({
  base: {
    margin: 0,
    background: 'var(--music-paper-lift)',
    border: '1px solid var(--music-ink)',
    boxShadow:
      '2px 2px 0 var(--site-color-turquoise), 4px 4px 0 var(--site-color-pink), 6px 6px 0 var(--site-color-gold)',
    width: 'calc(100% - 6px)',
    maxWidth: '24rem',
    minWidth: 0,
  },
  variants: {
    tilt: {
      right: {},
      left: {},
    },
  },
  defaultVariants: { tilt: 'right' },
});

type TippedPhotoProps = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  loading?: 'lazy' | 'eager';
  /** Typed part of the caption. */
  caption?: ReactNode;
  /** Pencilled aside rendered in the Caveat hand. */
  hand?: ReactNode;
  tilt?: 'right' | 'left';
  css?: SystemStyleObject;
};

/** Tipped-in photograph on a paper mount with tape corners + caption. */
export const TippedPhoto: FC<TippedPhotoProps> = ({
  src,
  alt,
  width,
  height,
  loading,
  caption,
  hand,
  tilt = 'right',
  css: cssProp = {},
}) => (
  <figure className={css(tippedCss.raw({ tilt }), cssProp)}>
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      className={css({
        display: 'block',
        width: '100%',
        height: 'auto',
      })}
    />
    {(caption || hand) && (
      <figcaption
        className={css({
          fontSize: 'var(--site-type-small)',
          padding: 'var(--site-spacing-xs) var(--site-spacing-sm)',
          color: 'var(--music-ink-soft)',
        })}
      >
        {caption}
        {caption && hand ? ' ' : null}
        {hand && (
          <span
            className={css({
              fontFamily: 'var(--music-font-mono)',
              fontSize: 'var(--site-type-small)',
              color: 'var(--music-mahogany)',
            })}
          >
            {hand}
          </span>
        )}
      </figcaption>
    )}
  </figure>
);
