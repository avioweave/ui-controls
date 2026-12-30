import { describe, expect, it } from 'vitest';
import { createFactItem } from './fact-item.tsx';

describe('createFactItem', () => {
  it('pairs a label with its value', () => {
    expect(createFactItem('Seed', '1337')).toEqual({
      label: 'Seed',
      value: '1337',
    });
  });
});
