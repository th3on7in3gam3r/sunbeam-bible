import { useState, type CSSProperties } from 'react';
import original from '../assets/home/hero-banner-sm.webp';
import garden from '../assets/home/garden.webp';
import ocean from '../assets/home/ocean.webp';
import night from '../assets/home/night.webp';
import forest from '../assets/home/forest.webp';
import castle from '../assets/home/castle.webp';
import { t, useLang } from '../i18n';

export const themes = [
  ['Storybook', original, '#315e48', '#fbf3df'],
  ['Soft Garden', garden, '#8c385c', '#fff1f3'],
  ['Ocean Adventure', ocean, '#095f80', '#e3f7fa'],
  ['Starry Night', night, '#423876', '#ededff'],
  ['Woodland', forest, '#365732', '#edf3df'],
  ['Golden Kingdom', castle, '#80470d', '#fff1ce'],
];
type Choice = { name: string; allowed: boolean };
export function useTheme(uid: string | undefined, child: string) {
  const key = JSON.stringify(['sunbeam.theme.v1', uid ?? null, child]);
  const [changes, setChanges] = useState<Record<string, Choice>>({});
  let saved = changes[key];
  if (!saved) {
    try { saved = JSON.parse(localStorage.getItem(key) || 'null'); } catch { /* private browsing */ }
  }
  const [name, image, accent, tint] = themes.find(t => t[0] === saved?.name) ?? themes[0];
  const allowed = saved?.allowed === true;
  function save(choice: Choice) {
    setChanges(prev => ({...prev, [key]: choice}));
    try { localStorage.setItem(key, JSON.stringify(choice)); return true; }
    catch { return false; }
  }
  const style = { '--accent': accent, '--tint': tint, '--scene': 'url("'+ image +'")' } as CSSProperties;
  return {key, name, allowed, image, style, save};
}
export type ThemeState = ReturnType<typeof useTheme>;

export function Themes({state}: {state: ThemeState}) {
  useLang();
  const [name, select] = useState(state.name);

  const [message, notify] = useState('');
  const preview = themes.find((th) => th[0] === name)!;
  return <section className="theme-panel">
    <div>
      <h2>{t('My themes')}</h2>
      <p>{t('Choose a look for this reader on this device.')}</p>
      <div className="theme-list">
        {themes.map(([label, image]) => <button key={label} aria-pressed={name === label}
          onClick={() => { select(label); notify(''); }}>
          <img src={image} alt="" />{t(label)}
        </button>)}
      </div>
      <button className="portal-action" onClick={() => {
        if (!state.allowed) return;
        notify(state.save({name, allowed: state.allowed}) ? t('Theme saved on this device.') : t('Applied for this session only. Storage unavailable.'));
      }}>{t('Save theme')}</button>
      <p role="status">{message}</p>
    </div>
    <div className="theme-proof" style={{background:preview[3],color:preview[2]}}>
      <img src={preview[1]} alt="" />
      <h2>{t(name)}</h2>
      <p>{t('Your next Bible adventure')}</p>
    </div>
  </section>;
}
