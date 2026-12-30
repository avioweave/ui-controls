import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createElement, useState } from 'react';
import { describe, expect, it } from 'vitest';
import {
  keepNumberDraft,
  keepTextDraft,
  useOwnedDraft,
} from './use-owned-draft.ts';

describe('keepNumberDraft', () => {
  it('keeps an edit that is not a number yet', () => {
    expect(keepNumberDraft('', 5)).toBe(true);
    expect(keepNumberDraft('-', 5)).toBe(true);
    expect(keepNumberDraft('1e', 5)).toBe(true);
  });

  it('keeps a draft that already means the value', () => {
    expect(keepNumberDraft('1.50', 1.5)).toBe(true);
    expect(keepNumberDraft('05', 5)).toBe(true);
  });

  it('gives up a draft the owner does not hold', () => {
    expect(keepNumberDraft('59', 5)).toBe(false);
  });
});

describe('keepTextDraft', () => {
  it('keeps an empty box and the owner’s own text', () => {
    expect(keepTextDraft('', 'abc')).toBe(true);
    expect(keepTextDraft('abc', 'abc')).toBe(true);
  });

  it('gives up text the owner does not hold', () => {
    expect(keepTextDraft('abcd', 'abc')).toBe(false);
  });
});

function Field(props: { clamp: (n: number) => number; start: number }) {
  const [value, setValue] = useState(props.start);
  const [draft, setDraft] = useOwnedDraft(value, String, keepNumberDraft);

  return createElement('input', {
    'aria-label': 'n',
    value: draft,
    onChange: (event: { target: { value: string } }) => {
      setDraft(event.target.value);
      if (event.target.value !== '') {
        setValue(props.clamp(Number(event.target.value)));
      }
    },
  });
}

describe('useOwnedDraft', () => {
  it('takes the owner’s answer when the owner rejects the edit', async () => {
    const user = userEvent.setup();
    render(
      createElement(Field, { start: 5, clamp: (n: number) => Math.min(5, n) })
    );
    const input = screen.getByLabelText('n');

    await user.type(input, '9');

    expect(input).toHaveValue('5');
  });

  it('keeps a draft the owner agreed to', async () => {
    const user = userEvent.setup();
    render(createElement(Field, { start: 5, clamp: (n: number) => n }));
    const input = screen.getByLabelText('n');

    await user.type(input, '9');

    expect(input).toHaveValue('59');
  });

  it('leaves an emptied box empty, because that edit is not finished', async () => {
    const user = userEvent.setup();
    render(createElement(Field, { start: 5, clamp: (n: number) => n }));
    const input = screen.getByLabelText('n');

    await user.clear(input);

    expect(input).toHaveValue('');
  });

  it('starts from the owner’s value', () => {
    render(createElement(Field, { start: 7, clamp: (n: number) => n }));

    expect(screen.getByLabelText('n')).toHaveValue('7');
  });
});
