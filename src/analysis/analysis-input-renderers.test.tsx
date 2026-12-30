import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  createTestInputNoteRenderer,
  createTestNumberInputRenderer,
  renderAnalysisInputRenderer,
} from './analysis-input-renderers.tsx';
import { DemoTabbedLabPageRenderer } from './demo-tabbed-lab-page-renderer.tsx';

describe('analysis input helpers and demo tabbed pages', () => {
  it('renders analysis input helpers and demo tabbed pages', () => {
    expect(
      renderAnalysisInputRenderer<'alpha' | 'beta', { label: string }>(
        'alpha',
        {
          alpha: (value: { label: string }) => <span>{value.label}</span>,
          beta: () => <span>Beta</span>,
        },
        { label: 'Alpha' }
      )
    ).toMatchObject({
      props: {
        children: 'Alpha',
      },
    });

    render(
      <DemoTabbedLabPageRenderer
        demo={{
          path: '/demo',
          title: 'Demo',
          description: 'Description',
          summary: 'Preview demo controls.',
          utility: 'Lets you validate visual output fast.',
          functions: ['a'],
        }}
        activeId="alpha"
        onSelect={() => undefined}
        options={[
          { id: 'alpha', label: 'Alpha' },
          { id: 'beta', label: 'Beta' },
        ]}
        renderers={{
          alpha: () => <span>Alpha body</span>,
          beta: () => <span>Beta body</span>,
        }}
      />
    );

    expect(screen.getByText('Demo')).toBeInTheDocument();
    expect(screen.getByText('Alpha body')).toBeInTheDocument();
  });
});

describe('analysis input renderer factories', () => {
  it('builds a number input renderer with a default step', () => {
    const setValue = vi.fn();
    const renderer = createTestNumberInputRenderer<{ octaves: number }>({
      label: 'Octaves',
      hint: 'More octaves cost more',
      min: 1,
      max: 8,
      getValue: (shared) => shared.octaves,
      getSetValue: () => setValue,
    });

    const { unmount } = render(<>{renderer({ octaves: 4 })}</>);

    expect(screen.getByRole('spinbutton')).toHaveValue(4);
    expect(screen.getByRole('spinbutton')).toHaveAttribute('step', '1');

    unmount();

    const steppedRenderer = createTestNumberInputRenderer<{ octaves: number }>({
      label: 'Octaves',
      hint: 'More octaves cost more',
      min: 1,
      max: 8,
      step: 2,
      getValue: (shared) => shared.octaves,
      getSetValue: () => setValue,
    });

    render(<>{steppedRenderer({ octaves: 4 })}</>);

    expect(screen.getByRole('spinbutton')).toHaveAttribute('step', '2');
  });

  it('builds a note renderer', () => {
    const renderer = createTestInputNoteRenderer('Sampling is approximate.');

    render(<>{renderer()}</>);

    expect(screen.getByText('Sampling is approximate.')).toBeInTheDocument();
  });

  it('renders a dialog and extra functions on the tabbed page renderer', () => {
    render(
      <DemoTabbedLabPageRenderer
        demo={{
          path: '/demo',
          title: 'Demo',
          description: 'Description',
          summary: 'Preview demo controls.',
          utility: 'Lets you validate visual output fast.',
          functions: ['a'],
        }}
        extraFunctions={['sampleNoise2D']}
        activeId="alpha"
        onSelect={() => undefined}
        options={[{ id: 'alpha', label: 'Alpha' }]}
        dialog={<p>Dialog slot</p>}
        renderers={{ alpha: () => <span>Alpha body</span> }}
      />
    );

    expect(screen.getByText('Dialog slot')).toBeInTheDocument();
    expect(screen.getByText('sampleNoise2D')).toBeInTheDocument();
  });
});
