import type { HTMLAttributes } from 'react';
import { useRender } from '@base-ui/react/use-render';
import { mergeProps } from '@base-ui/react/merge-props';

type FilterItemProps = useRender.ComponentProps<'button'> & { pressed?: boolean };

function Item({ pressed = false, render, ...props }: FilterItemProps) {
  return useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps<'button'>({ type: 'button', className: 'filter-chip', 'aria-pressed': pressed }, props),
  });
}

function FilterListRoot({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div role="group" className={`filter-list ${className}`} {...props} />;
}

export const FilterList = Object.assign(FilterListRoot, { Item });
