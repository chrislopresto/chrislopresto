import { css } from '../../../styled-system/css';
import type { SystemStyleObject } from '../../../styled-system/types';
import { useRender } from '@base-ui/react/use-render';
import { mergeProps } from '@base-ui/react/merge-props';

type LinkProps = useRender.ComponentProps<'a'> & {
  css?: SystemStyleObject;
};

export const activeCss = css.raw({
  textDecoration: 'underline',
  textDecorationColor: 'accent',
  textDecorationThickness: '2px',
  textUnderlineOffset: '0.2em',
});

export const linkCss = css.raw({
  '&.active': { fontWeight: 'semibold', ...activeCss },
  color: 'link',
  textUnderlineOffset: '0.2em',
  _hover: activeCss,
  _active: activeCss,
  _focusVisible: {
    outline: '2px solid token(colors.link)',
    outlineOffset: '3px',
  },
});

export function Link({ css: cssProp = {}, render, ...props }: LinkProps) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className: css(linkCss, cssProp),
      },
      props,
    ),
  });
}
