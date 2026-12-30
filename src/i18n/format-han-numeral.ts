/**
 * Chinese numerals spelled out, including the financial (大写) forms.
 *
 * `Intl.NumberFormat` cannot produce these. The `hans`, `hansfin`, `hant` and
 * `hantfin` numbering systems are *algorithmic* rather than decimal, and the
 * spec only requires decimal ones, so `-u-nu-hansfin` is silently dropped and
 * Western digits come back. Anything that needs 壹贰叁 — cheques, receipts,
 * contracts, anywhere a digit must not be alterable with a pen stroke — has to
 * spell the value out itself.
 *
 * Magnitude words are grouped by ten-thousands, not thousands: 万 is 10^4 and
 * 亿 is 10^8, so 100,000 reads 十万 ("ten myriad") rather than a hundred
 * thousand.
 */

export type HanNumeralStyle =
  /** Everyday simplified numerals: 一二三, 万/亿. */
  | 'simplified'
  /** Everyday traditional numerals: 一二三, 萬/億. */
  | 'traditional'
  /** Anti-tamper simplified financial numerals: 壹贰叁, 拾佰仟. */
  | 'financial-simplified'
  /** Anti-tamper traditional financial numerals: 壹貳參, 拾佰仟. */
  | 'financial-traditional';

type Charset = {
  digits: readonly string[];
  /** Within-group units for 十, 百, 千. */
  smallUnits: readonly string[];
  /** Group units for 10^4, 10^8, 10^12. */
  groupUnits: readonly string[];
  negative: string;
  /** Financial forms never elide the leading 十. */
  elideLeadingTen: boolean;
};

const CHARSETS: Record<HanNumeralStyle, Charset> = {
  simplified: {
    digits: ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'],
    smallUnits: ['十', '百', '千'],
    groupUnits: ['万', '亿', '兆'],
    negative: '负',
    elideLeadingTen: true,
  },
  traditional: {
    digits: ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'],
    smallUnits: ['十', '百', '千'],
    groupUnits: ['萬', '億', '兆'],
    negative: '負',
    elideLeadingTen: true,
  },
  'financial-simplified': {
    digits: ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'],
    smallUnits: ['拾', '佰', '仟'],
    groupUnits: ['万', '亿', '兆'],
    negative: '负',
    elideLeadingTen: false,
  },
  'financial-traditional': {
    digits: ['零', '壹', '貳', '參', '肆', '伍', '陸', '柒', '捌', '玖'],
    smallUnits: ['拾', '佰', '仟'],
    groupUnits: ['萬', '億', '兆'],
    negative: '負',
    elideLeadingTen: false,
  },
};

/** Above this the ten-thousand grouping runs past the units above, and integer precision is gone anyway. */
const MAX_MAGNITUDE = 1e16;

/**
 * Spell `value` out in Chinese numerals, or return `null` when it cannot be:
 * non-finite, non-integer, or too large to name with 兆 as the top unit.
 * Callers fall back to `formatLocalizedNumber` on `null`.
 */
export function formatHanNumeral(
  value: number,
  style: HanNumeralStyle = 'simplified'
): string | null {
  if (!Number.isFinite(value) || !Number.isInteger(value)) return null;
  if (Math.abs(value) >= MAX_MAGNITUDE) return null;

  const charset = CHARSETS[style];
  if (value === 0) return charset.digits[0]!;

  const sign = value < 0 ? charset.negative : '';
  const groups = splitIntoGroups(Math.abs(value));

  let out = '';
  let pendingZero = false;

  for (let i = groups.length - 1; i >= 0; i -= 1) {
    const group = groups[i]!;
    if (group === 0) {
      // A whole empty group contributes a single 零 only if something follows.
      if (out) pendingZero = true;
      continue;
    }

    // 1,000,001 is 一百万零一: a group under 1000 needs a 零 to mark the gap
    // its missing thousands digit leaves.
    if (out && (pendingZero || group < 1000)) out += charset.digits[0]!;
    pendingZero = false;

    out +=
      formatGroup(group, charset, out === '') +
      (i > 0 ? charset.groupUnits[i - 1]! : '');
  }

  return sign + out;
}

function splitIntoGroups(value: number): number[] {
  const groups: number[] = [];
  let rest = value;
  while (rest > 0) {
    groups.push(rest % 10000);
    rest = Math.floor(rest / 10000);
  }
  return groups;
}

/** Render 1-9999 with 千/百/十 units. `leading` enables the 一十 → 十 elision. */
function formatGroup(
  group: number,
  charset: Charset,
  leading: boolean
): string {
  const digits = [
    Math.floor(group / 1000) % 10,
    Math.floor(group / 100) % 10,
    Math.floor(group / 10) % 10,
    group % 10,
  ];

  let out = '';
  let pendingZero = false;

  for (let i = 0; i < 4; i += 1) {
    const digit = digits[i]!;
    if (digit === 0) {
      // Interior zeros collapse to one 零; trailing zeros produce nothing.
      if (out) pendingZero = true;
      continue;
    }

    if (pendingZero) {
      out += charset.digits[0]!;
      pendingZero = false;
    }

    const unit = i < 3 ? charset.smallUnits[2 - i]! : '';
    // 15 is 十五, not 一十五 — but only at the very front of the number.
    const elide =
      charset.elideLeadingTen &&
      leading &&
      out === '' &&
      i === 2 &&
      digit === 1;
    out += elide ? unit : charset.digits[digit]! + unit;
  }

  return out;
}
