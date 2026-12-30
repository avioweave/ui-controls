import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SeedSampleAnalysisWorkbench } from './seed-sample-analysis-workbench.tsx';

const options = [{ id: 'distribution', label: 'Distribution' }] as const;

const progress = {
  label: 'Sampling',
  processed: 1,
  total: 2,
  unitLabel: 'samples',
  etaLabel: 'soon',
  ratio: 0.5,
};

describe('SeedSampleAnalysisWorkbench', () => {
  it('renders seeded inputs alongside chart, metrics, and assessments', () => {
    render(
      <SeedSampleAnalysisWorkbench
        activeId="distribution"
        onSelect={vi.fn()}
        options={options}
        title="PRNG analysis"
        description="Sequence quality."
        seed={1337}
        setSeed={vi.fn()}
        sampleCount={4096}
        setSampleCount={vi.fn()}
        sampleCountHint="Up to 16,384."
        sampleCountMax={16384}
        progress={progress}
        chart={<span>Chart body</span>}
        metrics={[{ label: 'Mean', value: '0.5' }]}
        assessments={[{ summary: 'Balanced', target: '~0.5', tone: 'good' }]}
        assessmentIdPrefix="prng"
      />
    );

    expect(screen.getByText('PRNG analysis')).toBeInTheDocument();
    expect(screen.getAllByRole('spinbutton')).toHaveLength(2);
    expect(screen.getByText('Chart body')).toBeInTheDocument();
    expect(screen.getByText('Balanced')).toBeInTheDocument();
  });

  it('uses "Run Controls" as the default run controls title', () => {
    render(
      <SeedSampleAnalysisWorkbench
        activeId="distribution"
        onSelect={vi.fn()}
        options={options}
        title="Test"
        description="Desc"
        seed={1}
        setSeed={vi.fn()}
        sampleCount={10}
        setSampleCount={vi.fn()}
        sampleCountHint="Hint"
        sampleCountMax={100}
        progress={progress}
        chart={<span />}
        metrics={[]}
        assessments={[]}
        assessmentIdPrefix="test"
      />
    );

    expect(screen.getByText('Run Controls')).toBeInTheDocument();
  });

  it('accepts a custom runControlsTitle', () => {
    render(
      <SeedSampleAnalysisWorkbench
        activeId="distribution"
        onSelect={vi.fn()}
        options={options}
        title="Test"
        description="Desc"
        seed={1}
        setSeed={vi.fn()}
        sampleCount={10}
        setSampleCount={vi.fn()}
        sampleCountHint="Hint"
        sampleCountMax={100}
        progress={progress}
        chart={<span />}
        metrics={[]}
        assessments={[]}
        assessmentIdPrefix="test"
        runControlsTitle="Exécution"
      />
    );

    expect(screen.getByText('Exécution')).toBeInTheDocument();
  });
});
