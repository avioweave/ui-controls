import { describe, expect, it } from 'vitest';
import { formatErrorDetails, getErrorSummary } from './error-details.tsx';

describe('formatErrorDetails', () => {
  it('prefers the stack from an Error', () => {
    const error = new Error('boom');
    error.stack = 'Error: boom\n  at somewhere';

    expect(formatErrorDetails(error)).toBe('Error: boom\n  at somewhere');
  });

  it('falls back to name and message when there is no stack', () => {
    const error = new Error('boom');
    // exactOptionalPropertyTypes forbids assigning undefined, so drop the key.
    delete (error as { stack?: string }).stack;

    expect(formatErrorDetails(error)).toBe('Error: boom');
  });

  it('returns strings unchanged', () => {
    expect(formatErrorDetails('plain failure')).toBe('plain failure');
  });

  it('serialises other values as JSON', () => {
    expect(formatErrorDetails({ code: 42 })).toBe('{\n  "code": 42\n}');
  });

  it('falls back to String() when JSON serialisation fails', () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;

    expect(formatErrorDetails(circular)).toBe('[object Object]');
  });
});

describe('getErrorSummary', () => {
  it('uses the Error message when present', () => {
    expect(getErrorSummary(new Error('boom'))).toBe('boom');
  });

  it('uses a non-empty string as-is', () => {
    expect(getErrorSummary('plain failure')).toBe('plain failure');
  });

  it('falls back for empty and unknown values', () => {
    expect(getErrorSummary('')).toBe('The current view failed to render.');
    expect(getErrorSummary(undefined)).toBe(
      'The current view failed to render.'
    );
    expect(getErrorSummary(null, 'Custom fallback')).toBe('Custom fallback');
  });
});
