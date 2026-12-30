// @vitest-environment node
import { describe, expect, it } from 'vitest';

import * as barrel from './index.ts';
import * as checkboxField from './checkbox-field.tsx';
import * as colorPickerField from './color-picker-field.tsx';
import * as coordinateFieldPair from './coordinate-field-pair.tsx';
import * as fieldGrid from './field-grid.tsx';
import * as fieldGroups from './field-groups.tsx';
import * as field from './field.tsx';
import * as numberField from './number-field.tsx';
import * as seedField from './seed-field.tsx';
import * as selectField from './select-field.tsx';
import * as textField from './text-field.tsx';
import * as textareaField from './textarea-field.tsx';

describe('form exports', () => {
  it('re-exports every runtime member of its modules', () => {
    const names = [
      ...Object.keys(checkboxField),
      ...Object.keys(colorPickerField),
      ...Object.keys(coordinateFieldPair),
      ...Object.keys(fieldGrid),
      ...Object.keys(fieldGroups),
      ...Object.keys(field),
      ...Object.keys(numberField),
      ...Object.keys(seedField),
      ...Object.keys(selectField),
      ...Object.keys(textField),
      ...Object.keys(textareaField),
    ];

    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(barrel).toHaveProperty(name);
    }
  });
});
