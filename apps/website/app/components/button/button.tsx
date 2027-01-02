import { useRender } from '@base-ui/react/use-render';
import { mergeProps } from '@base-ui/react/merge-props';
import { cva } from '../../../styled-system/css';

const buttonCss = cva({
  base: {
    cursor: 'pointer',
    fontFamily: 'inherit',
    _focusVisible: { outline: '2px solid var(--site-link)', outlineOffset: '3px' },
    _disabled: { opacity: 0.5, cursor: 'not-allowed' },
  },
  variants: {
    variant: {
      primary: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'site.xs',
        minHeight: '44px',
        paddingBlock: 'site.xs',
        paddingInline: 'site.sm',
        color: 'var(--site-highlight-ink)',
        background: 'var(--site-highlight)',
        border: '1px solid var(--site-ink)',
        boxShadow: '2px 2px 0 var(--site-ink)',
        fontSize: 'site.small',
        fontWeight: 700,
        lineHeight: 1.3,
        _hover: { boxShadow: '3px 3px 0 var(--site-accent)' },
      },
      bare: { background: 'transparent', border: '0', padding: 0 },
    },
  },
  defaultVariants: { variant: 'primary' },
});

type ButtonProps = useRender.ComponentProps<'button'> & { variant?: 'primary' | 'bare' };

export function Button({ variant = 'primary', render, ...props }: ButtonProps) {
  return useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps<'button'>({ type: 'button', className: buttonCss({ variant }) }, props),
  });
}
