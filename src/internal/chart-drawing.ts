// Private palette and geometry shared by the canvas drawing helpers. Kept out
// of a domain folder so these stay off the published surface.

export const CHART_BACKGROUND = '#09101f';
export const GRID_STROKE = 'rgba(232, 238, 252, 0.12)';
export const FRAME_STROKE = 'rgba(232, 238, 252, 0.3)';
export const MARKER_STROKE = '#f7c66a';
export const CHART_POINT_FILL = 'rgba(111, 194, 225, 0.58)';

export type ChartColors = {
  background: string;
  grid: string;
  frame: string;
  marker: string;
  point: string;
};

export function resolveChartColors(element: Element | null): ChartColors {
  const theme =
    typeof element?.closest === 'function'
      ? element.closest('.kglab-theme')
      : null;
  if (!theme) {
    return {
      background: CHART_BACKGROUND,
      grid: GRID_STROKE,
      frame: FRAME_STROKE,
      marker: MARKER_STROKE,
      point: CHART_POINT_FILL,
    };
  }
  const style = getComputedStyle(theme);
  return {
    background:
      style.getPropertyValue('--kglab-color-chart-bg').trim() ||
      CHART_BACKGROUND,
    grid:
      style.getPropertyValue('--kglab-color-chart-grid').trim() || GRID_STROKE,
    frame:
      style.getPropertyValue('--kglab-color-chart-frame').trim() ||
      FRAME_STROKE,
    marker:
      style.getPropertyValue('--kglab-color-chart-marker').trim() ||
      MARKER_STROKE,
    point:
      style.getPropertyValue('--kglab-color-chart-point').trim() ||
      CHART_POINT_FILL,
  };
}

export type ChartPadding = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type ChartBounds = {
  chartWidth: number;
  chartHeight: number;
  padding: ChartPadding;
};

export const DEFAULT_CHART_PADDING: ChartPadding = {
  top: 18,
  right: 18,
  bottom: 26,
  left: 18,
};
