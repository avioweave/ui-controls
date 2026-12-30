import { bench, describe } from 'vitest';
import {
  sampleScatterPoints,
  getScatterPointBudget,
} from './sample-scatter-points.ts';
import { compressBarSeries } from './compress-bar-series.ts';
import {
  normalizeBarChartRendererInput,
  normalizeScatterPlotRendererInput,
} from './normalize-chart-input.ts';
import { getChartBounds } from './chart-bounds.ts';

const LARGE_POINT_COUNT = 100_000;
const LARGE_BAR_COUNT = 50_000;

const largePoints = Array.from({ length: LARGE_POINT_COUNT }, () => ({
  x: Math.random() * 1000,
  y: Math.random() * 1000,
}));

const largeBars = Array.from(
  { length: LARGE_BAR_COUNT },
  () => Math.random() * 100
);

describe('sampleScatterPoints', () => {
  bench('100k points → 1000', () => {
    sampleScatterPoints(largePoints, 1000);
  });

  bench('100k points → 16384', () => {
    sampleScatterPoints(largePoints, 16_384);
  });

  bench('1000 points → 500', () => {
    sampleScatterPoints(largePoints.slice(0, 1000), 500);
  });
});

describe('compressBarSeries', () => {
  bench('50k bars → 800', () => {
    compressBarSeries(largeBars, 800);
  });

  bench('50k bars → 200', () => {
    compressBarSeries(largeBars, 200);
  });

  bench('1000 bars → 400', () => {
    compressBarSeries(largeBars.slice(0, 1000), 400);
  });
});

describe('normalizeBarChartRendererInput', () => {
  const input = { width: 800, height: 400, bars: largeBars };

  bench('50k bars at 800px width', () => {
    normalizeBarChartRendererInput(input);
  });
});

describe('normalizeScatterPlotRendererInput', () => {
  const input = { width: 800, height: 600, points: largePoints };

  bench('100k points at 800×600', () => {
    normalizeScatterPlotRendererInput(input);
  });
});

describe('getChartBounds', () => {
  bench('compute bounds', () => {
    getChartBounds(800, 600);
  });

  bench('compute bounds with custom padding', () => {
    getChartBounds(800, 600, { top: 10, right: 20, bottom: 30, left: 40 });
  });
});

describe('getScatterPointBudget', () => {
  bench('compute budget', () => {
    getScatterPointBudget(800, 600);
  });
});
