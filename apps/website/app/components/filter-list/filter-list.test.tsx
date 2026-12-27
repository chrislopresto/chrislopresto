import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FilterList } from './filter-list';

afterEach(cleanup);

describe('Filter List', () => {
  it('exposes pressed state and preserves event handlers', () => {
    const click = vi.fn();
    render(
      <FilterList aria-label="Filters">
        <FilterList.Item pressed onClick={click}>
          all
        </FilterList.Item>
      </FilterList>,
    );
    const button = screen.getByRole('button', { name: 'all', pressed: true });
    fireEvent.click(button);
    expect(click).toHaveBeenCalledOnce();
  });
});
