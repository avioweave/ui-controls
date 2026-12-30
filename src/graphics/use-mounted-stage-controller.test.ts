// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useMountedStageController } from './use-mounted-stage-controller.ts';

const { useEffectMock, useRefMock, useLatestRefMock } = vi.hoisted(() => ({
  useEffectMock:
    vi.fn<
      (
        effect: () => void | (() => void),
        dependencies: readonly unknown[]
      ) => void
    >(),
  useRefMock: vi.fn<<TValue>(value: TValue) => { current: TValue }>(),
  useLatestRefMock: vi.fn<<TValue>(value: TValue) => { current: TValue }>(),
}));

vi.mock('react', () => ({
  useEffect: useEffectMock,
  useRef: useRefMock,
}));

vi.mock('../hooks/use-latest-ref.ts', () => ({
  useLatestRef: useLatestRefMock,
}));

type TestController = {
  dispose: () => void;
};

describe('use-mounted-stage-controller', () => {
  let cleanup: (() => void) | void;

  beforeEach(() => {
    cleanup = undefined;
    useEffectMock.mockReset();
    useRefMock.mockReset();
    useLatestRefMock.mockReset();
    useLatestRefMock.mockImplementation((value) => ({ current: value }));
    useEffectMock.mockImplementation((effect) => {
      cleanup = effect();
    });
  });

  it('creates a controller for the mounted stage and disposes it on cleanup', () => {
    const controller = createTestController();
    const createController = vi.fn<(mount: HTMLDivElement) => TestController>(
      () => controller
    );
    const controllerRef = { current: null as TestController | null };
    const mount = {} as HTMLDivElement;

    useRefMock.mockReturnValueOnce(controllerRef);

    const result = useMountedStageController(
      { current: mount },
      createController,
      [7]
    );

    expect(result).toBe(controllerRef);
    expect(createController).toHaveBeenCalledTimes(1);
    expect(createController).toHaveBeenCalledWith(mount);
    expect(controllerRef.current).toBe(controller);

    cleanup?.();

    expect(controller.dispose).toHaveBeenCalledTimes(1);
    expect(controllerRef.current).toBeNull();
  });

  it('skips controller creation when disabled or when no mount exists', () => {
    const createController = vi.fn<(mount: HTMLDivElement) => TestController>();

    useRefMock.mockReturnValueOnce({ current: null });
    useMountedStageController({ current: null }, createController, [7]);

    useRefMock.mockReturnValueOnce({ current: null });
    useMountedStageController(
      { current: {} as HTMLDivElement },
      createController,
      [7],
      false
    );

    expect(createController).not.toHaveBeenCalled();
  });

  it('always disposes the created controller even if the ref now points elsewhere', () => {
    const controller = createTestController();
    const createController = vi.fn<(mount: HTMLDivElement) => TestController>(
      () => controller
    );
    const controllerRef = {
      current: null as
        TestController | { dispose: () => void; stale: true } | null,
    };

    useRefMock.mockReturnValueOnce(controllerRef);
    useMountedStageController(
      { current: {} as HTMLDivElement },
      createController,
      []
    );

    const staleController = { dispose: vi.fn(), stale: true } as const;
    controllerRef.current = staleController;
    cleanup?.();

    expect(controller.dispose).toHaveBeenCalledTimes(1);
    expect(controllerRef.current).toBe(staleController);
  });
});

function createTestController() {
  return {
    dispose: vi.fn(),
  } satisfies TestController;
}
