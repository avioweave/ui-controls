import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { SeedSampleProgressSection } from './seed-sample-progress-section.tsx';
import { TabbedPanel } from './tabbed-panel.tsx';

describe('tab and seeded sample controls', () => {
  it('handles tab and seeded sample controls', async () => {
    const user = userEvent.setup();

    function Harness() {
      const [activeId, setActiveId] = useState<'a' | 'b'>('a');
      const [seed, setSeed] = useState(7);
      const [sampleCount, setSampleCount] = useState(32);

      return (
        <>
          <SeedSampleProgressSection
            title="Run Controls"
            seed={seed}
            setSeed={setSeed}
            sampleCount={sampleCount}
            setSampleCount={setSampleCount}
            sampleCountHint="How many values to test."
            sampleCountMax={1000}
            progress={{
              label: 'Samples',
              processed: 16,
              total: 32,
              unitLabel: 'items',
              etaLabel: '1s',
              ratio: 0.5,
            }}
          />
          <TabbedPanel
            activeId={activeId}
            onSelect={setActiveId}
            options={[
              { id: 'a', label: 'First' },
              { id: 'b', label: 'Second' },
            ]}
          >
            {(id) => <span>{id === 'a' ? 'Alpha' : 'Beta'}</span>}
          </TabbedPanel>
        </>
      );
    }

    render(<Harness />);

    await user.click(screen.getByRole('tab', { name: 'Second' }));
    expect(screen.getByText('Beta')).toBeInTheDocument();
  });
});
