// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  createRangeAssessment,
  getRangeAssessmentTone,
} from './range-assessment.ts';

describe('getRangeAssessmentTone', () => {
  it('grades a value against its good and watch bands', () => {
    expect(
      getRangeAssessmentTone(0.5, {
        goodMin: 0.45,
        goodMax: 0.55,
        watchMin: 0.4,
        watchMax: 0.6,
      })
    ).toBe('good');
    expect(
      getRangeAssessmentTone(0.58, {
        goodMin: 0.45,
        goodMax: 0.55,
        watchMin: 0.4,
        watchMax: 0.6,
      })
    ).toBe('watch');
    expect(
      getRangeAssessmentTone(0.8, {
        goodMin: 0.45,
        goodMax: 0.55,
        watchMin: 0.4,
        watchMax: 0.6,
      })
    ).toBe('bad');
  });
});

describe('range assessments', () => {
  const rangeInput = {
    goodMin: 0,
    goodMax: 1,
    watchMin: -1,
    watchMax: 2,
    nullSummary: 'No data',
    goodSummary: 'Good',
    watchSummary: 'Watch',
    badSummary: 'Bad',
    target: 'within range',
  };

  it('uses the supplied null tone', () => {
    expect(
      getRangeAssessmentTone(null, {
        goodMin: 0,
        goodMax: 1,
        watchMin: -1,
        watchMax: 2,
        nullTone: 'good',
      })
    ).toBe('good');
  });

  it('picks the summary that matches the tone', () => {
    expect(createRangeAssessment({ ...rangeInput, value: 0.5 })).toEqual({
      tone: 'good',
      summary: 'Good',
      target: 'within range',
    });
    expect(createRangeAssessment({ ...rangeInput, value: 1.5 })).toEqual({
      tone: 'watch',
      summary: 'Watch',
      target: 'within range',
    });
    expect(createRangeAssessment({ ...rangeInput, value: 9 })).toEqual({
      tone: 'bad',
      summary: 'Bad',
      target: 'within range',
    });
    expect(
      createRangeAssessment({ ...rangeInput, value: null, nullTone: 'good' })
    ).toEqual({ tone: 'good', summary: 'No data', target: 'within range' });
  });
});
