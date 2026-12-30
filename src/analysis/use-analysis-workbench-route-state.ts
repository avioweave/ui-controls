import type { DependencyList } from 'react';
import type { AnalysisOption } from './analysis-types.ts';
import { getOptionById } from '../utils/options.ts';
import type { ChartRendererSpec } from '../graphics/chart-renderer-types.ts';
import { useAnalysisChartSurfaceSpecs } from './use-analysis-chart-surface-specs.ts';
import { useAnalysisWorkbenchSurface } from './use-analysis-workbench-surface.ts';
import { useDelayedActivation } from '../hooks/use-delayed-activation.ts';

export const DEFAULT_ANALYSIS_CHART_HEIGHT = 320;
export const DEFAULT_ANALYSIS_SURFACE_MIN_WIDTH = 640;
export const DEFAULT_ANALYSIS_ACTIVATION_DELAY_MS = 160;

export function useAnalysisWorkbenchRouteState<
  TOption extends AnalysisOption<string>,
>(input: {
  options: readonly TOption[];
  activeId: TOption['id'];
  isActive: boolean;
  minWidth?: number;
  activationDelayMs?: number;
  suspendWhenDocumentHidden?: boolean;
}): {
  activeOption: TOption;
  chartCanvasRef: ReturnType<typeof useAnalysisWorkbenchSurface>['canvasRef'];
  chartFrameRef: ReturnType<typeof useAnalysisWorkbenchSurface>['frameRef'];
  chartFrameWidth: number;
  isSurfaceEnabled: boolean;
  chartHeight: typeof DEFAULT_ANALYSIS_CHART_HEIGHT;
  chartMinWidth: number;
} {
  const chartMinWidth = input.minWidth ?? DEFAULT_ANALYSIS_SURFACE_MIN_WIDTH;
  const delayedIsActive = useDelayedActivation(
    input.isActive,
    input.activationDelayMs ?? 0
  );
  const { canvasRef, frameRef, frameWidth, isSurfaceEnabled } =
    useAnalysisWorkbenchSurface({
      minWidth: chartMinWidth,
      isActive: delayedIsActive,
      ...(input.suspendWhenDocumentHidden === undefined
        ? {}
        : { suspendWhenDocumentHidden: input.suspendWhenDocumentHidden }),
    });

  return {
    activeOption: getOptionById(input.options, input.activeId),
    chartCanvasRef: canvasRef,
    chartFrameRef: frameRef,
    chartFrameWidth: frameWidth,
    isSurfaceEnabled: delayedIsActive && isSurfaceEnabled,
    chartHeight: DEFAULT_ANALYSIS_CHART_HEIGHT,
    chartMinWidth,
  };
}

export function useAnalysisWorkbenchRouteChart<TId extends string>(input: {
  chartCanvasRef: ReturnType<typeof useAnalysisWorkbenchSurface>['canvasRef'];
  activeId: TId;
  chartFrameWidth: number;
  isEnabled: boolean;
  dependencies: DependencyList;
  specs: Readonly<Record<TId, ChartRendererSpec>>;
}) {
  useAnalysisChartSurfaceSpecs<TId>({
    canvasRef: input.chartCanvasRef,
    activeId: input.activeId,
    frameWidth: input.chartFrameWidth,
    isEnabled: input.isEnabled,
    dependencies: input.dependencies,
    specs: input.specs,
  });
}
