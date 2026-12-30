import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AssessmentList } from './assessment-list.tsx';
import { ChartSection } from './chart-section.tsx';
import { SeedCoordinateChartWorkbench } from './seed-coordinate-chart-workbench.tsx';
import { TestPanelHeader } from './test-panel-header.tsx';

describe('chart and assessment shells', () => {
  it('renders chart and assessment shells', () => {
    render(
      <>
        <ChartSection title="Histogram" copy="Bars should stay fairly flat.">
          <canvas />
        </ChartSection>
        <SeedCoordinateChartWorkbench
          seed={7}
          setSeed={() => undefined}
          x={12}
          setX={() => undefined}
          y={18}
          setY={() => undefined}
          extraFields={<span>Extra field</span>}
          chartTitle="Coordinate Inspector"
          chartCopy="Healthy output should look mottled."
          chart={<canvas aria-label="Coordinate chart" />}
        />
        <TestPanelHeader
          title="Scatter"
          description="Watch for obvious bands."
        />
        <AssessmentList
          idPrefix="test"
          items={[
            {
              tone: 'watch',
              summary: 'Some clustering',
              target: 'Lower is better',
            },
          ]}
        />
      </>
    );

    expect(screen.getByText('Histogram')).toBeInTheDocument();
    expect(screen.getByText('Coordinate Inspector')).toBeInTheDocument();
    expect(screen.getByText('Extra field')).toBeInTheDocument();
    expect(screen.getByText('Some clustering')).toBeInTheDocument();
  });
});
