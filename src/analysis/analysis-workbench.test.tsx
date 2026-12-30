import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AnalysisWorkbench } from './analysis-workbench.tsx';
import { SeedSampleAnalysisRouteWorkbench } from './seed-sample-analysis-route-workbench.tsx';
import { SeedSampleAnalysisWorkbench } from './seed-sample-analysis-workbench.tsx';
import { TestAnalysisWorkbench } from './test-analysis-workbench.tsx';

describe('shared analysis workbench wrappers', () => {
  it('renders shared analysis workbench wrappers', () => {
    render(
      <>
        <AnalysisWorkbench
          activeId="alpha"
          onSelect={() => undefined}
          options={[{ id: 'alpha', label: 'Alpha' }]}
          title="Workbench"
          description="Overview"
          metrics={<span>Metrics</span>}
        />
        <TestAnalysisWorkbench
          activeId="alpha"
          onSelect={() => undefined}
          options={[{ id: 'alpha', label: 'Alpha' }]}
          title="Test Workbench"
          description="Details"
          chart={<canvas />}
          metrics={[{ label: 'Mean', value: '0.5' }]}
          assessments={[
            { tone: 'good', summary: 'Stable', target: 'Target met' },
          ]}
          assessmentIdPrefix="test-workbench"
        />
        <SeedSampleAnalysisWorkbench
          activeId="alpha"
          onSelect={() => undefined}
          options={[{ id: 'alpha', label: 'Alpha' }]}
          title="Seeded"
          description="Seeded details"
          seed={1}
          setSeed={() => undefined}
          sampleCount={16}
          setSampleCount={() => undefined}
          sampleCountHint="Hint"
          sampleCountMax={100}
          progress={{
            label: 'Runs',
            processed: 8,
            total: 16,
            unitLabel: 'samples',
            etaLabel: '1s',
            ratio: 0.5,
          }}
          chart={<canvas />}
          metrics={[{ label: 'Mean', value: '0.5' }]}
          assessments={[
            { tone: 'good', summary: 'Stable', target: 'Target met' },
          ]}
          assessmentIdPrefix="seeded-workbench"
        />
        <SeedSampleAnalysisRouteWorkbench
          activeId="alpha"
          onSelect={() => undefined}
          options={[{ id: 'alpha', label: 'Alpha' }]}
          activeOption={{
            id: 'alpha',
            label: 'Alpha',
            description: 'Route description',
          }}
          seed={1}
          setSeed={() => undefined}
          sampleCount={16}
          setSampleCount={() => undefined}
          sampleCountHint="Hint"
          sampleCountMax={100}
          progress={{
            label: 'Runs',
            processed: 8,
            total: 16,
            unitLabel: 'samples',
            etaLabel: '1s',
            ratio: 0.5,
          }}
          chart={<canvas />}
          metrics={[{ label: 'Mean', value: '0.5' }]}
          assessments={[
            { tone: 'good', summary: 'Stable', target: 'Target met' },
          ]}
          assessmentIdPrefix="route-workbench"
        />
      </>
    );

    expect(screen.getByText('Workbench')).toBeInTheDocument();
    expect(screen.getByText('Test Workbench')).toBeInTheDocument();
    expect(screen.getByText('Seeded')).toBeInTheDocument();
    expect(screen.getByText('Route description')).toBeInTheDocument();
  });
});

describe('seed sample workbench optional props', () => {
  const progress = {
    label: 'Runs',
    processed: 8,
    total: 16,
    unitLabel: 'samples',
    etaLabel: '1s',
    ratio: 0.5,
  };

  it('forwards every optional label, slot, and chart ref', () => {
    const chartFrameRef = createRef<HTMLDivElement>();

    render(
      <SeedSampleAnalysisRouteWorkbench
        activeId="alpha"
        onSelect={() => undefined}
        options={[{ id: 'alpha', label: 'Alpha' }]}
        activeOption={{
          id: 'alpha',
          label: 'Alpha',
          description: 'Route description',
        }}
        seedLabel="Seed value"
        seed={1}
        setSeed={() => undefined}
        sampleCountLabel="Sample count"
        sampleCount={16}
        setSampleCount={() => undefined}
        sampleCountHint="Hint"
        sampleCountMax={100}
        progress={progress}
        extraFields={<p>Extra fields</p>}
        extraInputs={<p>Extra inputs</p>}
        chartFrameRef={chartFrameRef}
        chart={<canvas aria-label="Chart" />}
        metrics={[{ label: 'Mean', value: '0.5' }]}
        assessments={[
          { tone: 'good', summary: 'Stable', target: 'Target met' },
        ]}
        assessmentIdPrefix="route-workbench"
        footer={<p>Route footer</p>}
      />
    );

    expect(screen.getByText('Extra fields')).toBeInTheDocument();
    expect(screen.getByText('Extra inputs')).toBeInTheDocument();
    expect(screen.getByText('Route footer')).toBeInTheDocument();
    expect(screen.getByText('Seed value')).toBeInTheDocument();
    expect(screen.getByText('Sample count')).toBeInTheDocument();
    expect(chartFrameRef.current).toBeInstanceOf(HTMLDivElement);
  });
});
