import { describe, expect, it, vi } from 'vitest';
import { useAnalysisWorkbenchSurface } from './use-analysis-workbench-surface.ts';

const { useRefMock, useResponsiveSurfaceStateMock } = vi.hoisted(() => ({
  useRefMock: vi.fn<<TValue>(value: TValue) => { current: TValue }>(),
  useResponsiveSurfaceStateMock: vi.fn(),
}));

vi.mock('react', () => ({
  useRef: useRefMock,
}));

vi.mock('../hooks/use-responsive-surface-state.ts', () => ({
  useResponsiveSurfaceState: useResponsiveSurfaceStateMock,
}));

describe('use-analysis-workbench-surface', () => {
  it('creates a canvas ref and forwards responsive surface settings', () => {
    const canvasRef = { current: null as HTMLCanvasElement | null };
    const frameRef = { current: null as HTMLDivElement | null };
    useRefMock.mockReturnValue(canvasRef);
    useResponsiveSurfaceStateMock.mockReturnValue({
      frameRef,
      frameWidth: 720,
      isSurfaceEnabled: true,
    });

    const result = useAnalysisWorkbenchSurface({
      minWidth: 640,
      isActive: true,
    });

    expect(useResponsiveSurfaceStateMock).toHaveBeenCalledWith(640, true, true);
    expect(result).toEqual({
      canvasRef,
      frameRef,
      frameWidth: 720,
      isSurfaceEnabled: true,
    });
  });

  it('forwards explicit document visibility suspension preference', () => {
    const canvasRef = { current: null as HTMLCanvasElement | null };
    const frameRef = { current: null as HTMLDivElement | null };
    useRefMock.mockReturnValue(canvasRef);
    useResponsiveSurfaceStateMock.mockReturnValue({
      frameRef,
      frameWidth: 320,
      isSurfaceEnabled: false,
    });

    useAnalysisWorkbenchSurface({
      minWidth: 480,
      isActive: false,
      suspendWhenDocumentHidden: false,
    });

    expect(useResponsiveSurfaceStateMock).toHaveBeenCalledWith(
      480,
      false,
      false
    );
  });
});
