// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { joinClassNames } from './join-class-names.ts';

describe('joinClassNames', () => {
  it('joins truthy class names with spaces', () => {
    expect(joinClassNames('alpha', 'beta', 'gamma')).toBe('alpha beta gamma');
  });

  it('drops falsy values', () => {
    expect(joinClassNames('alpha', false, null, undefined, 'omega')).toBe(
      'alpha omega'
    );
  });
});
