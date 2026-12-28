import type { ComponentPropsWithoutRef } from 'react';
import './select.css';

type SelectProps = ComponentPropsWithoutRef<'select'> & {
  variant?: 'default' | 'inline';
};

export function Select({ variant = 'default', className, ...props }: SelectProps) {
  return (
    <span className={`site-select site-select--${variant}`}>
      <select className={className} {...props} />
    </span>
  );
}
