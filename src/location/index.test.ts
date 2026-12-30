// @vitest-environment node
import { describe, expect, it } from 'vitest';

import * as barrel from './index.ts';
import * as useCurrentGeolocation from './use-current-geolocation.ts';

describe('location exports', () => {
  it('re-exports every runtime member of its modules', () => {
    const names = [...Object.keys(useCurrentGeolocation)];

    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(barrel).toHaveProperty(name);
    }
  });
});
