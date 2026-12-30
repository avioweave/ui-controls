import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TestAnalysisWorkbench } from './test-analysis-workbench.tsx';

const options = [
  { id: 'distribution', label: 'Distribution' },
  { id: 'avalanche', label: 'Avalanche' },
] as const;

describe('TestAnalysisWorkbench', () => {
  it('renders tabs, chart, metrics, and assessments together', () => {
    render(
      <TestAnalysisWorkbench
        activeId="distribution"
        onSelect={vi.fn()}
        options={options}
        title="Hash analysis"
        description="Inspect distribution."
        chart={<span>Chart body</span>}
        metrics={[{ label: 'Collisions', value: '0' }]}
        assessments={[
          { summary: 'Even spread', target: 'chi < 1.5', tone: 'good' },
        ]}
        assessmentIdPrefix="hash"
      />
    );

    expect(screen.getByText('Hash analysis')).toBeInTheDocument();
    expect(screen.getByText('Chart body')).toBeInTheDocument();
    expect(screen.getByText('Collisions')).toBeInTheDocument();
    expect(screen.getByText('Even spread')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Avalanche' })).toBeInTheDocument();
  });
});
