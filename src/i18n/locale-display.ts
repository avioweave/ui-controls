export type LocaleEntry = {
  tag: string;
  nativeName: string;
  englishName: string;
  emoji?: string;
  svg?: string;
};

function glyph(char: string, color = '#64748b'): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="11" fill="none" stroke="${color}" stroke-width="1.5"/><text x="12" y="16.5" text-anchor="middle" font-size="13" font-family="system-ui,sans-serif" fill="${color}">${char}</text></svg>`;
}

export const KNOWN_LOCALES: Record<string, LocaleEntry> = {
  'en-US': {
    tag: 'en-US',
    nativeName: 'English',
    englishName: 'English',
    emoji: '🇺🇸',
    svg: glyph('A', '#3b82f6'),
  },
  es: {
    tag: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    emoji: '🇪🇸',
    svg: glyph('Ñ', '#dc2626'),
  },
  de: {
    tag: 'de',
    nativeName: 'Deutsch',
    englishName: 'German',
    emoji: '🇩🇪',
    svg: glyph('Ä', '#1e3a5f'),
  },
  ru: {
    tag: 'ru',
    nativeName: 'Русский',
    englishName: 'Russian',
    emoji: '🇷🇺',
    svg: glyph('Я', '#c53030'),
  },
  ja: {
    tag: 'ja',
    nativeName: '日本語',
    englishName: 'Japanese',
    emoji: '🇯🇵',
    svg: glyph('あ', '#b91c1c'),
  },
  fr: {
    tag: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    emoji: '🇫🇷',
    svg: glyph('É', '#1e40af'),
  },
  'zh-CN': {
    tag: 'zh-CN',
    nativeName: '中文',
    englishName: 'Chinese (Simplified)',
    emoji: '🇨🇳',
    svg: glyph('字', '#be123c'),
  },
  hi: {
    tag: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    emoji: '🇮🇳',
    svg: glyph('अ', '#ea580c'),
  },
  ar: {
    tag: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    emoji: '🇸🇦',
    svg: glyph('ع', '#15803d'),
  },
  bn: {
    tag: 'bn',
    nativeName: 'বাংলা',
    englishName: 'Bengali',
    emoji: '🇧🇩',
    svg: glyph('অ', '#047857'),
  },
  pt: {
    tag: 'pt',
    nativeName: 'Português',
    englishName: 'Portuguese',
    emoji: '🇧🇷',
    svg: glyph('Ç', '#15803d'),
  },
  'x-pirate': {
    tag: 'x-pirate',
    nativeName: 'Pirate Speak',
    englishName: 'Pirate (Private Use)',
    emoji: '🏴‍☠️',
    svg: glyph('☠', '#78716c'),
  },
};

export function getLocaleDisplay(tag: string): LocaleEntry {
  return (
    KNOWN_LOCALES[tag] ?? {
      tag,
      nativeName: tag,
      englishName: tag,
    }
  );
}
