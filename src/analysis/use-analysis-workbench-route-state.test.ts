// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_ANALYSIS_CHART_HEIGHT,
  DEFAULT_ANALYSIS_SURFACE_MIN_WIDTH,
  useAnalysisWorkbenchRouteChart,
  useAnalysisWorkbenchRouteState,
} from './use-analysis-workbench-route-state.ts';

type SurfaceState = {
  canvasRef: { current: HTMLCanvasElement | null };
  frameRef: { current: HTMLDivElement | null };
  frameWidth: number;
  isSurfaceEnabled: boolean;
};

type RouteState = {
  activeOption: { id: string; label: string; description: string };
  chartCanvasRef: { current: HTMLCanvasElement | null };
  chartFrameRef: { current: HTMLDivElement | null };
  chartFrameWidth: number;
  isSurfaceEnabled: boolean;
  chartHeight: number;
  chartMinWidth: number;
};

const {
  useAnalysisChartSurfaceSpecsMock,
  useAnalysisWorkbenchSurfaceMock,
  useDelayedActivationMock,
} = vi.hoisted(() => ({
  useAnalysisChartSurfaceSpecsMock:
    vi.fn<
      (options: {
        canvasRef: { current: HTMLCanvasElement | null };
        activeId: string;
        frameWidth: number;
        isEnabled: boolean;
        dependencies: readonly unknown[];
        specs: Record<string, unknown>;
      }) => void
    >(),
  useAnalysisWorkbenchSurfaceMock:
    vi.fn<
      (input: {
        minWidth: number;
        isActive: boolean;
        suspendWhenDocumentHidden?: boolean;
      }) => SurfaceState
    >(),
  useDelayedActivationMock:
    vi.fn<(isActive: boolean, delayMs: number) => boolean>(),
}));

vi.mock('./use-analysis-chart-surface-specs.ts', () => ({
  useAnalysisChartSurfaceSpecs: useAnalysisChartSurfaceSpecsMock,
}));

vi.mock('../hooks/use-delayed-activation.ts', () => ({
  useDelayedActivation: useDelayedActivationMock,
}));

vi.mock('./use-analysis-workbench-surface.ts', () => ({
  useAnalysisWorkbenchSurface: useAnalysisWorkbenchSurfaceMock,
}));

describe('use-analysis-workbench-route-state', () => {
  it('builds route state from active option, delayed activation, and surface state', () => {
    const canvasRef = { current: null as HTMLCanvasElement | null };
    const frameRef = { current: null as HTMLDivElement | null };
    useDelayedActivationMock.mockReturnValue(true);
    const surfaceState: SurfaceState = {
      canvasRef,
      frameRef,
      frameWidth: 720,
      isSurfaceEnabled: true,
    };
    useAnalysisWorkbenchSurfaceMock.mockReturnValue(surfaceState);

    const options = [
      {
        id: 'distribution',
        label: 'Distribution',
        description: 'Checks spread.',
      },
      {
        id: 'occupancy',
        label: 'Occupancy',
        description: 'Checks slots.',
      },
    ] as const;

    const result: RouteState = useAnalysisWorkbenchRouteState({
      options,
      activeId: 'occupancy',
      isActive: true,
    });

    expect(useDelayedActivationMock).toHaveBeenCalledWith(true, 0);
    expect(useAnalysisWorkbenchSurfaceMock).toHaveBeenCalledWith({
      minWidth: DEFAULT_ANALYSIS_SURFACE_MIN_WIDTH,
      isActive: true,
    });
    expect(result).toEqual({
      activeOption: options[1],
      chartCanvasRef: canvasRef,
      chartFrameRef: frameRef,
      chartFrameWidth: 720,
      isSurfaceEnabled: true,
      chartHeight: DEFAULT_ANALYSIS_CHART_HEIGHT,
      chartMinWidth: DEFAULT_ANALYSIS_SURFACE_MIN_WIDTH,
    });
  });

  it('forwards explicit route surface options', () => {
    const canvasRef = { current: null as HTMLCanvasElement | null };
    const frameRef = { current: null as HTMLDivElement | null };
    useDelayedActivationMock.mockReturnValue(false);
    const surfaceState: SurfaceState = {
      canvasRef,
      frameRef,
      frameWidth: 320,
      isSurfaceEnabled: true,
    };
    useAnalysisWorkbenchSurfaceMock.mockReturnValue(surfaceState);

    const options = [
      {
        id: 'distribution',
        label: 'Distribution',
        description: 'Checks spread.',
      },
    ] as const;

    const result: RouteState = useAnalysisWorkbenchRouteState({
      options,
      activeId: 'distribution',
      isActive: true,
      minWidth: 512,
      activationDelayMs: 160,
      suspendWhenDocumentHidden: false,
    });

    expect(useDelayedActivationMock).toHaveBeenCalledWith(true, 160);
    expect(useAnalysisWorkbenchSurfaceMock).toHaveBeenCalledWith({
      minWidth: 512,
      isActive: false,
      suspendWhenDocumentHidden: false,
    });
    expect(result.isSurfaceEnabled).toBe(false);
  });

  it('wires route chart specs into the shared chart surface hook', () => {
    const chartCanvasRef = { current: null as HTMLCanvasElement | null };
    const histogram = {
      kind: 'bar' as const,
      input: { width: 320, height: 180, bars: [1, 2, 3] },
    };

    useAnalysisWorkbenchRouteChart<'histogram'>({
      chartCanvasRef,
      activeId: 'histogram',
      chartFrameWidth: 640,
      isEnabled: true,
      dependencies: ['seed', 7],
      specs: {
        histogram,
      },
    });

    expect(useAnalysisChartSurfaceSpecsMock).toHaveBeenCalledWith({
      canvasRef: chartCanvasRef,
      activeId: 'histogram',
      frameWidth: 640,
      isEnabled: true,
      dependencies: ['seed', 7],
      specs: {
        histogram,
      },
    });
  });
});
