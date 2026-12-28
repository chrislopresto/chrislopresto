import type { CSSProperties, HTMLAttributes } from 'react';
import { primitiveColors } from '../../styles/palette';
import { wordmarkDiscScale, wordmarkGeometry, type WordmarkVariant } from '../../../theme/wordmark';

export type WordmarkProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  as?: 'span' | 'h1' | 'h2';
  variant?: WordmarkVariant;
  layout?: 'inline' | 'stacked';
  discColor?: 'palette' | 'orange' | 'ink';
};

export function Wordmark({
  as: Element = 'span',
  variant = 'flat',
  layout = 'inline',
  discColor = 'palette',
  className = '',
  style,
  ...props
}: WordmarkProps) {
  const geometry = wordmarkGeometry[variant];
  const discColors = {
    palette: `var(--site-wordmark-disc, ${primitiveColors.orange})`,
    orange: primitiveColors.orange,
    ink: 'currentColor',
  } as const;
  const variables = {
    '--brand-disc-scale': wordmarkDiscScale,
    '--brand-left': geometry.left,
    '--brand-right': geometry.right,
    '--brand-up': geometry.up,
    '--brand-cyan': primitiveColors.turquoise,
    '--brand-pink': primitiveColors.pink,
    '--brand-gold': primitiveColors.gold,
    '--brand-disc': discColors[discColor],
    ...style,
  } as CSSProperties;

  return (
    <Element
      className={`brand-wordmark brand-wordmark--${variant} brand-wordmark--${layout} ${className}`}
      style={variables}
      {...props}
    >
      <span className="brand-wordmark-label">Chris LoPresto</span>
      <span className="brand-wordmark-art" aria-hidden="true">
        <span className="brand-wordmark-first">Chris</span>{' '}
        <span className="brand-wordmark-last">
          L
          <span className="brand-wordmark-disc-slot">
            <span className="brand-wordmark-disc" />
          </span>
          <span className="brand-wordmark-tail">Presto</span>
        </span>
      </span>
    </Element>
  );
}
