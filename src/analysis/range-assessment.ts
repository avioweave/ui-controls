import type { AnalysisAssessment } from './analysis-types.ts';

export function getRangeAssessmentTone(
  value: number | null,
  input: {
    goodMin: number;
    goodMax: number;
    watchMin: number;
    watchMax: number;
    nullTone?: AnalysisAssessment['tone'];
  }
): AnalysisAssessment['tone'] {
  if (value === null) {
    return input.nullTone ?? 'watch';
  }

  if (value >= input.goodMin && value <= input.goodMax) {
    return 'good';
  }

  if (value >= input.watchMin && value <= input.watchMax) {
    return 'watch';
  }

  return 'bad';
}

export function createRangeAssessment(input: {
  value: number | null;
  goodMin: number;
  goodMax: number;
  watchMin: number;
  watchMax: number;
  nullSummary: string;
  goodSummary: string;
  watchSummary: string;
  badSummary: string;
  target: string;
  nullTone?: AnalysisAssessment['tone'];
}) {
  const tone = getRangeAssessmentTone(input.value, {
    goodMin: input.goodMin,
    goodMax: input.goodMax,
    watchMin: input.watchMin,
    watchMax: input.watchMax,
    ...(input.nullTone ? { nullTone: input.nullTone } : {}),
  });

  return {
    tone,
    summary:
      input.value === null
        ? input.nullSummary
        : tone === 'good'
          ? input.goodSummary
          : tone === 'watch'
            ? input.watchSummary
            : input.badSummary,
    target: input.target,
  } satisfies AnalysisAssessment;
}
