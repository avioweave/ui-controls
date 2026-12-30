import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { RefObject } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SeedCoordinateChartWorkbench } from './seed-coordinate-chart-workbench.tsx';

describe('SeedCoordinateChartWorkbench', () => {
  it('renders seed and coordinate controls beside the chart', () => {
    render(
      <SeedCoordinateChartWorkbench
        seed={1337}
        setSeed={vi.fn()}
        x={4}
        setX={vi.fn()}
        y={-2}
        setY={vi.fn()}
        chartTitle="Noise preview"
        chart={<span>Chart body</span>}
      />
    );

    expect(screen.getByText('Noise preview')).toBeInTheDocument();
    expect(screen.getByText('Chart body')).toBeInTheDocument();
    expect(screen.getAllByRole('spinbutton')).toHaveLength(3);
  });

  it('renders extra fields and supporting copy', () => {
    render(
      <SeedCoordinateChartWorkbench
        seed={1}
        setSeed={vi.fn()}
        x={0}
        setX={vi.fn()}
        y={0}
        setY={vi.fn()}
        chartTitle="Noise preview"
        chart={<span>Chart body</span>}
        copy="Pick a world position."
        extraFields={<span>Extra field</span>}
      />
    );

    expect(screen.getByText('Pick a world position.')).toBeInTheDocument();
    expect(screen.getByText('Extra field')).toBeInTheDocument();
  });

  it('forwards seed changes through setSeed as a number', async () => {
    const setSeed = vi.fn();
    render(
      <SeedCoordinateChartWorkbench
        seed={1}
        setSeed={setSeed}
        x={0}
        setX={vi.fn()}
        y={0}
        setY={vi.fn()}
        chartTitle="Chart"
        chart={<span />}
      />
    );

    const seedInput = screen.getByRole('spinbutton', { name: /seed/i });
    await userEvent.clear(seedInput);
    await userEvent.type(seedInput, '42');

    expect(setSeed).toHaveBeenCalled();
    expect(typeof setSeed.mock.calls.at(-1)![0]).toBe('number');
  });

  it('renders chart copy and forwards chart frame ref', () => {
    const ref: RefObject<HTMLDivElement | null> = { current: null };
    render(
      <SeedCoordinateChartWorkbench
        seed={1}
        setSeed={vi.fn()}
        x={0}
        setX={vi.fn()}
        y={0}
        setY={vi.fn()}
        chartTitle="Chart"
        chartCopy="Explanation text"
        chartFrameRef={ref}
        chart={<span>Canvas</span>}
      />
    );

    expect(screen.getByText('Explanation text')).toBeInTheDocument();
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});
