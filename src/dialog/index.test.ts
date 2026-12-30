// @vitest-environment node
import { describe, expect, it } from 'vitest';

import * as barrel from './index.ts';
import * as dialogState from './dialog-state.ts';
import * as dialog from './dialog.tsx';
import * as keyedModalDialog from './keyed-modal-dialog.tsx';
import * as staticDialogFactories from './static-dialog-factories.tsx';
import * as staticDialogHost from './static-dialog-host.tsx';
import * as staticDialogSpecs from './static-dialog-specs.tsx';
import * as staticKeyedModalDialog from './static-keyed-modal-dialog.tsx';

describe('dialog exports', () => {
  it('re-exports every runtime member of its modules', () => {
    const names = [
      ...Object.keys(dialogState),
      ...Object.keys(dialog),
      ...Object.keys(keyedModalDialog),
      ...Object.keys(staticDialogFactories),
      ...Object.keys(staticDialogHost),
      ...Object.keys(staticDialogSpecs),
      ...Object.keys(staticKeyedModalDialog),
    ];

    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(barrel).toHaveProperty(name);
    }
  });
});
