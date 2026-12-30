import { describe, expect, it } from 'vitest';

import * as barrel from './index.ts';
import * as analysisInputRenderers from './analysis-input-renderers.tsx';
import * as analysisResultSelection from './analysis-result-selection.ts';
import * as analysisTypes from './analysis-types.ts';
import * as analysisWorkbenchProgressProps from './analysis-workbench-progress-props.ts';
import * as analysisWorkbenchState from './analysis-workbench-state.ts';
import * as analysisWorkbench from './analysis-workbench.tsx';
import * as assessmentItem from './assessment-item.tsx';
import * as assessmentList from './assessment-list.tsx';
import * as chartFrame from './chart-frame.tsx';
import * as chartSection from './chart-section.tsx';
import * as demoTabbedLabPageRenderer from './demo-tabbed-lab-page-renderer.tsx';
import * as demoTabbedLabPage from './demo-tabbed-lab-page.tsx';
import * as metricActionSection from './metric-action-section.tsx';
import * as metricItemFactories from './metric-item-factories.ts';
import * as outputSection from './output-section.tsx';
import * as progressMeter from './progress-meter.tsx';
import * as progressSection from './progress-section.tsx';
import * as progressViewModel from './progress-view-model.tsx';
import * as rangeAssessment from './range-assessment.ts';
import * as renderAnalysisInputById from './render-analysis-input-by-id.ts';
import * as sampleCodeBlock from './sample-code-block.tsx';
import * as seedCoordinateChartWorkbench from './seed-coordinate-chart-workbench.tsx';
import * as seedSampleAnalysisRouteWorkbench from './seed-sample-analysis-route-workbench.tsx';
import * as seedSampleAnalysisWorkbench from './seed-sample-analysis-workbench.tsx';
import * as seedSampleProgressSection from './seed-sample-progress-section.tsx';
import * as tabbedPanel from './tabbed-panel.tsx';
import * as testAnalysisWorkbench from './test-analysis-workbench.tsx';
import * as testInputNote from './test-input-note.tsx';
import * as testNumberInputField from './test-number-input-field.tsx';
import * as testPanelHeader from './test-panel-header.tsx';
import * as testTabs from './test-tabs.tsx';
import * as thresholdAssessment from './threshold-assessment.ts';
import * as useAnalysisChartSurfaceSpecs from './use-analysis-chart-surface-specs.ts';
import * as useAnalysisChartSurface from './use-analysis-chart-surface.ts';
import * as useAnalysisWorkbenchRouteState from './use-analysis-workbench-route-state.ts';
import * as useAnalysisWorkbenchSurface from './use-analysis-workbench-surface.ts';
import * as useBatchedAnalysis from './use-batched-analysis.ts';

describe('analysis exports', () => {
  it('re-exports every runtime member of its modules', () => {
    const names = [
      ...Object.keys(analysisInputRenderers),
      ...Object.keys(analysisResultSelection),
      ...Object.keys(analysisTypes),
      ...Object.keys(analysisWorkbenchProgressProps),
      ...Object.keys(analysisWorkbenchState),
      ...Object.keys(analysisWorkbench),
      ...Object.keys(assessmentItem),
      ...Object.keys(assessmentList),
      ...Object.keys(chartFrame),
      ...Object.keys(chartSection),
      ...Object.keys(demoTabbedLabPageRenderer),
      ...Object.keys(demoTabbedLabPage),
      ...Object.keys(metricActionSection),
      ...Object.keys(metricItemFactories),
      ...Object.keys(outputSection),
      ...Object.keys(progressMeter),
      ...Object.keys(progressSection),
      ...Object.keys(progressViewModel),
      ...Object.keys(rangeAssessment),
      ...Object.keys(renderAnalysisInputById),
      ...Object.keys(sampleCodeBlock),
      ...Object.keys(seedCoordinateChartWorkbench),
      ...Object.keys(seedSampleAnalysisRouteWorkbench),
      ...Object.keys(seedSampleAnalysisWorkbench),
      ...Object.keys(seedSampleProgressSection),
      ...Object.keys(tabbedPanel),
      ...Object.keys(testAnalysisWorkbench),
      ...Object.keys(testInputNote),
      ...Object.keys(testNumberInputField),
      ...Object.keys(testPanelHeader),
      ...Object.keys(testTabs),
      ...Object.keys(thresholdAssessment),
      ...Object.keys(useAnalysisChartSurfaceSpecs),
      ...Object.keys(useAnalysisChartSurface),
      ...Object.keys(useAnalysisWorkbenchRouteState),
      ...Object.keys(useAnalysisWorkbenchSurface),
      ...Object.keys(useBatchedAnalysis),
    ];

    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(barrel).toHaveProperty(name);
    }
  });
});
