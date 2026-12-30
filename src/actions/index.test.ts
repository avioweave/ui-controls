// @vitest-environment node
import { describe, expect, it } from 'vitest';

import * as barrel from './index.ts';
import * as actionButtonGroup from './action-button-group.tsx';
import * as actionButton from './action-button.tsx';
import * as actionLabel from './action-label.tsx';
import * as actionRow from './action-row.tsx';
import * as fileUploadField from './file-upload-field.tsx';
import * as holdProgress from './hold-progress.tsx';
import * as jsonSourceEditor from './json-source-editor.tsx';
import * as quickTimePrompt from './quick-time-prompt.tsx';

describe('actions exports', () => {
  it('re-exports every runtime member of its modules', () => {
    const names = [
      ...Object.keys(actionButtonGroup),
      ...Object.keys(actionButton),
      ...Object.keys(actionLabel),
      ...Object.keys(actionRow),
      ...Object.keys(fileUploadField),
      ...Object.keys(holdProgress),
      ...Object.keys(jsonSourceEditor),
      ...Object.keys(quickTimePrompt),
    ];

    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(barrel).toHaveProperty(name);
    }
  });
});
