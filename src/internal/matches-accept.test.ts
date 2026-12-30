// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { matchesAccept } from './matches-accept.ts';

function makeFile(name: string, type: string): File {
  return new File(['data'], name, { type });
}

describe('matchesAccept', () => {
  it('matches by file extension', () => {
    expect(matchesAccept(makeFile('readme.md', 'text/markdown'), '.md')).toBe(
      true
    );
  });

  it('rejects non-matching extension', () => {
    expect(matchesAccept(makeFile('readme.md', 'text/markdown'), '.txt')).toBe(
      false
    );
  });

  it('matches case-insensitively by extension', () => {
    expect(matchesAccept(makeFile('PHOTO.JPG', 'image/jpeg'), '.jpg')).toBe(
      true
    );
  });

  it('matches wildcard MIME type', () => {
    expect(matchesAccept(makeFile('photo.png', 'image/png'), 'image/*')).toBe(
      true
    );
  });

  it('rejects non-matching wildcard', () => {
    expect(
      matchesAccept(makeFile('doc.pdf', 'application/pdf'), 'image/*')
    ).toBe(false);
  });

  it('matches exact MIME type', () => {
    expect(
      matchesAccept(
        makeFile('data.json', 'application/json'),
        'application/json'
      )
    ).toBe(true);
  });

  it('rejects non-matching exact MIME type', () => {
    expect(
      matchesAccept(makeFile('data.json', 'application/json'), 'text/plain')
    ).toBe(false);
  });

  it('matches against multiple tokens', () => {
    expect(
      matchesAccept(makeFile('doc.pdf', 'application/pdf'), '.json,.pdf')
    ).toBe(true);
  });

  it('returns false when no tokens match', () => {
    expect(
      matchesAccept(makeFile('data.csv', 'text/csv'), '.json,image/*')
    ).toBe(false);
  });
});
