import { css } from '../../../styled-system/css';
import type { SystemStyleObject } from '../../../styled-system/types';
import { Wordmark } from '../wordmark/wordmark';

type NameLedeProps = {
  css?: SystemStyleObject;
};

export function NameLede({ css: cssProp = {} }: NameLedeProps) {
  return <Wordmark as="h1" className={css({ fontSize: { base: '2xl', md: '3xl' } }, cssProp)} />;
}
