// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  useStageControllerDidUpdateEffect,
  useStageControllerEffect,
} from './use-stage-controller-effect.ts';

const { useDidUpdateEffectMock, useEffectMock, useLatestRefMock } = vi.hoisted(
  () => ({
    useDidUpdateEffectMock:
      vi.fn<(effect: () => void, dependencies: readonly unknown[]) => void>(),
    useEffectMock:
      vi.fn<(effect: () => void, dependencies: readonly unknown[]) => void>(),
    useLatestRefMock: vi.fn<<TValue>(value: TValue) => { current: TValue }>(),
  })
);

vi.mock('react', () => ({
  useEffect: useEffectMock,
}));

vi.mock('../hooks/use-did-update-effect.ts', () => ({
  useDidUpdateEffect: useDidUpdateEffectMock,
}));

vi.mock('../hooks/use-latest-ref.ts', () => ({
  useLatestRef: useLatestRefMock,
}));

type TestController = {
  notify: (value: number) => void;
};

describe('use-stage-controller-effect', () => {
  beforeEach(() => {
    useEffectMock.mockReset();
    useDidUpdateEffectMock.mockReset();
    useLatestRefMock.mockReset();
    useLatestRefMock.mockImplementation((value) => ({ current: value }));
    useEffectMock.mockImplementation((effect) => {
      effect();
    });
    useDidUpdateEffectMock.mockImplementation((effect) => {
      effect();
    });
  });

  it('runs the mount effect against the current controller', () => {
    const controller = createController();
    const effect = vi.fn<(controller: TestController) => void>();

    useStageControllerEffect({ current: controller }, effect, [7]);

    expect(effect).toHaveBeenCalledTimes(1);
    expect(effect).toHaveBeenCalledWith(controller);
    expect(useEffectMock).toHaveBeenCalledTimes(1);
  });

  it('skips execution when the current controller is missing', () => {
    const effect = vi.fn<(controller: TestController) => void>();

    useStageControllerEffect<TestController>({ current: null }, effect, [7]);
    useStageControllerDidUpdateEffect<TestController>(
      { current: null },
      effect,
      [7]
    );

    expect(effect).not.toHaveBeenCalled();
  });

  it('runs the did-update effect against the current controller', () => {
    const controller = createController();
    const effect = vi.fn<(controller: TestController) => void>();

    useStageControllerDidUpdateEffect({ current: controller }, effect, [9]);

    expect(effect).toHaveBeenCalledTimes(1);
    expect(effect).toHaveBeenCalledWith(controller);
    expect(useDidUpdateEffectMock).toHaveBeenCalledTimes(1);
  });
});

function createController() {
  return {
    notify: vi.fn<(value: number) => void>(),
  } satisfies TestController;
}
