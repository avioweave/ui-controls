import { GRID_STROKE } from '../internal/chart-drawing.ts';
import type { ChartBounds } from '../internal/chart-drawing.ts';

export function drawHorizontalGridLines(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  chartBounds: ChartBounds,
  lineCount = 4,
  gridStroke?: string
) {
  context.strokeStyle = gridStroke ?? GRID_STROKE;
  context.lineWidth = 1;
  for (let index = 0; index <= lineCount; index += 1) {
    const y =
      chartBounds.padding.top + (chartBounds.chartHeight * index) / lineCount;
    context.beginPath();
    context.moveTo(chartBounds.padding.left, y);
    context.lineTo(width - chartBounds.padding.right, y);
    context.stroke();
  }
}

export function drawGrid(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  chartBounds: ChartBounds,
  divisions = 4,
  gridStroke?: string
) {
  context.strokeStyle = gridStroke ?? GRID_STROKE;
  context.lineWidth = 1;
  for (let index = 0; index <= divisions; index += 1) {
    const x =
      chartBounds.padding.left + (chartBounds.chartWidth * index) / divisions;
    const y =
      chartBounds.padding.top + (chartBounds.chartHeight * index) / divisions;
    context.beginPath();
    context.moveTo(x, chartBounds.padding.top);
    context.lineTo(x, height - chartBounds.padding.bottom);
    context.stroke();
    context.beginPath();
    context.moveTo(chartBounds.padding.left, y);
    context.lineTo(width - chartBounds.padding.right, y);
    context.stroke();
  }
}
