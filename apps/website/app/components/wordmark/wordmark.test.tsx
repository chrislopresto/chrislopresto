import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Wordmark } from './wordmark';
import { primitiveColors } from '../../styles/palette';
import { wordmarkGeometry } from '../../../theme/wordmark';

afterEach(cleanup);

describe('Wordmark', () => {
  it('renders an accessible real heading and approved brand geometry', () => {
    render(<Wordmark as="h1" variant="name-registration" layout="stacked" />);
    const heading = screen.getByRole('heading', { name: 'Chris LoPresto', level: 1 });
    expect(heading.style.getPropertyValue('--brand-disc-scale')).toBe('0.8');
    expect(heading.style.getPropertyValue('--brand-left')).toBe('0.01');
    expect(heading.style.getPropertyValue('--brand-up')).toBe('-0.02');
    expect(heading.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });

  it('inherits the palette-specific disc and honors explicit color overrides', () => {
    const { rerender } = render(<Wordmark data-testid="wordmark" />);
    const mark = screen.getByTestId('wordmark');
    expect(mark.style.getPropertyValue('--brand-disc')).toBe(`var(--site-wordmark-disc, ${primitiveColors.orange})`);

    rerender(<Wordmark data-testid="wordmark" discColor="orange" />);
    expect(mark.style.getPropertyValue('--brand-disc')).toBe(primitiveColors.orange);

    rerender(<Wordmark data-testid="wordmark" discColor="ink" />);
    expect(mark.style.getPropertyValue('--brand-disc')).toBe('currentColor');
  });

  it('retains distinct approved positioning for flat and registered marks', () => {
    expect(wordmarkGeometry.flat).toEqual({ left: 0.005, right: 0.005, up: -0.02 });
    expect(wordmarkGeometry['o-registration']).toEqual(wordmarkGeometry['name-registration']);
  });
});
