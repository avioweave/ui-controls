import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CoordinateField, type CoordinateValue } from './coordinate-field.tsx';

function Harness(props: {
  initial: CoordinateValue;
  onChange?: (v: CoordinateValue) => void;
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  axes?: { min?: number; max?: number; step?: number | 'any' };
  xAxis?: { min?: number; max?: number; step?: number | 'any' };
  yAxis?: { min?: number; max?: number; step?: number | 'any' };
}) {
  const [value, setValue] = useState(props.initial);
  return (
    <CoordinateField
      label={props.label ?? 'Position'}
      value={value}
      setValue={(v) => {
        setValue(v);
        props.onChange?.(v);
      }}
      {...(props.hint !== undefined ? { hint: props.hint } : {})}
      {...(props.error !== undefined ? { error: props.error } : {})}
      {...(props.required !== undefined ? { required: props.required } : {})}
      {...(props.disabled !== undefined ? { disabled: props.disabled } : {})}
      {...(props.axes !== undefined ? { axes: props.axes } : {})}
      {...(props.xAxis !== undefined ? { xAxis: props.xAxis } : {})}
      {...(props.yAxis !== undefined ? { yAxis: props.yAxis } : {})}
    />
  );
}

describe('CoordinateField', () => {
  it('renders X and Y inputs for a 2D value', () => {
    render(<Harness initial={{ x: 10, y: 20 }} />);
    expect(screen.getByLabelText('X')).toHaveValue(10);
    expect(screen.getByLabelText('Y')).toHaveValue(20);
    expect(screen.queryByLabelText('Z')).toBeNull();
    expect(screen.queryByLabelText('W')).toBeNull();
  });

  it('renders X, Y, Z inputs for a 3D value', () => {
    render(<Harness initial={{ x: 1, y: 2, z: 3 }} />);
    expect(screen.getByLabelText('X')).toHaveValue(1);
    expect(screen.getByLabelText('Y')).toHaveValue(2);
    expect(screen.getByLabelText('Z')).toHaveValue(3);
    expect(screen.queryByLabelText('W')).toBeNull();
  });

  it('renders X, Y, Z, W inputs for a quaternion value', () => {
    render(<Harness initial={{ x: 0, y: 0, z: 0, w: 1 }} />);
    expect(screen.getByLabelText('X')).toHaveValue(0);
    expect(screen.getByLabelText('Y')).toHaveValue(0);
    expect(screen.getByLabelText('Z')).toHaveValue(0);
    expect(screen.getByLabelText('W')).toHaveValue(1);
  });

  it('calls setValue with updated coordinate when X changes', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness initial={{ x: 5, y: 10 }} onChange={onChange} />);

    await user.clear(screen.getByLabelText('X'));
    await user.type(screen.getByLabelText('X'), '42');

    expect(onChange).toHaveBeenLastCalledWith({ x: 42, y: 10 });
  });

  it('calls setValue with updated coordinate when Y changes', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness initial={{ x: 5, y: 10 }} onChange={onChange} />);

    await user.clear(screen.getByLabelText('Y'));
    await user.type(screen.getByLabelText('Y'), '99');

    expect(onChange).toHaveBeenLastCalledWith({ x: 5, y: 99 });
  });

  it('preserves other axes when one changes in 3D', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness initial={{ x: 1, y: 2, z: 3 }} onChange={onChange} />);

    await user.clear(screen.getByLabelText('Z'));
    await user.type(screen.getByLabelText('Z'), '7');

    expect(onChange).toHaveBeenLastCalledWith({ x: 1, y: 2, z: 7 });
  });

  it('shows the label', () => {
    render(<Harness initial={{ x: 0, y: 0 }} label="Offset" />);
    expect(screen.getByText('Offset')).toBeInTheDocument();
  });

  it('shows a hint', () => {
    render(<Harness initial={{ x: 0, y: 0 }} hint="Pixel coordinates" />);
    expect(screen.getByText('Pixel coordinates')).toBeInTheDocument();
  });

  it('shows an error and marks inputs invalid', () => {
    render(<Harness initial={{ x: 0, y: 0 }} error="Out of bounds" />);
    expect(screen.getByText('Out of bounds')).toBeInTheDocument();
    expect(screen.getByLabelText('X')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Y')).toHaveAttribute('aria-invalid', 'true');
  });

  it('shows required indicator and marks inputs', () => {
    render(<Harness initial={{ x: 0, y: 0 }} required />);
    expect(screen.getByText('*')).toBeInTheDocument();
    expect(screen.getByLabelText('X')).toHaveAttribute('aria-required', 'true');
  });

  it('disables all inputs when disabled', () => {
    render(<Harness initial={{ x: 0, y: 0 }} disabled />);
    expect(screen.getByLabelText('X')).toBeDisabled();
    expect(screen.getByLabelText('Y')).toBeDisabled();
  });

  it('applies shared axis config to all axes', () => {
    render(
      <Harness
        initial={{ x: 0, y: 0 }}
        axes={{ min: -100, max: 100, step: 0.5 }}
      />
    );
    const xInput = screen.getByLabelText('X');
    expect(xInput).toHaveAttribute('min', '-100');
    expect(xInput).toHaveAttribute('max', '100');
    expect(xInput).toHaveAttribute('step', '0.5');
    const yInput = screen.getByLabelText('Y');
    expect(yInput).toHaveAttribute('min', '-100');
    expect(yInput).toHaveAttribute('max', '100');
  });

  it('overrides shared config with per-axis config', () => {
    render(
      <Harness
        initial={{ x: 0, y: 0 }}
        axes={{ min: 0, max: 100 }}
        xAxis={{ max: 50 }}
      />
    );
    expect(screen.getByLabelText('X')).toHaveAttribute('max', '50');
    expect(screen.getByLabelText('X')).toHaveAttribute('min', '0');
    expect(screen.getByLabelText('Y')).toHaveAttribute('max', '100');
  });

  it('uses a group role with the label', () => {
    render(<Harness initial={{ x: 0, y: 0 }} label="Origin" />);
    expect(screen.getByRole('group', { name: 'Origin' })).toBeInTheDocument();
  });

  it('does not call setValue when input is cleared', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness initial={{ x: 5, y: 10 }} onChange={onChange} />);

    await user.clear(screen.getByLabelText('X'));

    expect(onChange).not.toHaveBeenCalled();
  });

  it('syncs display when value prop changes externally', () => {
    const { rerender } = render(
      <CoordinateField label="Pos" value={{ x: 1, y: 2 }} setValue={vi.fn()} />
    );
    expect(screen.getByLabelText('X')).toHaveValue(1);

    rerender(
      <CoordinateField label="Pos" value={{ x: 99, y: 2 }} setValue={vi.fn()} />
    );
    expect(screen.getByLabelText('X')).toHaveValue(99);
  });
});

describe('CoordinateField and an owner that disagrees', () => {
  it('shows the axis the owner kept, not the rejected edit', async () => {
    const user = userEvent.setup();

    function Host() {
      const [value, setValue] = useState({ x: 10, y: 0 });
      return (
        <CoordinateField
          label="Position"
          value={value}
          setValue={(next) => setValue({ ...next, x: Math.min(10, next.x) })}
        />
      );
    }

    render(<Host />);
    const x = screen.getByLabelText('X');

    await user.type(x, '1');

    expect(x).toHaveValue(10);
  });
  it('describes the axis group with its hint', () => {
    render(
      <CoordinateField
        label="Origin"
        value={{ x: 0, y: 0 }}
        setValue={vi.fn()}
        hint="World units."
      />
    );

    // This one never named from a label - it builds a `role="group"` - so the
    // hint was attached to nothing at all before #366.
    expect(
      screen.getByRole('group', { name: 'Origin' })
    ).toHaveAccessibleDescription('World units.');
  });
});
