import { CHART_BACKGROUND } from '../internal/chart-drawing.ts';
export function fillCanvasBackground(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  background?: string
) {
  context.fillStyle = background ?? CHART_BACKGROUND;
  context.fillRect(0, 0, width, height);
}
