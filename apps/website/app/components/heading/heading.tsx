import type { ReactNode } from 'react';
import { css, cva, type RecipeVariantProps } from '../../../styled-system/css';
import type { SystemStyleObject } from '../../../styled-system/types';

type ComponentProps = {
  css?: SystemStyleObject;
  children?: ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
};
type HeadingVariants = RecipeVariantProps<typeof headingCss>;
type HeadingProps = ComponentProps & HeadingVariants & React.HTMLAttributes<HTMLHeadingElement>;

export const headingCss = cva({
  variants: {
    variant: {
      title: {
        textStyle: 'title',
        textShadow: '1px 1px 0 var(--site-color-turquoise), 2px 2px 0 var(--site-color-pink)',
      },
      subtitle: {
        textStyle: 'subtitle',
        textShadow: '1px 1px 0 var(--site-color-turquoise), 2px 2px 0 var(--site-color-pink)',
      },
      section: {
        textStyle: 'section',
      },
      heading: {
        textStyle: 'heading',
      },
      subheading: {
        textStyle: 'subheading',
      },
    },
  },
});

export function Heading({
  variant = 'title',
  css: cssProp = {},
  as: HeadingElement = 'h2',
  children,
  ...props
}: HeadingProps) {
  const className = css(headingCss.raw({ variant }), cssProp);
  return (
    <HeadingElement className={className} {...props}>
      {children}
    </HeadingElement>
  );
}
