import { resolveChartColors } from '../internal/chart-drawing.ts';
import { drawHorizontalGridLines } from './draw-grid.ts';
import { fillCanvasBackground } from './fill-canvas-background.ts';
import { getChartBounds } from './chart-bounds.ts';
import { prepareCanvas } from './prepare-canvas.ts';

export function drawBarChart(
  canvas: HTMLCanvasElement,
  options: {
    width: number;
    height: number;
    bars: readonly number[];
    maxValue?: number;
    verticalMarkerRatio?: number | null;
    horizontalMarkerValue?: number | null;
    hueStart?: number;
    hueRange?: number;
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
  drawHorizontalGridLines(
    context,
    options.width,
    options.height,
    chartBounds,
    4,
    colors.grid
  );

  const peak =
    options.maxValue ??
    options.bars.reduce((max, value) => Math.max(max, value), 0);
  const normalizedPeak = peak > 0 ? peak : 1;
  const barWidth = chartBounds.chartWidth / Math.max(options.bars.length, 1);
  const hueStart = options.hueStart ?? 198;
  const hueRange = options.hueRange ?? 52;

  options.bars.forEach((value, index) => {
    const barHeight = (value / normalizedPeak) * (chartBounds.chartHeight - 2);
    const x = chartBounds.padding.left + barWidth * index;
    const y = options.height - chartBounds.padding.bottom - barHeight;
    const hue =
      hueStart - (index / Math.max(options.bars.length - 1, 1)) * hueRange;
    context.fillStyle = `hsl(${hue} 72% 62%)`;
    context.fillRect(
      x + 0.5,
      y,
      Math.max(1, barWidth - 1),
      Math.max(0, barHeight)
    );
  });

  if (
    options.horizontalMarkerValue !== null &&
    options.horizontalMarkerValue !== undefined
  ) {
    const y =
      options.height -
      chartBounds.padding.bottom -
      (options.horizontalMarkerValue / normalizedPeak) *
        chartBounds.chartHeight;
    context.strokeStyle = colors.marker;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(chartBounds.padding.left, y);
    context.lineTo(options.width - chartBounds.padding.right, y);
    context.stroke();
  }

  if (
    options.verticalMarkerRatio !== null &&
    options.verticalMarkerRatio !== undefined
  ) {
    const x =
      chartBounds.padding.left +
      Math.max(0, Math.min(1, options.verticalMarkerRatio)) *
        chartBounds.chartWidth;
    context.strokeStyle = colors.marker;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x, chartBounds.padding.top);
    context.lineTo(x, options.height - chartBounds.padding.bottom);
    context.stroke();
  }

  context.strokeStyle = colors.frame;
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(
    chartBounds.padding.left,
    options.height - chartBounds.padding.bottom + 0.5
  );
  context.lineTo(
    options.width - chartBounds.padding.right,
    options.height - chartBounds.padding.bottom + 0.5
  );
  context.stroke();
}
