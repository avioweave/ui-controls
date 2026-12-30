// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRangeAssessment } from './range-assessment.ts';
import { createThresholdAssessment } from './threshold-assessment.ts';

describe('assessment builders', () => {
  it('builds threshold and range assessments', () => {
    expect(
      createThresholdAssessment({
        value: 0.04,
        goodMax: 0.05,
        watchMax: 0.1,
        nullSummary: 'No data',
        goodSummary: 'Healthy',
        watchSummary: 'Watch it',
        badSummary: 'Bad',
        target: 'Stay under 5%',
      })
    ).toEqual({
      tone: 'good',
      summary: 'Healthy',
      target: 'Stay under 5%',
    });

    expect(
      createRangeAssessment({
        value: null,
        goodMin: 0.45,
        goodMax: 0.55,
        watchMin: 0.4,
        watchMax: 0.6,
        nullSummary: 'No data',
        goodSummary: 'Balanced',
        watchSummary: 'Slight drift',
        badSummary: 'Out of range',
        target: 'Stay near 50%',
      })
    ).toEqual({
      tone: 'watch',
      summary: 'No data',
      target: 'Stay near 50%',
    });
  });
});
