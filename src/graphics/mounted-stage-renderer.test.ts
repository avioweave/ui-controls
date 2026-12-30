import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { rendererInstances, resizeObserverInstances } = vi.hoisted(() => ({
  rendererInstances: [] as MockRenderer[],
  resizeObserverInstances: [] as MockResizeObserver[],
}));

vi.mock('three', () => {
  class WebGLRenderer {
    domElement = { nodeName: 'CANVAS' };
    outputColorSpace: unknown;
    constructor(public readonly options?: Record<string, unknown>) {
      rendererInstances.push(this as unknown as MockRenderer);
    }
    setPixelRatio = vi.fn<(value: number) => void>();
    setSize =
      vi.fn<(width: number, height: number, updateStyle?: boolean) => void>();
    forceContextLoss = vi.fn<() => void>();
    dispose = vi.fn<() => void>();
  }

  return {
    SRGBColorSpace: 'srgb',
    WebGLRenderer,
  };
});

import { createMountedStageRenderer } from './mounted-stage-renderer.ts';
import { stubProperty } from '../../testing/stub-property.ts';

type MockRenderer = {
  readonly options?: Record<string, unknown>;
  readonly domElement: { nodeName: string };
  outputColorSpace: unknown;
  readonly setPixelRatio: ReturnType<typeof vi.fn<(value: number) => void>>;
  readonly setSize: ReturnType<
    typeof vi.fn<(width: number, height: number, updateStyle?: boolean) => void>
  >;
  readonly forceContextLoss: ReturnType<typeof vi.fn<() => void>>;
  readonly dispose: ReturnType<typeof vi.fn<() => void>>;
};

type MockResizeObserver = {
  readonly callback: ResizeObserverCallback;
  readonly observe: ReturnType<typeof vi.fn<(target: Element) => void>>;
  readonly disconnect: ReturnType<typeof vi.fn<() => void>>;
};

describe('createMountedStageRenderer', () => {
  const originalWindow = globalThis.window;
  const originalResizeObserver = globalThis.ResizeObserver;

  beforeEach(() => {
    rendererInstances.length = 0;
    resizeObserverInstances.length = 0;

    stubProperty(globalThis, 'window', {
      devicePixelRatio: 3,
    });

    class ResizeObserverMock {
      callback: ResizeObserverCallback;
      observe = vi.fn<(target: Element) => void>();
      disconnect = vi.fn<() => void>();

      constructor(callback: ResizeObserverCallback) {
        this.callback = callback;
        resizeObserverInstances.push(this);
      }
    }

    stubProperty(globalThis, 'ResizeObserver', ResizeObserverMock);
  });

  afterEach(() => {
    stubProperty(globalThis, 'window', originalWindow);
    stubProperty(globalThis, 'ResizeObserver', originalResizeObserver);
  });

  it('boots a mounted renderer with clamped DPR, initial size, and stage replacement', () => {
    const { mount, replaceChildrenMock } = createMockMount(180);
    const onResize = vi.fn<(width: number, height: number) => void>();

    const mounted = createMountedStageRenderer({
      mount,
      height: 200,
      minWidth: 250,
      onResize,
    });

    const renderer = rendererInstances[0]!;
    const observer = resizeObserverInstances[0]!;

    expect(renderer.options).toEqual({ antialias: true, alpha: true });
    expect(renderer.setPixelRatio).toHaveBeenCalledWith(2);
    expect(renderer.setSize).toHaveBeenCalledWith(250, 200);
    expect(renderer.outputColorSpace).toBe('srgb');
    expect(replaceChildrenMock).toHaveBeenCalledWith(renderer.domElement);
    expect(observer.observe).toHaveBeenCalledWith(mount);
    expect(mounted.getStageWidth()).toBe(250);
    expect(onResize).not.toHaveBeenCalled();
  });

  it('resizes with the current mount width and notifies the resize callback', () => {
    const { mount } = createMockMount(320);
    const onResize = vi.fn<(width: number, height: number) => void>();

    createMountedStageRenderer({
      mount,
      height: 180,
      onResize,
    });

    const renderer = rendererInstances[0]!;
    const observer = resizeObserverInstances[0]!;

    mount.clientWidth = 420;
    observer.callback([] as ResizeObserverEntry[], observer as never);

    expect(renderer.setSize).toHaveBeenLastCalledWith(420, 180, false);
    expect(onResize).toHaveBeenCalledWith(420, 180);
  });

  it('ignores resize observer events when the stage width is unchanged', () => {
    const { mount } = createMockMount(320);
    const onResize = vi.fn<(width: number, height: number) => void>();

    createMountedStageRenderer({
      mount,
      height: 180,
      onResize,
    });

    const renderer = rendererInstances[0]!;
    const observer = resizeObserverInstances[0]!;

    observer.callback([] as ResizeObserverEntry[], observer as never);

    expect(renderer.setSize).toHaveBeenCalledTimes(1);
    expect(onResize).not.toHaveBeenCalled();
  });

  it('disconnects the observer and disposes the renderer on teardown', () => {
    const { mount, replaceChildrenMock } = createMockMount(300);

    const mounted = createMountedStageRenderer({
      mount,
      height: 160,
      rendererOptions: { preserveDrawingBuffer: true },
    });

    const renderer = rendererInstances[0]!;
    const observer = resizeObserverInstances[0]!;

    expect(renderer.options).toEqual({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });

    mounted.dispose();

    expect(observer.disconnect).toHaveBeenCalledTimes(1);
    expect(renderer.forceContextLoss).toHaveBeenCalledTimes(1);
    expect(renderer.dispose).toHaveBeenCalledTimes(1);
    expect(replaceChildrenMock).toHaveBeenLastCalledWith();
  });

  it('makes teardown idempotent so repeated cleanup is harmless', () => {
    const { mount, replaceChildrenMock } = createMockMount(300);

    const mounted = createMountedStageRenderer({
      mount,
      height: 160,
    });

    const renderer = rendererInstances[0]!;
    const observer = resizeObserverInstances[0]!;
    const replaceChildrenCallsBeforeDispose =
      replaceChildrenMock.mock.calls.length;

    mounted.dispose();
    mounted.dispose();

    expect(observer.disconnect).toHaveBeenCalledTimes(1);
    expect(renderer.forceContextLoss).toHaveBeenCalledTimes(1);
    expect(renderer.dispose).toHaveBeenCalledTimes(1);
    expect(replaceChildrenMock.mock.calls.length).toBe(
      replaceChildrenCallsBeforeDispose + 1
    );
    expect(replaceChildrenMock).toHaveBeenLastCalledWith();
  });
});

function createMockMount(clientWidth: number) {
  const replaceChildrenMock = vi.fn<(...children: unknown[]) => void>();
  const mount = {
    clientWidth,
    replaceChildren: replaceChildrenMock,
  } as unknown as HTMLDivElement & {
    clientWidth: number;
    replaceChildren: ReturnType<typeof vi.fn<(...children: unknown[]) => void>>;
  };

  return {
    mount,
    replaceChildrenMock,
  } as const;
}
