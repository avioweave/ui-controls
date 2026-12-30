export type InvalidatedRenderLoop = {
  request: () => void;
  setEnabled: (enabled: boolean) => void;
  dispose: () => void;
};

export function createInvalidatedRenderLoop(
  renderFrame: () => boolean | void
): InvalidatedRenderLoop {
  let frameId = 0;
  let isEnabled = true;

  const request = () => {
    if (!isEnabled || frameId !== 0) {
      return;
    }

    frameId = window.requestAnimationFrame(() => {
      frameId = 0;
      if (!isEnabled) {
        return;
      }
      if (renderFrame() === true) {
        request();
      }
    });
  };

  const setEnabled = (enabled: boolean) => {
    isEnabled = enabled;
    if (!enabled && frameId !== 0) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    }
  };

  const dispose = () => {
    isEnabled = false;
    if (frameId !== 0) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    }
  };

  return {
    request,
    setEnabled,
    dispose,
  };
}
