// @vitest-environment node
import { describe, expect, it } from 'vitest';

import * as barrel from './index.ts';
import * as localStorage from './local-storage.ts';
import * as useLocalStorage from './use-local-storage.ts';
import * as useNormalizedLocalStorageNumber from './use-normalized-local-storage-number.ts';
import * as useNormalizedLocalStorageVector3 from './use-normalized-local-storage-vector3.ts';
import * as useNormalizedLocalStorage from './use-normalized-local-storage.ts';
import * as useStoredOptionState from './use-stored-option-state.ts';
import * as useStoredTabState from './use-stored-tab-state.ts';

describe('storage exports', () => {
  it('re-exports every runtime member of its modules', () => {
    const names = [
      ...Object.keys(localStorage),
      ...Object.keys(useLocalStorage),
      ...Object.keys(useNormalizedLocalStorageNumber),
      ...Object.keys(useNormalizedLocalStorageVector3),
      ...Object.keys(useNormalizedLocalStorage),
      ...Object.keys(useStoredOptionState),
      ...Object.keys(useStoredTabState),
    ];

    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(barrel).toHaveProperty(name);
    }
  });
});
