import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AudioCueProvider } from './audio-cue-provider.tsx';
import type { AudioCueSettings } from './audio-cue.ts';

function noop() {
  // intentional no-op for test callbacks
}
import { ActionButton } from '../actions/action-button.tsx';
import { IconButton } from '../layout/icon-button.tsx';
import { ToggleSwitch } from '../form/toggle-switch.tsx';
import { CheckboxField } from '../form/checkbox-field.tsx';
import { SliderField } from '../form/slider-field.tsx';
import { SelectField } from '../form/select-field.tsx';
import { ColorPickerField } from '../form/color-picker-field.tsx';
import { Accordion, CollapsibleSection } from '../layout/accordion.tsx';
import { TabBar } from '../layout/tab-bar.tsx';
import { ModalDialog } from '../dialog/dialog.tsx';

function withCueCapture(ui: ReactNode, settings?: AudioCueSettings) {
  const onCue = vi.fn();
  const result = render(
    <AudioCueProvider
      onCue={onCue}
      {...(settings === undefined ? {} : { settings })}
    >
      {ui}
    </AudioCueProvider>
  );
  return { onCue, ...result };
}

describe('ActionButton audio cues', () => {
  it('emits ui.press on click', async () => {
    const { onCue } = withCueCapture(<ActionButton>Click me</ActionButton>);
    await userEvent.click(screen.getByText('Click me'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.press', channel: 'ui' })
    );
  });

  it('does not emit when disabled', async () => {
    const { onCue } = withCueCapture(
      <ActionButton disabled>Disabled</ActionButton>
    );
    await userEvent.click(screen.getByText('Disabled'));
    expect(onCue).not.toHaveBeenCalled();
  });
});

describe('IconButton audio cues', () => {
  it('emits ui.press on click', async () => {
    const { onCue } = withCueCapture(
      <IconButton ariaLabel="test" onClick={noop}>
        X
      </IconButton>
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.press', channel: 'ui' })
    );
  });

  it('does not emit when disabled', async () => {
    const { onCue } = withCueCapture(
      <IconButton ariaLabel="test" onClick={noop} disabled>
        X
      </IconButton>
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onCue).not.toHaveBeenCalled();
  });

  it('suppresses cue when cue={null}', async () => {
    const { onCue } = withCueCapture(
      <IconButton ariaLabel="test" onClick={noop} cue={null}>
        X
      </IconButton>
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onCue).not.toHaveBeenCalled();
  });

  it('emits custom cue name', async () => {
    const { onCue } = withCueCapture(
      <IconButton ariaLabel="test" onClick={noop} cue="ui.close">
        X
      </IconButton>
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.close', channel: 'ui' })
    );
  });
});

describe('ToggleSwitch audio cues', () => {
  function ToggleWrapper() {
    const [checked, setChecked] = useState(false);
    return (
      <ToggleSwitch label="Toggle" checked={checked} setChecked={setChecked} />
    );
  }

  it('emits ui.toggle-on when switching on', async () => {
    const { onCue } = withCueCapture(<ToggleWrapper />);
    await userEvent.click(screen.getByRole('switch'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.toggle-on', channel: 'ui' })
    );
  });

  it('emits ui.toggle-off when switching off', async () => {
    const { onCue } = withCueCapture(<ToggleWrapper />);
    await userEvent.click(screen.getByRole('switch'));
    onCue.mockClear();
    await userEvent.click(screen.getByRole('switch'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.toggle-off', channel: 'ui' })
    );
  });

  it('does not emit when disabled', async () => {
    const { onCue } = withCueCapture(
      <ToggleSwitch label="Toggle" checked={false} setChecked={noop} disabled />
    );
    await userEvent.click(screen.getByRole('switch'));
    expect(onCue).not.toHaveBeenCalled();
  });
});

describe('CheckboxField audio cues', () => {
  function CheckboxWrapper() {
    const [checked, setChecked] = useState(false);
    return (
      <CheckboxField label="Check" checked={checked} setChecked={setChecked} />
    );
  }

  it('emits ui.toggle-on when checking', async () => {
    const { onCue } = withCueCapture(<CheckboxWrapper />);
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.toggle-on', channel: 'ui' })
    );
  });

  it('emits ui.toggle-off when unchecking', async () => {
    const { onCue } = withCueCapture(<CheckboxWrapper />);
    await userEvent.click(screen.getByRole('checkbox'));
    onCue.mockClear();
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.toggle-off', channel: 'ui' })
    );
  });

  it('does not emit when disabled', async () => {
    const { onCue } = withCueCapture(
      <CheckboxField label="Check" checked={false} setChecked={noop} disabled />
    );
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onCue).not.toHaveBeenCalled();
  });
});

describe('SliderField audio cues', () => {
  function SliderWrapper() {
    const [value, setValue] = useState(50);
    return (
      <SliderField
        label="Volume"
        value={value}
        setValue={setValue}
        min={0}
        max={100}
      />
    );
  }

  it('emits ui.slide on pointer interaction', () => {
    const { onCue } = withCueCapture(<SliderWrapper />);
    const slider = screen.getByRole('slider');
    fireEvent.pointerDown(slider);
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.slide', channel: 'ui' })
    );
  });

  it('emits ui.slide on value change via keyboard', () => {
    const { onCue } = withCueCapture(<SliderWrapper />);
    const slider = screen.getByRole('slider');
    fireEvent.change(slider, { target: { value: '51' } });
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.slide', channel: 'ui' })
    );
  });

  it('does not emit when value does not change', () => {
    const { onCue } = withCueCapture(<SliderWrapper />);
    const slider = screen.getByRole('slider');
    fireEvent.change(slider, { target: { value: '50' } });
    expect(onCue).not.toHaveBeenCalled();
  });

  it('recovers from pointercancel', () => {
    const { onCue } = withCueCapture(<SliderWrapper />);
    const slider = screen.getByRole('slider');
    fireEvent.pointerDown(slider);
    onCue.mockClear();
    fireEvent.pointerCancel(slider);
    fireEvent.pointerDown(slider);
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.slide', channel: 'ui' })
    );
  });

  it('does not emit when disabled', () => {
    const { onCue } = withCueCapture(
      <SliderField label="Vol" value={50} setValue={noop} disabled />
    );
    const slider = screen.getByRole('slider');
    fireEvent.pointerDown(slider);
    expect(onCue).not.toHaveBeenCalled();
  });
});

describe('SelectField audio cues', () => {
  function SelectWrapper() {
    const [value, setValue] = useState('day');
    return (
      <SelectField
        label="Theme"
        value={value}
        setValue={setValue}
        options={[
          { value: 'day', label: 'Day' },
          { value: 'night', label: 'Night' },
        ]}
      />
    );
  }

  it('emits ui.select after the owner accepts a new value', async () => {
    const { onCue } = withCueCapture(<SelectWrapper />);
    await userEvent.selectOptions(screen.getByRole('combobox'), 'night');
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.select', channel: 'ui' })
    );
  });

  it('stays silent when the owner refuses the new value', async () => {
    const { onCue } = withCueCapture(
      <SelectField
        label="Theme"
        value="day"
        setValue={noop}
        options={[
          { value: 'day', label: 'Day' },
          { value: 'night', label: 'Night' },
        ]}
      />
    );
    await userEvent.selectOptions(screen.getByRole('combobox'), 'night');
    expect(onCue).not.toHaveBeenCalled();
  });

  it('does not emit when disabled', async () => {
    const { onCue } = withCueCapture(
      <SelectField
        label="Theme"
        value="day"
        setValue={noop}
        disabled
        options={[
          { value: 'day', label: 'Day' },
          { value: 'night', label: 'Night' },
        ]}
      />
    );
    await userEvent.selectOptions(screen.getByRole('combobox'), 'night');
    expect(onCue).not.toHaveBeenCalled();
  });
});

/*
 * The three surfaces answer to different owners. A slider and a swatch move
 * the caller's colour and wait for it; the harmony select moves state the
 * control owns outright, so it sounds on the spot and has no refusal to hold.
 */
describe('ColorPickerField audio cues', () => {
  function ColorWrapper(props: { disabled?: boolean }) {
    const [value, setValue] = useState('#ff0000');
    return (
      <ColorPickerField
        label="Color"
        value={value}
        setValue={setValue}
        {...(props.disabled === true ? { disabled: true } : {})}
      />
    );
  }

  function swatches() {
    return screen.getAllByRole('button', { name: /^Use / });
  }

  it('emits ui.slide on an accepted slider change', () => {
    const { onCue } = withCueCapture(<ColorWrapper />);
    fireEvent.change(screen.getByLabelText('Hue'), {
      target: { value: '120' },
    });
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.slide', channel: 'ui' })
    );
  });

  it('emits one cue per accepted slider change, not two', () => {
    const { onCue } = withCueCapture(<ColorWrapper />);
    fireEvent.change(screen.getByLabelText('Hue'), {
      target: { value: '120' },
    });
    expect(onCue).toHaveBeenCalledTimes(1);
  });

  it('emits ui.navigate on a harmony change', () => {
    const { onCue } = withCueCapture(<ColorWrapper />);
    fireEvent.change(screen.getByLabelText('Harmony'), {
      target: { value: 'analogous' },
    });
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.navigate', channel: 'ui' })
    );
  });

  it('emits ui.press on an accepted swatch press', async () => {
    const { onCue } = withCueCapture(<ColorWrapper />);
    await userEvent.click(swatches()[1]!);
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.press', channel: 'ui' })
    );
  });

  it('does not emit when disabled', () => {
    const { onCue } = withCueCapture(<ColorWrapper disabled />);
    fireEvent.change(screen.getByLabelText('Hue'), {
      target: { value: '120' },
    });
    fireEvent.change(screen.getByLabelText('Harmony'), {
      target: { value: 'analogous' },
    });
    fireEvent.click(swatches()[0]!);
    expect(onCue).not.toHaveBeenCalled();
  });
});

describe('Accordion audio cues', () => {
  const items = [
    { id: 'a', title: 'Section A', content: 'Content A' },
    { id: 'b', title: 'Section B', content: 'Content B' },
  ];

  it('emits ui.expand when opening a section', async () => {
    const { onCue } = withCueCapture(<Accordion items={items} />);
    await userEvent.click(screen.getByText('Section A'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.expand', channel: 'ui' })
    );
  });

  it('emits ui.collapse when closing a section', async () => {
    const { onCue } = withCueCapture(
      <Accordion items={items} defaultOpen={['a']} />
    );
    await userEvent.click(screen.getByText('Section A'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.collapse', channel: 'ui' })
    );
  });
});

describe('CollapsibleSection audio cues', () => {
  it('emits ui.expand when opening', async () => {
    const { onCue } = withCueCapture(
      <CollapsibleSection title="Section">Content</CollapsibleSection>
    );
    await userEvent.click(screen.getByText('Section'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.expand', channel: 'ui' })
    );
  });

  it('emits ui.collapse when closing', async () => {
    const { onCue } = withCueCapture(
      <CollapsibleSection title="Section" defaultOpen>
        Content
      </CollapsibleSection>
    );
    await userEvent.click(screen.getByText('Section'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.collapse', channel: 'ui' })
    );
  });
});

describe('TabBar audio cues', () => {
  const tabs = [
    { id: '1', label: 'Tab 1' },
    { id: '2', label: 'Tab 2' },
  ];

  function TabWrapper() {
    const [activeId, setActiveId] = useState('1');
    return <TabBar items={tabs} activeId={activeId} onSelect={setActiveId} />;
  }

  it('emits ui.navigate on tab selection', async () => {
    const { onCue } = withCueCapture(<TabWrapper />);
    await userEvent.click(screen.getByText('Tab 2'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.navigate', channel: 'ui' })
    );
  });

  it('does not emit for disabled tabs', async () => {
    const disabledTabs = [
      { id: '1', label: 'Tab 1' },
      { id: '2', label: 'Tab 2', disabled: true },
    ];
    const { onCue } = withCueCapture(
      <TabBar items={disabledTabs} activeId="1" onSelect={noop} />
    );
    await userEvent.click(screen.getByText('Tab 2'));
    expect(onCue).not.toHaveBeenCalled();
  });
});

describe('ModalDialog audio cues', () => {
  it('emits ui.open exactly once on mount', () => {
    const onCue = vi.fn();
    render(
      <AudioCueProvider onCue={onCue}>
        <ModalDialog onClose={noop} title="Test" titleId="test-title">
          Body
        </ModalDialog>
      </AudioCueProvider>
    );
    const openCues = onCue.mock.calls.filter(
      (args: unknown[]) => (args[0] as { name: string }).name === 'ui.open'
    );
    expect(openCues).toHaveLength(1);
  });

  it('emits ui.close on backdrop click', async () => {
    const onCue = vi.fn();
    render(
      <AudioCueProvider onCue={onCue}>
        <ModalDialog onClose={noop} title="Test" titleId="test-title">
          Body
        </ModalDialog>
      </AudioCueProvider>
    );
    onCue.mockClear();
    await userEvent.click(screen.getByRole('presentation'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.close', channel: 'ui' })
    );
  });

  it('emits ui.close on Escape key', async () => {
    const onCue = vi.fn();
    render(
      <AudioCueProvider onCue={onCue}>
        <ModalDialog onClose={noop} title="Test" titleId="test-title">
          Body
        </ModalDialog>
      </AudioCueProvider>
    );
    onCue.mockClear();
    await userEvent.keyboard('{Escape}');
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.close', channel: 'ui' })
    );
  });

  it('close button emits only ui.close, not ui.press', async () => {
    const onCue = vi.fn();
    render(
      <AudioCueProvider onCue={onCue}>
        <ModalDialog onClose={noop} title="Test" titleId="test-title">
          Body
        </ModalDialog>
      </AudioCueProvider>
    );
    onCue.mockClear();
    await userEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
    const names = onCue.mock.calls.map(
      (args: unknown[]) => (args[0] as { name: string }).name
    );
    expect(names).toContain('ui.close');
    expect(names).not.toContain('ui.press');
  });
});

/**
 * The owner's answer, including the answer "no". A refusal looks like the
 * owner leaving its value alone, so these render an owner that never moves
 * and assert silence rather than a sound.
 */
describe('a cue for a change the owner refuses', () => {
  it('stays silent when ToggleSwitch is not allowed to switch', async () => {
    const setChecked = vi.fn();
    const { onCue } = withCueCapture(
      <ToggleSwitch label="Toggle" checked={false} setChecked={setChecked} />
    );

    await userEvent.click(screen.getByRole('switch'));

    expect(setChecked).toHaveBeenCalledWith(true);
    expect(onCue).not.toHaveBeenCalled();
  });

  it('stays silent when CheckboxField is not allowed to check', async () => {
    const setChecked = vi.fn();
    const { onCue } = withCueCapture(
      <CheckboxField label="Check" checked={false} setChecked={setChecked} />
    );

    await userEvent.click(screen.getByRole('checkbox'));

    expect(setChecked).toHaveBeenCalledWith(true);
    expect(onCue).not.toHaveBeenCalled();
  });

  it('stays silent when TabBar is not allowed to move', async () => {
    const onSelect = vi.fn();
    const { onCue } = withCueCapture(
      <TabBar
        items={[
          { id: '1', label: 'Tab 1' },
          { id: '2', label: 'Tab 2' },
        ]}
        activeId="1"
        onSelect={onSelect}
      />
    );

    await userEvent.click(screen.getByText('Tab 2'));

    expect(onSelect).toHaveBeenCalledWith('2');
    expect(onCue).not.toHaveBeenCalled();
  });

  it('stays silent when ColorPickerField is not allowed to slide', () => {
    const setValue = vi.fn();
    const { onCue } = withCueCapture(
      <ColorPickerField label="Color" value="#ff0000" setValue={setValue} />
    );

    fireEvent.change(screen.getByLabelText('Hue'), {
      target: { value: '120' },
    });

    expect(setValue).toHaveBeenCalledWith('#00ff00');
    expect(onCue).not.toHaveBeenCalled();
  });

  it('stays silent when ColorPickerField is not allowed to take a swatch', async () => {
    const setValue = vi.fn();
    const { onCue } = withCueCapture(
      <ColorPickerField label="Color" value="#ff0000" setValue={setValue} />
    );

    await userEvent.click(screen.getAllByRole('button', { name: /^Use / })[1]!);

    expect(setValue).toHaveBeenCalled();
    expect(onCue).not.toHaveBeenCalled();
  });

  it('publishes once, not twice, when the owner agrees', async () => {
    function Wrapper() {
      const [checked, setChecked] = useState(false);
      return (
        <ToggleSwitch
          label="Toggle"
          checked={checked}
          setChecked={setChecked}
        />
      );
    }
    const { onCue } = withCueCapture(<Wrapper />);

    await userEvent.click(screen.getByRole('switch'));

    expect(onCue).toHaveBeenCalledTimes(1);
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.toggle-on' })
    );
  });

  it('stays silent when the value moves with nobody touching it', () => {
    const { onCue, rerender } = withCueCapture(
      <ToggleSwitch label="Toggle" checked={false} setChecked={noop} />
    );

    rerender(
      <AudioCueProvider onCue={onCue}>
        <ToggleSwitch label="Toggle" checked setChecked={noop} />
      </AudioCueProvider>
    );

    expect(onCue).not.toHaveBeenCalled();
  });
});

/**
 * The pointer half of every cue above is held; the keyboard half was not.
 * These controls activate through a native `<button>`, so Enter and Space
 * reach the same `onClick` a pointer does - but through different event
 * sequences, and `useCommittedCue` expires an unpublished intent on a task
 * tick. Space commits on `keyup`, one tick after the `keydown` that started
 * it, which is exactly the boundary that timer is measured against.
 */
describe('keyboard activation emits the cue a pointer does', () => {
  function ToggleWrapper() {
    const [checked, setChecked] = useState(false);
    return (
      <ToggleSwitch label="Toggle" checked={checked} setChecked={setChecked} />
    );
  }

  const TABS = [
    { id: '1', label: 'Tab 1' },
    { id: '2', label: 'Tab 2' },
  ];

  function TabWrapper() {
    const [activeId, setActiveId] = useState('1');
    return <TabBar items={TABS} activeId={activeId} onSelect={setActiveId} />;
  }

  it('ToggleSwitch emits ui.toggle-on on Enter', async () => {
    const user = userEvent.setup();
    const { onCue } = withCueCapture(<ToggleWrapper />);

    screen.getByRole('switch').focus();
    await user.keyboard('{Enter}');

    expect(onCue).toHaveBeenCalledTimes(1);
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.toggle-on', channel: 'ui' })
    );
  });

  it('ToggleSwitch emits ui.toggle-on on Space', async () => {
    const user = userEvent.setup();
    const { onCue } = withCueCapture(<ToggleWrapper />);

    screen.getByRole('switch').focus();
    await user.keyboard(' ');

    expect(onCue).toHaveBeenCalledTimes(1);
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.toggle-on', channel: 'ui' })
    );
  });

  it('ToggleSwitch stays silent on Space when the owner refuses', async () => {
    const user = userEvent.setup();
    const setChecked = vi.fn();
    const { onCue } = withCueCapture(
      <ToggleSwitch label="Toggle" checked={false} setChecked={setChecked} />
    );

    screen.getByRole('switch').focus();
    await user.keyboard(' ');

    expect(setChecked).toHaveBeenCalledWith(true);
    expect(onCue).not.toHaveBeenCalled();
  });

  it('TabBar emits ui.navigate once for arrow-then-Enter', async () => {
    const user = userEvent.setup();
    const { onCue } = withCueCapture(<TabWrapper />);

    screen.getByRole('tab', { name: 'Tab 1' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(onCue).not.toHaveBeenCalled();

    await user.keyboard('{Enter}');

    expect(onCue).toHaveBeenCalledTimes(1);
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.navigate', channel: 'ui' })
    );
  });

  it('TabBar stays silent on Enter when the owner refuses', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { onCue } = withCueCapture(
      <TabBar items={TABS} activeId="1" onSelect={onSelect} />
    );

    screen.getByRole('tab', { name: 'Tab 1' }).focus();
    await user.keyboard('{ArrowRight}{Enter}');

    expect(onSelect).toHaveBeenCalledWith('2');
    expect(onCue).not.toHaveBeenCalled();
  });

  it('Accordion emits ui.expand on Enter and ui.collapse on Space', async () => {
    const user = userEvent.setup();
    const { onCue } = withCueCapture(
      <Accordion items={[{ id: 'a', title: 'Section A', content: 'A' }]} />
    );

    screen.getByRole('button', { name: 'Section A' }).focus();
    await user.keyboard('{Enter}');
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.expand' })
    );

    onCue.mockClear();
    await user.keyboard(' ');
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.collapse' })
    );
  });

  it('CollapsibleSection emits ui.expand on Space', async () => {
    const user = userEvent.setup();
    const { onCue } = withCueCapture(
      <CollapsibleSection title="Section">Content</CollapsibleSection>
    );

    screen.getByRole('button', { name: 'Section' }).focus();
    await user.keyboard(' ');

    expect(onCue).toHaveBeenCalledTimes(1);
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.expand' })
    );
  });
});

/**
 * Volume and muting belong to the host, not to the control: a control emits
 * unconditionally and the provider decides. Gating is unit-tested on the
 * provider; these assert it through a mounted control, so a control that
 * reached past the provider to a sound of its own would fail here.
 */
describe('host audio settings decide what a control is heard as', () => {
  function ToggleWrapper() {
    const [checked, setChecked] = useState(false);
    return (
      <ToggleSwitch label="Toggle" checked={checked} setChecked={setChecked} />
    );
  }

  it('a disabled ui channel suppresses a ToggleSwitch cue', async () => {
    const { onCue } = withCueCapture(<ToggleWrapper />, {
      ui: { enabled: false },
    });

    await userEvent.click(screen.getByRole('switch'));

    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
    expect(onCue).not.toHaveBeenCalled();
  });

  it('a disabled master suppresses an Accordion cue', async () => {
    const { onCue } = withCueCapture(
      <Accordion items={[{ id: 'a', title: 'Section A', content: 'A' }]} />,
      { master: { enabled: false } }
    );

    await userEvent.click(screen.getByRole('button', { name: 'Section A' }));

    expect(onCue).not.toHaveBeenCalled();
  });

  it('the host volume scales the gain a TabBar cue arrives with', async () => {
    function TabWrapper() {
      const [activeId, setActiveId] = useState('1');
      return (
        <TabBar
          items={[
            { id: '1', label: 'Tab 1' },
            { id: '2', label: 'Tab 2' },
          ]}
          activeId={activeId}
          onSelect={setActiveId}
        />
      );
    }
    const { onCue } = withCueCapture(<TabWrapper />, {
      master: { volume: 50 },
      ui: { volume: 50 },
    });

    await userEvent.click(screen.getByText('Tab 2'));

    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.navigate', gain: 0.25 })
    );
  });
});
