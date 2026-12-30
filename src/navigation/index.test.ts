// @vitest-environment node
import { describe, expect, it } from 'vitest';
import * as navigationExports from './index.ts';

describe('navigation barrel', () => {
  it('exports the pagination components', () => {
    expect(navigationExports.Pagination).toBeDefined();
    expect(navigationExports.PageSizeSelector).toBeDefined();
    expect(navigationExports.PaginationBar).toBeDefined();
  });

  it('exports the timeline scrubber', () => {
    expect(navigationExports.TimelineScrubber).toBeDefined();
  });

  it('exports the compass strip', () => {
    expect(navigationExports.CompassStrip).toBeDefined();
  });
});
