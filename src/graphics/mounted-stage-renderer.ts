import * as THREE from 'three';
import { getClampedDevicePixelRatio } from '../utils/options.ts';

export function createMountedStageRenderer(options: {
  mount: HTMLDivElement;
  height: number;
  minWidth?: number;
  rendererOptions?: THREE.WebGLRendererParameters;
  onResize?: (width: number, height: number) => void;
}) {
  const minWidth = options.minWidth ?? options.height;
  const getStageWidth = () =>
    Math.max(minWidth, options.mount.clientWidth || options.height);
  let stageWidth = getStageWidth();
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    ...options.rendererOptions,
  });

  renderer.setPixelRatio(getClampedDevicePixelRatio());
  renderer.setSize(stageWidth, options.height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  options.mount.replaceChildren(renderer.domElement);

  const resize = () => {
    const width = getStageWidth();
    if (width === stageWidth) {
      return;
    }

    stageWidth = width;
    renderer.setSize(width, options.height, false);
    options.onResize?.(width, options.height);
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(options.mount);
  let isDisposed = false;

  return {
    renderer,
    getStageWidth,
    resize,
    resizeObserver,
    dispose() {
      if (isDisposed) {
        return;
      }
      isDisposed = true;
      resizeObserver.disconnect();
      renderer.forceContextLoss();
      renderer.dispose();
      options.mount.replaceChildren();
    },
  } as const;
}
