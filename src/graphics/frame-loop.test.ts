import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createInvalidatedRenderLoop } from './frame-loop.ts';
import { stubProperty } from '../../testing/stub-property.ts';

type FrameCallback = (time: number) => void;

describe('createInvalidatedRenderLoop', () => {
  const originalWindow = globalThis.window;
  let nextFrameId = 1;
  let frameQueue = new Map<number, FrameCallback>();
  const requestAnimationFrame = vi.fn<(callback: FrameCallback) => number>();
  const cancelAnimationFrame = vi.fn<(frameId: number) => void>();

  beforeEach(() => {
    nextFrameId = 1;
    frameQueue = new Map<number, FrameCallback>();
    requestAnimationFrame.mockReset();
    cancelAnimationFrame.mockReset();

    requestAnimationFrame.mockImplementation((callback) => {
      const frameId = nextFrameId;
      nextFrameId += 1;
      frameQueue.set(frameId, callback);
      return frameId;
    });
    cancelAnimationFrame.mockImplementation((frameId) => {
      frameQueue.delete(frameId);
    });

    stubProperty(globalThis, 'window', {
      requestAnimationFrame,
      cancelAnimationFrame,
    });
  });

  afterEach(() => {
    stubProperty(globalThis, 'window', originalWindow);
  });

  it('coalesces repeated requests into one pending animation frame', () => {
    const renderFrame = vi.fn<() => void>();
    const loop = createInvalidatedRenderLoop(renderFrame);

    loop.request();
    loop.request();
    loop.request();

    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
    expect(frameQueue.size).toBe(1);
  });

  it('renders once when the scheduled frame fires', () => {
    const renderFrame = vi.fn<() => void>();
    const loop = createInvalidatedRenderLoop(renderFrame);

    const frameId = loop.request();

    runNextFrame();

    expect(frameId).toBeUndefined();
    expect(renderFrame).toHaveBeenCalledTimes(1);
    expect(frameQueue.size).toBe(0);
  });

  it('requeues itself when renderFrame returns true', () => {
    const renderFrame = vi.fn<() => boolean>().mockReturnValue(true);
    const loop = createInvalidatedRenderLoop(renderFrame);

    loop.request();
    runNextFrame();

    expect(renderFrame).toHaveBeenCalledTimes(1);
    expect(requestAnimationFrame).toHaveBeenCalledTimes(2);
    expect(frameQueue.size).toBe(1);
  });

  it('cancels a pending frame when disabled', () => {
    const renderFrame = vi.fn<() => void>();
    const loop = createInvalidatedRenderLoop(renderFrame);

    loop.request();
    loop.setEnabled(false);
    runAllFrames();

    expect(cancelAnimationFrame).toHaveBeenCalledTimes(1);
    expect(renderFrame).not.toHaveBeenCalled();
    expect(frameQueue.size).toBe(0);
  });

  it('does not schedule new work while disabled and can resume later', () => {
    const renderFrame = vi.fn<() => void>();
    const loop = createInvalidatedRenderLoop(renderFrame);

    loop.setEnabled(false);
    loop.request();
    expect(requestAnimationFrame).not.toHaveBeenCalled();

    loop.setEnabled(true);
    loop.request();
    runNextFrame();

    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
    expect(renderFrame).toHaveBeenCalledTimes(1);
  });

  it('disposes pending work and prevents future scheduling', () => {
    const renderFrame = vi.fn<() => boolean>().mockReturnValue(true);
    const loop = createInvalidatedRenderLoop(renderFrame);

    loop.request();
    loop.dispose();
    loop.request();
    runAllFrames();

    expect(cancelAnimationFrame).toHaveBeenCalledTimes(1);
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
    expect(renderFrame).not.toHaveBeenCalled();
    expect(frameQueue.size).toBe(0);
  });

  function runNextFrame(time = 16) {
    const nextEntry = frameQueue.entries().next();
    if (nextEntry.done) {
      return;
    }

    const [frameId, callback] = nextEntry.value;
    frameQueue.delete(frameId);
    callback(time);
  }

  function runAllFrames(time = 16) {
    while (frameQueue.size > 0) {
      runNextFrame(time);
    }
  }
});

describe('createInvalidatedRenderLoop while disabled', () => {
  it('drops a frame that fires after the loop was disabled', () => {
    const renderFrame = vi.fn(() => true);
    const requestAnimationFrame = vi.fn<(callback: FrameCallback) => number>(
      () => 7
    );
    window.requestAnimationFrame = requestAnimationFrame;
    window.cancelAnimationFrame = vi.fn();

    const loop = createInvalidatedRenderLoop(renderFrame);

    loop.request();

    const frameCallback = requestAnimationFrame.mock.calls[0]?.[0];

    expect(frameCallback).toBeTypeOf('function');

    loop.setEnabled(false);
    frameCallback?.(0);

    expect(renderFrame).not.toHaveBeenCalled();

    loop.dispose();
  });
});
