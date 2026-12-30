import { describe, expect, it } from 'vitest';

import * as barrel from './index.ts';
import * as chartBounds from './chart-bounds.ts';
import * as chartRendererFactories from './chart-renderer-factories.ts';
import * as chartRendererTypes from './chart-renderer-types.ts';
import * as chartSpecFactories from './chart-spec-factories.ts';
import * as clearCanvas from './clear-canvas.ts';
import * as compressBarSeries from './compress-bar-series.ts';
import * as drawBarChart from './draw-bar-chart.ts';
import * as drawGrid from './draw-grid.ts';
import * as drawScatterPlot from './draw-scatter-plot.ts';
import * as fillCanvasBackground from './fill-canvas-background.ts';
import * as frameLoop from './frame-loop.ts';
import * as mountedStageRenderer from './mounted-stage-renderer.ts';
import * as normalizeChartInput from './normalize-chart-input.ts';
import * as paintCanvas from './paint-canvas.ts';
import * as prepareCanvas from './prepare-canvas.ts';
import * as sampleScatterPoints from './sample-scatter-points.ts';
import * as useCanvasRender from './use-canvas-render.ts';
import * as useMountedStageController from './use-mounted-stage-controller.ts';
import * as usePannableAnimatedOffset from './use-pannable-animated-offset.ts';
import * as useSelectedCanvasRenderer from './use-selected-canvas-renderer.ts';
import * as useStageControllerEffect from './use-stage-controller-effect.ts';

describe('graphics exports', () => {
  it('re-exports every runtime member of its modules', () => {
    const names = [
      ...Object.keys(chartBounds),
      ...Object.keys(chartRendererFactories),
      ...Object.keys(chartRendererTypes),
      ...Object.keys(chartSpecFactories),
      ...Object.keys(clearCanvas),
      ...Object.keys(compressBarSeries),
      ...Object.keys(drawBarChart),
      ...Object.keys(drawGrid),
      ...Object.keys(drawScatterPlot),
      ...Object.keys(fillCanvasBackground),
      ...Object.keys(frameLoop),
      ...Object.keys(mountedStageRenderer),
      ...Object.keys(normalizeChartInput),
      ...Object.keys(paintCanvas),
      ...Object.keys(prepareCanvas),
      ...Object.keys(sampleScatterPoints),
      ...Object.keys(useCanvasRender),
      ...Object.keys(useMountedStageController),
      ...Object.keys(usePannableAnimatedOffset),
      ...Object.keys(useSelectedCanvasRenderer),
      ...Object.keys(useStageControllerEffect),
    ];

    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(barrel).toHaveProperty(name);
    }
  });
});
