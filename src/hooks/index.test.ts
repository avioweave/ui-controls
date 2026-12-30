import { describe, expect, it } from 'vitest';

import * as barrel from './index.ts';
import * as progressiveGenerator from './progressive-generator.ts';
import * as useDebouncedValue from './use-debounced-value.ts';
import * as useDelayedActivation from './use-delayed-activation.ts';
import * as useDidUpdateEffect from './use-did-update-effect.ts';
import * as useDocumentVisibility from './use-document-visibility.ts';
import * as useLatestRef from './use-latest-ref.ts';
import * as useMeasuredWidth from './use-measured-width.ts';
import * as usePauseWhenHidden from './use-pause-when-hidden.ts';
import * as useProgressiveGeneratorValue from './use-progressive-generator-value.ts';
import * as useResponsiveSurfaceState from './use-responsive-surface-state.ts';

describe('hooks exports', () => {
  it('re-exports every runtime member of its modules', () => {
    const names = [
      ...Object.keys(progressiveGenerator),
      ...Object.keys(useDebouncedValue),
      ...Object.keys(useDelayedActivation),
      ...Object.keys(useDidUpdateEffect),
      ...Object.keys(useDocumentVisibility),
      ...Object.keys(useLatestRef),
      ...Object.keys(useMeasuredWidth),
      ...Object.keys(usePauseWhenHidden),
      ...Object.keys(useProgressiveGeneratorValue),
      ...Object.keys(useResponsiveSurfaceState),
    ];

    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(barrel).toHaveProperty(name);
    }
  });
});
