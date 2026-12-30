import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SliderField } from './slider-field.tsx';

describe('SliderField', () => {
  it('renders a range input with label', () => {
    render(<SliderField label="Volume" value={50} setValue={vi.fn()} />);

    const slider = screen.getByRole('slider', { name: 'Volume' });
    expect(slider).toHaveAttribute('type', 'range');
    expect(slider).toHaveValue('50');
  });

  it('applies min and max attributes', () => {
    render(
      <SliderField label="Gain" value={5} setValue={vi.fn()} min={0} max={10} />
    );

    const slider = screen.getByRole('slider', { name: 'Gain' });
    expect(slider).toHaveAttribute('min', '0');
    expect(slider).toHaveAttribute('max', '10');
  });

  it('calls setValue on change', () => {
    const setValue = vi.fn();

    render(
      <SliderField label="Volume" value={50} setValue={setValue} max={100} />
    );

    const slider = screen.getByRole('slider', { name: 'Volume' });
    fireEvent.change(slider, { target: { value: '75' } });

    expect(setValue).toHaveBeenCalledWith(75);
  });

  it('renders as disabled', () => {
    render(
      <SliderField label="Volume" value={50} setValue={vi.fn()} disabled />
    );

    expect(screen.getByRole('slider', { name: 'Volume' })).toBeDisabled();
  });

  it('shows a hint when provided', () => {
    render(
      <SliderField
        label="Volume"
        value={50}
        setValue={vi.fn()}
        hint="Adjust the volume level"
      />
    );

    expect(screen.getByText('Adjust the volume level')).toBeInTheDocument();
  });

  it('renders with error and applies step', () => {
    render(
      <SliderField
        label="Volume"
        value={50}
        setValue={vi.fn()}
        error="Too loud"
        step={5}
      />
    );

    const slider = screen.getByRole('slider');
    expect(slider).toHaveAttribute('aria-invalid', 'true');
    expect(slider).toHaveAttribute('step', '5');
    expect(screen.getByRole('alert')).toHaveTextContent('Too loud');
  });

  it('does not show value text by default', () => {
    render(<SliderField label="Volume" value={50} setValue={vi.fn()} />);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByRole('slider')).not.toHaveAttribute('aria-valuetext');
  });

  it('shows the default formatted value when showValue is true', () => {
    render(
      <SliderField label="Volume" value={42} setValue={vi.fn()} showValue />
    );

    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', '42');
  });

  it('formats large numbers with locale grouping by default', () => {
    render(
      <SliderField
        label="Points"
        value={1234.567}
        setValue={vi.fn()}
        showValue
        step={0.001}
      />
    );

    const slider = screen.getByRole('slider');
    const valueText = slider.getAttribute('aria-valuetext')!;
    expect(valueText).toBe('1,234.57');
  });

  it('shows formatted value when a custom formatter is provided', () => {
    const format = (v: number) => `${v}%`;

    render(
      <SliderField
        label="Opacity"
        value={75}
        setValue={vi.fn()}
        showValue
        formatter={format}
      />
    );

    expect(screen.getByText('75%')).toBeInTheDocument();
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', '75%');
  });

  it('does not show value when showValue is false even with a formatter', () => {
    render(
      <SliderField
        label="Volume"
        value={50}
        setValue={vi.fn()}
        formatter={(v) => `${v} dB`}
      />
    );

    expect(screen.queryByText('50 dB')).not.toBeInTheDocument();
    expect(screen.getByRole('slider')).not.toHaveAttribute('aria-valuetext');
  });

  it('updates the displayed value on change', () => {
    const { rerender } = render(
      <SliderField label="Volume" value={30} setValue={vi.fn()} showValue />
    );

    expect(screen.getByText('30')).toBeInTheDocument();

    rerender(
      <SliderField label="Volume" value={80} setValue={vi.fn()} showValue />
    );

    expect(screen.getByText('80')).toBeInTheDocument();
    expect(screen.queryByText('30')).not.toBeInTheDocument();
  });

  it('applies no variant class by default (accent)', () => {
    render(<SliderField label="Volume" value={50} setValue={vi.fn()} />);

    const slider = screen.getByRole('slider');
    expect(slider).toHaveClass('kglab-slider');
    expect(slider.className).not.toMatch(/kglab-slider--/);
  });

  it('applies the variant class when set', () => {
    render(
      <SliderField
        label="Volume"
        value={50}
        setValue={vi.fn()}
        variant="danger"
      />
    );

    expect(screen.getByRole('slider')).toHaveClass('kglab-slider--danger');
  });

  it('applies the accent variant without a modifier class', () => {
    render(
      <SliderField
        label="Volume"
        value={50}
        setValue={vi.fn()}
        variant="accent"
      />
    );

    const slider = screen.getByRole('slider');
    expect(slider).toHaveClass('kglab-slider');
    expect(slider.className).not.toMatch(/kglab-slider--/);
  });

  it('does not draw a full track for a value it cannot read', () => {
    const { container } = render(
      <SliderField label="Volume" value={NaN} setValue={vi.fn()} />
    );

    const input = container.querySelector<HTMLInputElement>('input');

    expect(input?.style.getPropertyValue('--kglab-slider-fill')).toBe('0%');
  });

  it('puts the value back where the press found it when Escape aborts the slide', () => {
    // Controlled for real: with a fixed `value` prop the pre-press value and
    // the live one are the same number, and an abort that restored the wrong
    // one would look right.
    const seen: number[] = [];
    function Host() {
      const [value, setValue] = useState(50);
      return (
        <SliderField
          label="Volume"
          value={value}
          setValue={(next) => {
            seen.push(next);
            setValue(next);
          }}
        />
      );
    }
    render(<Host />);
    const slider = screen.getByRole('slider');

    fireEvent.pointerDown(slider);
    fireEvent.change(slider, { target: { value: '80' } });
    expect(slider).toHaveValue('80');

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(seen.at(-1)).toBe(50);
    expect(slider).toHaveValue('50');
  });

  it('ignores the native drag that carries on after an abort', () => {
    const setValue = vi.fn();
    render(<SliderField label="Volume" value={50} setValue={setValue} />);
    const slider = screen.getByRole('slider');

    fireEvent.pointerDown(slider);
    fireEvent.keyDown(window, { key: 'Escape' });
    setValue.mockClear();
    fireEvent.change(slider, { target: { value: '95' } });

    expect(setValue).not.toHaveBeenCalled();
  });

  it('takes a fresh press after an abort', () => {
    const setValue = vi.fn();
    render(<SliderField label="Volume" value={50} setValue={setValue} />);
    const slider = screen.getByRole('slider');

    fireEvent.pointerDown(slider);
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.pointerUp(slider);
    fireEvent.pointerDown(slider);
    fireEvent.change(slider, { target: { value: '70' } });

    expect(setValue).toHaveBeenLastCalledWith(70);
  });
});

describe('SliderField locale', () => {
  it('formats the readout for the locale it is given', () => {
    render(
      <SliderField
        label="Volume"
        value={1234.5}
        setValue={vi.fn()}
        max={2000}
        showValue
        locale="de-DE"
      />
    );

    expect(screen.getByText('1.234,5')).toBeInTheDocument();
  });

  it('leaves a caller-supplied formatter alone', () => {
    render(
      <SliderField
        label="Volume"
        value={1234.5}
        setValue={vi.fn()}
        max={2000}
        showValue
        locale="de-DE"
        formatter={(value) => `${value} units`}
      />
    );

    expect(screen.getByText('1234.5 units')).toBeInTheDocument();
  });
});
