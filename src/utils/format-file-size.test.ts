// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  formatFileSize,
  getFileExtension,
  truncateFileName,
} from './format-file-size.ts';

describe('formatFileSize', () => {
  it('formats zero bytes', () => {
    expect(formatFileSize(0)).toBe('0 B');
  });

  it('formats small byte values', () => {
    expect(formatFileSize(512)).toBe('512 B');
  });

  it('formats kilobytes', () => {
    expect(formatFileSize(1024)).toBe('1 KB');
    expect(formatFileSize(1536)).toBe('1.5 KB');
  });

  it('formats megabytes', () => {
    expect(formatFileSize(1048576)).toBe('1 MB');
    expect(formatFileSize(5.2 * 1024 * 1024)).toBe('5.2 MB');
  });

  it('formats gigabytes', () => {
    expect(formatFileSize(1073741824)).toBe('1 GB');
  });

  it('returns 0 B for negative values', () => {
    expect(formatFileSize(-1)).toBe('0 B');
  });

  it('returns 0 B for non-finite values', () => {
    expect(formatFileSize(Infinity)).toBe('0 B');
    expect(formatFileSize(NaN)).toBe('0 B');
  });
});

describe('truncateFileName', () => {
  it('returns the full name when shorter than max', () => {
    expect(truncateFileName('readme.md', 20)).toBe('readme.md');
  });

  it('returns the full name when exactly max length', () => {
    expect(truncateFileName('12345', 5)).toBe('12345');
  });

  it('truncates from the beginning', () => {
    expect(truncateFileName('very-long-file-name.txt', 12)).toBe(
      '…le-name.txt'
    );
  });

  it('preserves the extension when truncating', () => {
    const result = truncateFileName(
      '/deep/path/to/some/important-file.json',
      15
    );
    expect(result).toBe('…tant-file.json');
    expect(result.endsWith('.json')).toBe(true);
  });
});

describe('getFileExtension', () => {
  it('extracts the extension', () => {
    expect(getFileExtension('file.txt')).toBe('txt');
    expect(getFileExtension('image.PNG')).toBe('png');
  });

  it('returns empty string for no extension', () => {
    expect(getFileExtension('Makefile')).toBe('');
  });

  it('returns the last extension for multiple dots', () => {
    expect(getFileExtension('archive.tar.gz')).toBe('gz');
  });

  it('returns empty string for dot-only names', () => {
    expect(getFileExtension('.gitignore')).toBe('');
  });
});

describe('format-file-size locale', () => {
  it('formats for the locale it is given', () => {
    expect(formatFileSize(1536, 'de-DE')).toBe('1,5 KB');
  });
});
