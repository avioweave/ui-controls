import type { AnalysisAssessment } from './analysis-types.ts';

export function getThresholdAssessmentTone(
  value: number | null,
  input: {
    goodMax: number;
    watchMax: number;
    nullTone?: AnalysisAssessment['tone'];
  }
): AnalysisAssessment['tone'] {
  if (value === null) {
    return input.nullTone ?? 'watch';
  }

  if (value <= input.goodMax) {
    return 'good';
  }

  if (value <= input.watchMax) {
    return 'watch';
  }

  return 'bad';
}

export function createThresholdAssessment(input: {
  value: number | null;
  goodMax: number;
  watchMax: number;
  nullSummary: string;
  goodSummary: string;
  watchSummary: string;
  badSummary: string;
  target: string;
  nullTone?: AnalysisAssessment['tone'];
}) {
  const tone = getThresholdAssessmentTone(input.value, {
    goodMax: input.goodMax,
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
