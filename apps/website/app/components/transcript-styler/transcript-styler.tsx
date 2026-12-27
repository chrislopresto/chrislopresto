import { css } from '../../../styled-system/css';
import type { SystemStyleObject } from '../../../styled-system/types';
import React from 'react';

type TranscriptStylerProps = {
  css?: SystemStyleObject;
  children?: React.ReactNode;
};

export const transcriptStylerCss = css.raw({
  maxWidth: 'var(--site-layout-reading)',
  marginInline: 'auto',
  '& h1': {
    vr: true,
    textStyle: 'subtitle',
    letterSpacing: '-0.035em',
  },
  '& h2': {
    vr: true,
    textStyle: 'heading',
  },
  '& p': { vr: true },
  '& img': {
    borderRadius: 'site.subtle',
    boxShadow: '3px 3px 0 var(--site-highlight)',
    border: 'solid 1px token(colors.rule)',
    mb: '3',
  },
});

export function TranscriptStyler({ css: cssProp = {}, children }: TranscriptStylerProps) {
  const className = css(transcriptStylerCss, cssProp);
  return <div className={className}>{children}</div>;
}
