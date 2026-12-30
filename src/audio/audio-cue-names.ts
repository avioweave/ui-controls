/**
 * Standard cue names emitted by lab-controls. Host applications switch on
 * these names to decide what sound to play. All cues default to the `ui`
 * channel unless noted otherwise.
 *
 * A cue for a value somebody else owns is published after the owner has
 * agreed to the change, not when the control asked for it - see
 * `useCommittedCue`. An owner that refuses by leaving its value alone leaves
 * the control silent, which is what a refused change sounds like.
 *
 * | Cue name              | Emitted by                                   |
 * |-----------------------|----------------------------------------------|
 * | `ui.press`            | ActionButton, IconButton (override with `cue`) |
 * | `ui.toggle-on`        | ToggleSwitch (on), CheckboxField (checked)    |
 * | `ui.toggle-off`       | ToggleSwitch (off), CheckboxField (unchecked) |
 * | `ui.slide`            | SliderField on value change                   |
 * | `ui.select`           | SelectField, LanguagePicker, NumberingSystemPicker accepted value change |
 * | `ui.expand`           | Accordion / CollapsibleSection open           |
 * | `ui.collapse`         | Accordion / CollapsibleSection close          |
 * | `ui.navigate`         | TabBar tab selection                          |
 * | `ui.open`             | ModalDialog on mount (once, not on unmount)   |
 * | `ui.close`            | ModalDialog Escape / backdrop / close button  |
 * | `ui.search`           | SearchField Enter search                         |
 * | `ui.clear`            | SearchField button / Escape clear                |
 * | `ui.file-select`      | File upload input selection                |
 * | `ui.file-drop`        | File upload drop acceptance                |
 * | `ui.file-remove`      | Multi-file upload item removal             |
 * | `ui.file-clear`       | File upload clear / clear-all              |
 * | `ui.blocked`          | Rejected or disabled file interaction      |
 */

export const CUE_PRESS = 'ui.press';
export const CUE_TOGGLE_ON = 'ui.toggle-on';
export const CUE_TOGGLE_OFF = 'ui.toggle-off';
export const CUE_SLIDE = 'ui.slide';
export const CUE_SELECT = 'ui.select';
export const CUE_EXPAND = 'ui.expand';
export const CUE_COLLAPSE = 'ui.collapse';
export const CUE_NAVIGATE = 'ui.navigate';
export const CUE_OPEN = 'ui.open';
export const CUE_CLOSE = 'ui.close';
export const CUE_SEARCH = 'ui.search';
export const CUE_CLEAR = 'ui.clear';
export const CUE_FILE_SELECT = 'ui.file-select';
export const CUE_FILE_DROP = 'ui.file-drop';
export const CUE_FILE_REMOVE = 'ui.file-remove';
export const CUE_FILE_CLEAR = 'ui.file-clear';
export const CUE_BLOCKED = 'ui.blocked';
