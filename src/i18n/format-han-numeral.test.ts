// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { formatHanNumeral } from './format-han-numeral.ts';

describe('formatHanNumeral', () => {
  it.each([
    [0, '零'],
    [1, '一'],
    [9, '九'],
    [10, '十'],
    [11, '十一'],
    [15, '十五'],
    [20, '二十'],
    [21, '二十一'],
    [100, '一百'],
    [105, '一百零五'],
    [110, '一百一十'],
    [1000, '一千'],
    [1001, '一千零一'],
    [1010, '一千零一十'],
    [9999, '九千九百九十九'],
  ])('spells %i as %s', (value, expected) => {
    expect(formatHanNumeral(value)).toBe(expected);
  });

  it.each([
    [10_000, '一万'],
    [10_001, '一万零一'],
    [100_000, '十万'],
    [110_000, '十一万'],
    [1_000_001, '一百万零一'],
    [1_010_000, '一百零一万'],
    [12_345_678, '一千二百三十四万五千六百七十八'],
    [100_000_000, '一亿'],
    [120_000_000, '一亿二千万'],
  ])('groups %i by ten-thousands as %s', (value, expected) => {
    expect(formatHanNumeral(value)).toBe(expected);
  });

  it('names the largest supported magnitude', () => {
    expect(formatHanNumeral(1_234_567_890_123)).toBe(
      '一兆二千三百四十五亿六千七百八十九万零一百二十三'
    );
  });

  it('marks negatives', () => {
    expect(formatHanNumeral(-15)).toBe('负十五');
    expect(formatHanNumeral(-15, 'traditional')).toBe('負十五');
  });

  it('uses traditional magnitude words', () => {
    expect(formatHanNumeral(120_000_000, 'traditional')).toBe('一億二千萬');
  });

  it('uses financial digits and units', () => {
    expect(formatHanNumeral(1234, 'financial-simplified')).toBe(
      '壹仟贰佰叁拾肆'
    );
    expect(formatHanNumeral(1234, 'financial-traditional')).toBe(
      '壹仟貳佰參拾肆'
    );
  });

  it('keeps the leading 一 in financial forms, where eliding it invites tampering', () => {
    expect(formatHanNumeral(15)).toBe('十五');
    expect(formatHanNumeral(15, 'financial-simplified')).toBe('壹拾伍');
  });

  it('only elides 一十 at the front of the number', () => {
    expect(formatHanNumeral(110)).toBe('一百一十');
    expect(formatHanNumeral(210)).toBe('二百一十');
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, 1.5, -0.5])(
    'returns null for %s',
    (value) => {
      expect(formatHanNumeral(value)).toBeNull();
    }
  );

  it('returns null past the largest nameable magnitude', () => {
    expect(formatHanNumeral(1e16)).toBeNull();
    expect(formatHanNumeral(-1e16)).toBeNull();
  });

  it('is not what Intl produces, which is the reason it exists', () => {
    // `-u-nu-hansfin` is accepted and then ignored: the guarantee this module
    // provides cannot be obtained from Intl.NumberFormat.
    expect(new Intl.NumberFormat('zh-CN-u-nu-hansfin').format(1234)).toBe(
      '1,234'
    );
    expect(formatHanNumeral(1234, 'financial-simplified')).not.toMatch(/\d/);
  });
});
