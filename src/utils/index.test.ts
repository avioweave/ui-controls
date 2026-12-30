// @vitest-environment node
import { describe, expect, it } from 'vitest';

import * as barrel from './index.ts';
import * as analysisProgress from './analysis-progress.ts';
import * as analysisRunStatus from './analysis-run-status.ts';
import * as color from './color.ts';
import * as environment from './environment.ts';
import * as formatCoordinates from './format-coordinates.ts';
import * as formatDistance from './format-distance.ts';
import * as formatDuration from './format-duration.ts';
import * as formatNumber from './format-number.ts';
import * as number from './number.ts';
import * as options from './options.ts';

describe('utils exports', () => {
  it('re-exports every runtime member of its modules', () => {
    const names = [
      ...Object.keys(analysisProgress),
      ...Object.keys(analysisRunStatus),
      ...Object.keys(color),
      ...Object.keys(environment),
      ...Object.keys(formatCoordinates),
      ...Object.keys(formatDistance),
      ...Object.keys(formatDuration),
      ...Object.keys(formatNumber),
      ...Object.keys(number),
      ...Object.keys(options),
    ];

    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(barrel).toHaveProperty(name);
    }
  });
});
