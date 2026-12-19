import { useSyncExternalStore } from 'react';
import { UI } from './ui';

/**
 * Sunbeam Bible speaks English, Luganda and Kiswahili — the same three languages as PLCC ONE.
 *
 * Text in components is written in English and wrapped in t('…'). The English text is the key,
 * so anything not yet translated simply shows in English. Story content (pages, quizzes,
 * memory verses, family talk) is swapped as a whole by the data modules when the language changes.
 */
export type Lang = 'en' | 'lg' | 'sw';
export const LANGS: Lang[] = ['en', 'lg', 'sw'];
export const LANG_NAMES: Record<Lang, string> = { en: 'English', lg: 'Luganda', sw: 'Kiswahili' };
export const LANG_SHORT: Record<Lang, string> = { en: 'EN', lg: 'LG', sw: 'SW' };

const LANG_KEY = 'sunbeam:lang';

function isLang(v: unknown): v is Lang {
  return v === 'en' || v === 'lg' || v === 'sw';
}

/** ?lang=lg link (e.g. from PLCC ONE) → saved choice → phone language → English. */
function startingLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (isLang(fromUrl)) {
      localStorage.setItem(LANG_KEY, fromUrl);
      return fromUrl;
    }
  } catch {
    /* ignore */
  }
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (isLang(saved)) return saved;
  } catch {
    /* private mode */
  }
  const nav = (navigator.languages || [navigator.language]).map((l) => String(l).toLowerCase());
  if (nav.some((l) => l.startsWith('lg'))) return 'lg';
  if (nav.some((l) => l.startsWith('sw'))) return 'sw';
  return 'en';
}

let current: Lang = startingLang();
const listeners = new Set<() => void>();
const contentAppliers: ((lang: Lang) => void)[] = [];

if (typeof document !== 'undefined') document.documentElement.lang = current;

/** Data modules register here so their content follows the chosen language. */
export function onLanguageContent(apply: (lang: Lang) => void) {
  contentAppliers.push(apply);
  apply(current);
}

export function getLang(): Lang {
  return current;
}

export function setLang(next: Lang) {
  if (next === current) return;
  current = next;
  try {
    localStorage.setItem(LANG_KEY, next);
  } catch {
    /* ignore */
  }
  if (typeof document !== 'undefined') document.documentElement.lang = next;
  contentAppliers.forEach((apply) => apply(next));
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Re-renders the calling component when the language changes. */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, () => 'en');
}

/** Translate an English UI phrase. {name}-style placeholders are filled from vars. */
export function t(english: string, vars?: Record<string, string | number>): string {
  const entry = current === 'en' ? undefined : UI[english];
  let out = (entry && entry[current as 'lg' | 'sw']) || english;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(String(v));
  }
  return out;
}

/** Whether read-aloud can speak the current language (no voice speaks Luganda yet). */
export function canReadAloud(lang: Lang = current): boolean {
  return lang !== 'lg';
}

/** BCP-47 tag for speech in the current language. */
export function speechTag(lang: Lang = current): string {
  return lang === 'sw' ? 'sw-KE' : lang === 'lg' ? 'lg-UG' : 'en-US';
}

/** Best device voice for the language, if the phone has one. */
export function pickDeviceVoice(voices: SpeechSynthesisVoice[], lang: Lang = current): SpeechSynthesisVoice | undefined {
  if (lang === 'sw') return voices.find((v) => /^sw/i.test(v.lang));
  return (
    voices.find((v) => /en/i.test(v.lang) && /Samantha|Google US English|Aria|Jenny|Natural/i.test(v.name)) ||
    voices.find((v) => /en-US/i.test(v.lang)) ||
    voices.find((v) => /en/i.test(v.lang))
  );
}

/** Bible book names: English → Luganda Bible / Swahili Union Version. */
const BOOKS: Record<string, { lg: string; sw: string }> = {
  Genesis: { lg: 'Olubereberye', sw: 'Mwanzo' },
  Exodus: { lg: 'Okuva', sw: 'Kutoka' },
  Deuteronomy: { lg: 'Ekyamateeka', sw: 'Kumbukumbu la Torati' },
  Joshua: { lg: 'Yoswa', sw: 'Yoshua' },
  '1 Samuel': { lg: '1 Samwiri', sw: '1 Samweli' },
  Psalm: { lg: 'Zabbuli', sw: 'Zaburi' },
  Psalms: { lg: 'Zabbuli', sw: 'Zaburi' },
  Proverbs: { lg: 'Engero', sw: 'Mithali' },
  Isaiah: { lg: 'Isaaya', sw: 'Isaya' },
  Jeremiah: { lg: 'Yeremiya', sw: 'Yeremia' },
  Daniel: { lg: 'Danyeri', sw: 'Danieli' },
  Jonah: { lg: 'Yona', sw: 'Yona' },
  Matthew: { lg: 'Matayo', sw: 'Mathayo' },
  Mark: { lg: 'Makko', sw: 'Marko' },
  Luke: { lg: 'Lukka', sw: 'Luka' },
  John: { lg: 'Yokaana', sw: 'Yohana' },
  Romans: { lg: 'Abaruumi', sw: 'Warumi' },
  '1 Corinthians': { lg: '1 Abakkolinso', sw: '1 Wakorintho' },
  '2 Corinthians': { lg: '2 Abakkolinso', sw: '2 Wakorintho' },
  Galatians: { lg: 'Abaggalatiya', sw: 'Wagalatia' },
  Ephesians: { lg: 'Abaefeso', sw: 'Waefeso' },
  Philippians: { lg: 'Abafiripi', sw: 'Wafilipi' },
  Colossians: { lg: 'Abakkolosaayi', sw: 'Wakolosai' },
  Hebrews: { lg: 'Abaebbulaniya', sw: 'Waebrania' },
  James: { lg: 'Yakobo', sw: 'Yakobo' },
  '1 John': { lg: '1 Yokaana', sw: '1 Yohana' },
};

/** "Joshua 1:9" → "Yoswa 1:9" in Luganda. Unknown books stay as they are. */
export function localRef(ref: string, lang: Lang = current): string {
  if (lang === 'en') return ref;
  const m = ref.match(/^((?:\d\s)?[A-Za-z]+)(\s.*)?$/);
  if (!m) return ref;
  const book = BOOKS[m[1]];
  return book ? book[lang] + (m[2] ?? '') : ref;
}
