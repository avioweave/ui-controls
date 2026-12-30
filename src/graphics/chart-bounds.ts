import { DEFAULT_CHART_PADDING } from '../internal/chart-drawing.ts';
import type { ChartBounds, ChartPadding } from '../internal/chart-drawing.ts';
export function getChartBounds(
  width: number,
  height: number,
  padding: ChartPadding = DEFAULT_CHART_PADDING
): ChartBounds {
  return {
    chartWidth: width - padding.left - padding.right,
    chartHeight: height - padding.top - padding.bottom,
    padding,
  };
}
