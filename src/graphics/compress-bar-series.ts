export function compressBarSeries(
  bars: readonly number[],
  targetCount: number
): number[] {
  const normalizedTargetCount = Math.max(1, Math.floor(targetCount));
  if (bars.length <= normalizedTargetCount) {
    return [...bars];
  }

  const compressedBars = Array.from({ length: normalizedTargetCount }, () => 0);
  for (let index = 0; index < bars.length; index += 1) {
    const bucketIndex = Math.min(
      normalizedTargetCount - 1,
      Math.floor((index * normalizedTargetCount) / bars.length)
    );
    compressedBars[bucketIndex] =
      (compressedBars[bucketIndex] ?? 0) + (bars[index] ?? 0);
  }

  return compressedBars;
}
