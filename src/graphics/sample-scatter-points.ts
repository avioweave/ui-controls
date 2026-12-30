export function sampleScatterPoints(
  points: readonly { x: number; y: number }[],
  targetCount: number
): { x: number; y: number }[] {
  const normalizedTargetCount = Math.max(1, Math.floor(targetCount));
  if (points.length <= normalizedTargetCount) {
    return [...points];
  }

  return Array.from({ length: normalizedTargetCount }, (_, index) => {
    const point =
      points[
        Math.min(
          points.length - 1,
          Math.floor((index * points.length) / normalizedTargetCount)
        )
      ];

    return point ?? { x: 0, y: 0 };
  });
}

const MAX_SCATTER_POINT_COUNT = 16_384;

const SCATTER_POINT_DENSITY = 0.08;

export function getScatterPointBudget(width: number, height: number) {
  return Math.min(
    MAX_SCATTER_POINT_COUNT,
    Math.floor(width * height * SCATTER_POINT_DENSITY)
  );
}
