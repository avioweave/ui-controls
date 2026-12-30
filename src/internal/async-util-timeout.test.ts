import { describe, expect, it } from 'vitest';
import { getConfig } from '@testing-library/react';

import vitestConfig from '../../vitest.config.ts';

// `vitest.setup.ts` raises Testing Library's `asyncUtilTimeout` because the
// async utilities keep their own 1000ms default no matter what `testTimeout`
// says, and a `waitFor` that cannot reach the test's own cap reports "unable
// to find an element" rather than a timeout (#436).
//
// Nothing in the suite fails when that call is deleted: the assertions it
// protects are ~111ms of work, so they clear 1000ms on any resting box and
// only cross it under runner contention. That makes it a setting the suite
// depends on and does not hold, which is what these two assertions are for -
// one that the call ran in the instance the suite reads from, one that its
// value has not drifted from the cap it was derived from.
describe('Testing Library async utility timeout', () => {
  it('is configured below the suite test cap', () => {
    expect(getConfig().asyncUtilTimeout).toBeLessThan(
      vitestConfig.test!.testTimeout!
    );
  });

  it('is above the 1000ms library default', () => {
    expect(getConfig().asyncUtilTimeout).toBeGreaterThan(1000);
  });
});
