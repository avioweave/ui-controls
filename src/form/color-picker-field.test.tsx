import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AudioCueProvider } from '../audio/audio-cue-provider.tsx';
import {
  CUE_NAVIGATE,
  CUE_PRESS,
  CUE_SLIDE,
} from '../audio/audio-cue-names.ts';
import { ColorPickerField } from './color-picker-field.tsx';

function Harness(props: {
  initial?: string;
  onChange?: (hex: string) => void;
  hideHarmony?: boolean;
  hideContrast?: boolean;
  disabled?: boolean;
}) {
  const [value, setValue] = useState(props.initial ?? '#3366ff');
  return (
    <ColorPickerField
      label="Brand color"
      value={value}
      setValue={(hex) => {
        setValue(hex);
        props.onChange?.(hex);
      }}
      {...(props.hideHarmony === true ? { hideHarmony: true } : {})}
      {...(props.hideContrast === true ? { hideContrast: true } : {})}
      {...(props.disabled === true ? { disabled: true } : {})}
    />
  );
}

const hexInput = () => screen.getByLabelText('Hex color');
const slider = (name: string) => screen.getByLabelText(name);
const swatches = () =>
  within(screen.getByTestId('kglab-color-picker-swatches')).getAllByRole(
    'button'
  );

describe('ColorPickerField', () => {
  it('renders its label', () => {
    render(<Harness />);
    expect(screen.getByText('Brand color')).toBeInTheDocument();
  });

  it('shows the current hex in the preview', () => {
    render(<Harness />);
    expect(screen.getByTestId('kglab-color-picker-preview')).toHaveTextContent(
      '#3366ff'
    );
  });

  it('shows the current hex in the text input', () => {
    render(<Harness />);
    expect(hexInput()).toHaveValue('#3366ff');
  });

  it('falls back to black for an unparseable value', () => {
    render(
      <ColorPickerField label="C" value="not-a-color" setValue={vi.fn()} />
    );
    expect(hexInput()).toHaveValue('#000000');
  });

  it('derives the slider positions from the value', () => {
    render(<Harness initial="#ff0000" />);
    expect(slider('Hue')).toHaveValue('0');
    expect(slider('Saturation')).toHaveValue('100');
    expect(slider('Lightness')).toHaveValue('50');
  });

  it('emits a new hex when the hue slider moves', () => {
    const onChange = vi.fn();
    render(<Harness initial="#ff0000" onChange={onChange} />);
    fireEvent.change(slider('Hue'), { target: { value: '120' } });
    expect(onChange).toHaveBeenCalledWith('#00ff00');
  });

  it('emits a new hex when the saturation slider moves', () => {
    const onChange = vi.fn();
    render(<Harness initial="#ff0000" onChange={onChange} />);
    fireEvent.change(slider('Saturation'), { target: { value: '0' } });
    expect(onChange).toHaveBeenCalledWith('#808080');
  });

  it('emits a new hex when the lightness slider moves', () => {
    const onChange = vi.fn();
    render(<Harness initial="#ff0000" onChange={onChange} />);
    fireEvent.change(slider('Lightness'), { target: { value: '100' } });
    expect(onChange).toHaveBeenCalledWith('#ffffff');
  });

  it('labels each slider value with its unit', () => {
    render(<Harness initial="#ff0000" />);
    expect(slider('Hue')).toHaveAttribute('aria-valuetext', '0°');
    expect(slider('Saturation')).toHaveAttribute('aria-valuetext', '100%');
  });

  it('remembers the hue after lightness drops to black', () => {
    render(<Harness initial="#00ff00" />);
    fireEvent.change(slider('Lightness'), { target: { value: '0' } });
    expect(hexInput()).toHaveValue('#000000');
    expect(slider('Hue')).toHaveValue('120');
  });

  it('restores the remembered hue when lightness comes back up', () => {
    render(<Harness initial="#00ff00" />);
    fireEvent.change(slider('Lightness'), { target: { value: '0' } });
    fireEvent.change(slider('Lightness'), { target: { value: '50' } });
    expect(hexInput()).toHaveValue('#00ff00');
  });

  it('remembers the saturation after lightness reaches white', () => {
    render(<Harness initial="#00ff00" />);
    fireEvent.change(slider('Lightness'), { target: { value: '100' } });
    expect(slider('Saturation')).toHaveValue('100');
  });

  it('remembers the hue after saturation drops to gray', () => {
    render(<Harness initial="#00ff00" />);
    fireEvent.change(slider('Saturation'), { target: { value: '0' } });
    expect(slider('Hue')).toHaveValue('120');
  });

  it('re-reads hue from a value the caller changes externally', () => {
    function External() {
      const [value, setValue] = useState('#ff0000');
      return (
        <>
          <button type="button" onClick={() => setValue('#0000ff')}>
            Set blue
          </button>
          <ColorPickerField label="C" value={value} setValue={setValue} />
        </>
      );
    }
    render(<External />);
    fireEvent.click(screen.getByRole('button', { name: 'Set blue' }));
    expect(slider('Hue')).toHaveValue('240');
  });

  it('accepts a typed full hex', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.clear(hexInput());
    await user.type(hexInput(), '#00ff00');
    expect(onChange).toHaveBeenLastCalledWith('#00ff00');
  });

  it('normalizes typed shorthand to a full hex', () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.change(hexInput(), { target: { value: '#0f0' } });
    expect(onChange).toHaveBeenCalledWith('#00ff00');
  });

  it('normalizes typed uppercase hex', () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.change(hexInput(), { target: { value: '#00FF00' } });
    expect(onChange).toHaveBeenCalledWith('#00ff00');
  });

  it('keeps an in-progress draft visible without emitting', () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.change(hexInput(), { target: { value: '#00f' + 'f' } });
    onChange.mockClear();
    fireEvent.change(hexInput(), { target: { value: '#00ffg' } });
    expect(hexInput()).toHaveValue('#00ffg');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('marks an invalid draft with aria-invalid', () => {
    render(<Harness />);
    fireEvent.change(hexInput(), { target: { value: 'zzz' } });
    expect(hexInput()).toHaveAttribute('aria-invalid', 'true');
  });

  it('does not mark a valid draft invalid', () => {
    render(<Harness />);
    fireEvent.change(hexInput(), { target: { value: '#0f0' } });
    expect(hexInput()).not.toHaveAttribute('aria-invalid');
  });

  it('discards an invalid draft on blur', () => {
    render(<Harness />);
    fireEvent.change(hexInput(), { target: { value: 'zzz' } });
    fireEvent.blur(hexInput());
    expect(hexInput()).toHaveValue('#3366ff');
  });

  it('discards the draft when a slider moves', () => {
    render(<Harness initial="#ff0000" />);
    fireEvent.change(hexInput(), { target: { value: 'zzz' } });
    fireEvent.change(slider('Hue'), { target: { value: '120' } });
    expect(hexInput()).toHaveValue('#00ff00');
  });

  it('offers a complementary pair by default', () => {
    render(<Harness initial="#ff0000" />);
    expect(swatches()).toHaveLength(2);
    expect(swatches()[1]).toHaveAccessibleName(
      'Use complementary color #00ffff'
    );
  });

  it('marks the swatch matching the current color as pressed', () => {
    render(<Harness initial="#ff0000" />);
    expect(swatches()[0]).toHaveAttribute('aria-pressed', 'true');
    expect(swatches()[1]).toHaveAttribute('aria-pressed', 'false');
  });

  it('applies a harmony swatch when clicked', () => {
    const onChange = vi.fn();
    render(<Harness initial="#ff0000" onChange={onChange} />);
    fireEvent.click(swatches()[1]!);
    expect(onChange).toHaveBeenCalledWith('#00ffff');
  });

  it('switches harmony from the select', () => {
    render(<Harness initial="#ff0000" />);
    fireEvent.change(screen.getByLabelText('Harmony'), {
      target: { value: 'triadic' },
    });
    expect(swatches()).toHaveLength(3);
    expect(swatches()[1]).toHaveAccessibleName('Use triadic color #00ff00');
  });

  it('offers four monochromatic shades of one hue', () => {
    render(<Harness initial="#ff0000" />);
    fireEvent.change(screen.getByLabelText('Harmony'), {
      target: { value: 'monochromatic' },
    });
    expect(swatches()).toHaveLength(4);
    expect(swatches()[1]).toHaveAccessibleName(
      'Use monochromatic color #990000'
    );
  });

  it('honours defaultHarmony', () => {
    render(
      <ColorPickerField
        label="C"
        value="#ff0000"
        setValue={vi.fn()}
        defaultHarmony="tetradic"
      />
    );
    expect(swatches()).toHaveLength(4);
  });

  it('hides the harmony section when asked', () => {
    render(<Harness hideHarmony />);
    expect(
      screen.queryByTestId('kglab-color-picker-swatches')
    ).not.toBeInTheDocument();
  });

  it('reports contrast against black and white', () => {
    render(<Harness initial="#ffffff" />);
    expect(screen.getByTestId('kglab-color-picker-contrast')).toHaveTextContent(
      'Contrast 21.00:1 on black, 1.00:1 on white'
    );
  });

  it('hides the contrast readout when asked', () => {
    render(<Harness hideContrast />);
    expect(
      screen.queryByTestId('kglab-color-picker-contrast')
    ).not.toBeInTheDocument();
  });

  it('emits the matching cues for sliders, harmony and swatches', () => {
    const onCue = vi.fn();
    render(
      <AudioCueProvider onCue={onCue}>
        <Harness initial="#ff0000" />
      </AudioCueProvider>
    );

    fireEvent.change(slider('Hue'), { target: { value: '120' } });
    fireEvent.change(screen.getByLabelText('Harmony'), {
      target: { value: 'analogous' },
    });
    fireEvent.click(swatches()[1]!);

    expect(onCue).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ name: CUE_SLIDE })
    );
    expect(onCue).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ name: CUE_NAVIGATE })
    );
    expect(onCue).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({ name: CUE_PRESS })
    );
  });

  it('does not emit a cue from disabled controls', () => {
    const onCue = vi.fn();
    render(
      <AudioCueProvider onCue={onCue}>
        <Harness disabled />
      </AudioCueProvider>
    );

    fireEvent.change(slider('Hue'), { target: { value: '120' } });
    fireEvent.change(screen.getByLabelText('Harmony'), {
      target: { value: 'analogous' },
    });
    fireEvent.click(swatches()[0]!);

    expect(onCue).not.toHaveBeenCalled();
  });

  it('disables every input when disabled', () => {
    render(<Harness disabled />);
    expect(hexInput()).toBeDisabled();
    expect(slider('Hue')).toBeDisabled();
    expect(screen.getByLabelText('Harmony')).toBeDisabled();
    for (const swatch of swatches()) expect(swatch).toBeDisabled();
  });

  it('renders a hint', () => {
    render(
      <ColorPickerField
        label="C"
        value="#000000"
        setValue={vi.fn()}
        hint="Pick something"
      />
    );
    expect(screen.getByText('Pick something')).toBeInTheDocument();
  });

  it('renders an error', () => {
    render(
      <ColorPickerField
        label="C"
        value="#000000"
        setValue={vi.fn()}
        error="Too dark"
      />
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Too dark');
  });

  it('applies a custom className', () => {
    render(
      <ColorPickerField
        label="C"
        value="#000000"
        setValue={vi.fn()}
        className="custom"
      />
    );
    expect(screen.getByTestId('kglab-color-picker')).toHaveClass('custom');
  });
  it('describes the hex input with the hint its own aria-label was hiding', () => {
    render(
      <ColorPickerField
        label="Tint"
        value="#3366cc"
        setValue={vi.fn()}
        hint="Hex only."
      />
    );

    // `aria-label="Hex color"` wins over the wrapping label, so the hint was
    // in no name and no description - it rendered and reached nobody (#366).
    expect(
      screen.getByRole('textbox', { name: 'Hex color' })
    ).toHaveAccessibleDescription('Hex only.');
  });
});
