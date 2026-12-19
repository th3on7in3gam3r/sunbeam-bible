import { LANG_NAMES, LANG_SHORT, LANGS, setLang, t, useLang } from '../i18n';

/** English · Luganda · Kiswahili — the same three choices as PLCC ONE. */
export function LanguageSwitch({ compact = false, className = '' }: { compact?: boolean; className?: string }) {
  const lang = useLang();
  return (
    <div role="group" aria-label={t('Language')} className={`sb-lang ${compact ? 'is-compact' : ''} ${className}`}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          aria-label={compact ? LANG_NAMES[l] : undefined}
          title={LANG_NAMES[l]}
          className={lang === l ? 'is-on' : ''}
          onClick={() => setLang(l)}
        >
          {compact ? LANG_SHORT[l] : LANG_NAMES[l]}
        </button>
      ))}
    </div>
  );
}
