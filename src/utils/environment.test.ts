// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  getLabEnvironmentLabel,
  isLocalDevelopmentHostname,
} from './environment.ts';

describe('environment helpers', () => {
  it('classifies local development hostnames and environment labels', () => {
    expect(isLocalDevelopmentHostname('localhost')).toBe(true);
    expect(isLocalDevelopmentHostname('127.0.0.1')).toBe(true);
    expect(isLocalDevelopmentHostname('::1')).toBe(true);
    expect(isLocalDevelopmentHostname('foundation.kognabo.com')).toBe(false);
    expect(getLabEnvironmentLabel('localhost')).toBe('Local Dev Lab');
    expect(getLabEnvironmentLabel('foundation.kognabo.com')).toBe(
      'Public Dev Lab'
    );
  });
});
