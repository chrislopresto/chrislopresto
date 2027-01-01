import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import GoodThingsReview, { reviewInstructions, reviewPayload } from './good-things-review';
import { things } from '../good-things/good-things';
import { categoryLabel, categorySlugs } from '../good-things/categories';
import '../app.css';

const storageKey = 'good-things-review:v1';
const name = 'NOMOS Ahoi Neomatik Siren Blue';
const id = 'nomos-ahoi-neomatik-siren-blue';

beforeEach(() => localStorage.removeItem(storageKey));
afterEach(() => {
  cleanup();
  localStorage.removeItem(storageKey);
});

it('shows a compact table with canonical category filters and local horizontal scrolling', async () => {
  await page.viewport(390, 844);
  render(<GoodThingsReview />);
  const table = screen.getByRole('table');
  expect(within(table).getAllByRole('row')).toHaveLength(things.length + 1);
  expect(within(table).queryByRole('textbox')).toBeNull();
  for (const slug of categorySlugs) {
    const count = things.filter((thing) => thing.tags[0] === slug).length;
    await userEvent.click(screen.getByRole('button', { name: categoryLabel(slug) + ' ' + count }));
    expect(within(table).getAllByRole('row')).toHaveLength(count + 1);
  }
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(391);
  await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(391);
  await page.viewport(1280, 900);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(1281);
});

it('opens the published details dialog and edits only the selected row in view mode', async () => {
  render(<GoodThingsReview />);
  const row = screen.getByRole('row', { name });
  await userEvent.click(within(row).getByRole('button', { name: 'View — ' + name }));
  const dialog = await screen.findByRole('dialog', { name });
  expect(within(dialog).getByText('Blue moon watch.')).toBeTruthy();
  await userEvent.click(within(dialog).getByRole('button', { name: 'Close details' }));
  await expect.poll(() => screen.queryByRole('dialog')).toBeNull();

  await userEvent.click(within(row).getByRole('button', { name: 'Edit — ' + name }));
  const description = within(row).getByRole('textbox', { name: 'Description — ' + name });
  expect((description as HTMLTextAreaElement).value).toBe('Blue moon watch.');
  await userEvent.fill(description, 'Edited by reviewer');
  expect(screen.getAllByRole('textbox', { name: /^Description —/ })).toHaveLength(1);
  await userEvent.click(within(row).getByRole('button', { name: 'Done editing — ' + name }));
  expect(within(row).getByText('Edited by reviewer')).toBeTruthy();
});

it('coalesces edits from both modes, persists them, and omits reverted values', async () => {
  localStorage.setItem(storageKey, JSON.stringify({ [id]: { description: 'Prior draft', decision: 'keep' } }));
  const initial = render(<GoodThingsReview />);
  const row = screen.getByRole('row', { name });
  await screen.findByText('Prior draft');
  await userEvent.click(within(row).getByRole('button', { name: 'Edit — ' + name }));
  await userEvent.fill(within(row).getByRole('textbox', { name: 'Description — ' + name }), 'Changed inline');
  await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
  expect(screen.getAllByRole('textbox', { name: /^Description —/ })).toHaveLength(things.length);
  await userEvent.fill(within(row).getByRole('textbox', { name: 'Link — ' + name }), 'https://example.com/new');
  await userEvent.fill(within(row).getByRole('textbox', { name: 'Name — ' + name }), 'Temporary name');
  await userEvent.fill(within(row).getByRole('textbox', { name: 'Name — ' + name }), name);
  await expect
    .poll(() => JSON.parse(localStorage.getItem(storageKey) ?? '{}'))
    .toEqual({
      [id]: { description: 'Changed inline', decision: 'keep', link: 'https://example.com/new' },
    });
  initial.unmount();
  render(<GoodThingsReview />);
  await screen.findByText('Changed inline');
  await userEvent.click(screen.getByRole('button', { name: 'Show draft' }));
  const instructions = (screen.getByRole('textbox', { name: 'Copyable update instructions' }) as HTMLTextAreaElement)
    .value;
  expect(instructions).toContain(id);
  expect(instructions).toContain('Changed inline');
  expect(instructions).toContain('https://example.com/new');
  expect(things.find((thing) => thing.id === id)?.description).toBe('Blue moon watch.');

  const payload = JSON.parse(reviewPayload(JSON.parse(localStorage.getItem(storageKey) ?? '{}')));
  expect(payload.items).toEqual({
    [id]: {
      proposedCategory: 'Everyday',
      description: 'Changed inline',
      decision: 'keep',
      link: 'https://example.com/new',
    },
  });
  expect(reviewInstructions({ [id]: { name, description: 'Blue moon watch.' } })).not.toContain(id);
});

it.each(['{', 'null', '[]', '{"broken":null}'])('preserves unreadable stored drafts (%s)', async (saved) => {
  localStorage.setItem(storageKey, saved);
  render(<GoodThingsReview />);
  await screen.findByText(/Saved drafts could not be read and were left untouched/);
  const row = screen.getByRole('row', { name });
  await userEvent.click(within(row).getByRole('button', { name: 'Edit — ' + name }));
  await userEvent.fill(within(row).getByRole('textbox', { name: 'Description — ' + name }), 'New draft');
  await userEvent.click(screen.getByRole('button', { name: 'Show draft' }));
  const instructions = (screen.getByRole('textbox', { name: 'Copyable update instructions' }) as HTMLTextAreaElement)
    .value;
  expect(instructions).toContain('New draft');
  expect(localStorage.getItem(storageKey)).toBe(saved);
});
