// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  createThresholdAssessment,
  getThresholdAssessmentTone,
} from './threshold-assessment.ts';

describe('getThresholdAssessmentTone', () => {
  it('grades a value against its good and watch ceilings', () => {
    expect(
      getThresholdAssessmentTone(0.04, {
        goodMax: 0.05,
        watchMax: 0.1,
      })
    ).toBe('good');
    expect(
      getThresholdAssessmentTone(0.08, {
        goodMax: 0.05,
        watchMax: 0.1,
      })
    ).toBe('watch');
    expect(
      getThresholdAssessmentTone(0.2, {
        goodMax: 0.05,
        watchMax: 0.1,
      })
    ).toBe('bad');
  });
});

describe('threshold assessments', () => {
  const thresholdInput = {
    goodMax: 1,
    watchMax: 2,
    nullSummary: 'No data',
    goodSummary: 'Good',
    watchSummary: 'Watch',
    badSummary: 'Bad',
    target: 'under 1',
  };

  it('uses the supplied null tone, then the watch default', () => {
    expect(
      getThresholdAssessmentTone(null, {
        goodMax: 1,
        watchMax: 2,
        nullTone: 'bad',
      })
    ).toBe('bad');
    expect(getThresholdAssessmentTone(null, { goodMax: 1, watchMax: 2 })).toBe(
      'watch'
    );
  });

  it('picks the summary that matches the tone', () => {
    expect(
      createThresholdAssessment({ ...thresholdInput, value: 0.5 })
    ).toEqual({
      tone: 'good',
      summary: 'Good',
      target: 'under 1',
    });
    expect(
      createThresholdAssessment({ ...thresholdInput, value: 1.5 })
    ).toEqual({
      tone: 'watch',
      summary: 'Watch',
      target: 'under 1',
    });
    expect(createThresholdAssessment({ ...thresholdInput, value: 9 })).toEqual({
      tone: 'bad',
      summary: 'Bad',
      target: 'under 1',
    });
    expect(
      createThresholdAssessment({
        ...thresholdInput,
        value: null,
        nullTone: 'bad',
      })
    ).toEqual({ tone: 'bad', summary: 'No data', target: 'under 1' });
  });
});
