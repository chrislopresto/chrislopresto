import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import GoodThingsReview, { reviewPayload } from './good-things-review';
import { things } from '../good-things/good-things';
import '../app.css';

const storageKey = 'good-things-review:v1';

beforeEach(() => localStorage.removeItem(storageKey));
afterEach(() => {
  cleanup();
  localStorage.removeItem(storageKey);
});

it('presents every published item exactly once and seven editable proposed category groups', async () => {
  await page.viewport(390, 844);
  render(<GoodThingsReview />);
  expect(screen.getAllByRole('article')).toHaveLength(things.length);
  for (const [name, count] of [
    ['Music', 27],
    ['Books', 13],
    ['Entertainment', 7],
    ['Food & Drink', 5],
    ['Tech', 6],
    ['Everyday', 12],
    ['Places', 1],
  ] as const) {
    await userEvent.click(screen.getByRole('button', { name: `${name} ${count}` }));
    expect(screen.getAllByRole('article')).toHaveLength(count);
  }
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(391);
  await page.viewport(1280, 900);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(1281);
});

it('preserves edits and review decisions across mounts without rewriting source copy', async () => {
  const initial = render(<GoodThingsReview />);
  const name = 'NOMOS Ahoi Neomatik Siren Blue';
  const card = screen.getByRole('article', { name });
  const description = within(card).getByRole('textbox', { name: /Description/ }) as HTMLTextAreaElement;
  expect(description.value).toBe('Blue moon watch.');
  await userEvent.fill(description, 'Edited by reviewer');
  await userEvent.click(within(card).getByRole('button', { name: 'Keep & review' }));
  await expect
    .poll(() => JSON.parse(localStorage.getItem(storageKey) ?? '{}'))
    .toMatchObject({
      'nomos-ahoi-neomatik-siren-blue': { description: 'Edited by reviewer', decision: 'keep' },
    });
  initial.unmount();
  render(<GoodThingsReview />);
  const reloaded = await screen.findByRole('article', { name });
  await expect
    .poll(() => (within(reloaded).getByRole('textbox', { name: /Description/ }) as HTMLTextAreaElement).value)
    .toBe('Edited by reviewer');
  expect(within(reloaded).getByRole('button', { name: 'Undo review' })).toBeTruthy();
  expect(things.find((thing) => thing.id === 'nomos-ahoi-neomatik-siren-blue')?.description).toBe('Blue moon watch.');
  const payload = JSON.parse(reviewPayload(JSON.parse(localStorage.getItem(storageKey) ?? '{}')));
  expect(payload.items).toEqual({
    'nomos-ahoi-neomatik-siren-blue': {
      proposedCategory: 'Everyday',
      description: 'Edited by reviewer',
      decision: 'keep',
    },
  });
});
