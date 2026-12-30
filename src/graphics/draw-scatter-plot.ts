import { resolveChartColors } from '../internal/chart-drawing.ts';
import { getChartBounds } from './chart-bounds.ts';
import { drawGrid } from './draw-grid.ts';
import { fillCanvasBackground } from './fill-canvas-background.ts';
import { prepareCanvas } from './prepare-canvas.ts';

export function drawScatterPlot(
  canvas: HTMLCanvasElement,
  options: {
    width: number;
    height: number;
    points: readonly { x: number; y: number }[];
  }
) {
  const context = prepareCanvas(canvas, options.width, options.height);
  if (!context) {
    return;
  }

  const colors = resolveChartColors(canvas);
  fillCanvasBackground(
    context,
    options.width,
    options.height,
    colors.background
  );
  const chartBounds = getChartBounds(options.width, options.height);
  drawGrid(context, options.width, options.height, chartBounds, 4, colors.grid);

  context.fillStyle = colors.point;
  for (const point of options.points) {
    const x = chartBounds.padding.left + point.x * chartBounds.chartWidth;
    const y =
      options.height -
      chartBounds.padding.bottom -
      point.y * chartBounds.chartHeight;
    context.fillRect(x, y, 2, 2);
  }

  context.strokeStyle = colors.frame;
  context.lineWidth = 1;
  context.strokeRect(
    chartBounds.padding.left,
    chartBounds.padding.top,
    chartBounds.chartWidth,
    chartBounds.chartHeight
  );
}
