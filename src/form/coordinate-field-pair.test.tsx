import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CoordinateFieldPair } from './coordinate-field-pair.tsx';

describe('CoordinateFieldPair', () => {
  it('updates paired coordinate controls', async () => {
    const user = userEvent.setup();
    const setXValue = vi.fn();
    const setYValue = vi.fn();

    function Harness() {
      const [xValue, setX] = useState(12);
      const [yValue, setY] = useState(-8);

      return (
        <CoordinateFieldPair
          xValue={xValue}
          setXValue={(value) => {
            setXValue(value);
            setX(value);
          }}
          yValue={yValue}
          setYValue={(value) => {
            setYValue(value);
            setY(value);
          }}
        />
      );
    }

    render(<Harness />);

    await user.clear(screen.getByLabelText('X'));
    await user.type(screen.getByLabelText('X'), '48');
    await user.clear(screen.getByLabelText('Y'));
    await user.type(screen.getByLabelText('Y'), '3');

    expect(setXValue).toHaveBeenLastCalledWith(48);
    expect(setYValue).toHaveBeenLastCalledWith(3);
  });
});
