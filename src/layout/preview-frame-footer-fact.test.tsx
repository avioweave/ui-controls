import { describe, expect, it } from 'vitest';
import { createPreviewFrameFooterFact } from './preview-frame-footer-fact.tsx';

describe('createPreviewFrameFooterFact', () => {
  it('pairs a label with its value', () => {
    expect(createPreviewFrameFooterFact('Seed', '1337')).toEqual({
      label: 'Seed',
      value: '1337',
    });
  });
});
