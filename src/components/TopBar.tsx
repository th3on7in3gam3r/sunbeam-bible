import { BookOpen, Headphones, Heart, Palette, ShieldCheck, Sparkles, Star } from 'lucide-react';
import sunArt from '../assets/home/sun.webp';
import { AppView } from '../types/bible';

interface TopBarProps {
  currentView: AppView;
  bedtimeDim?: boolean;
  onNavigate: (view: AppView) => void;
  onStartReading: () => void;
}

const NAV_ITEMS = [
  { view: 'home', label: 'Stories', Icon: BookOpen },
  { view: 'quizzes', label: 'Quizzes', Icon: Sparkles },
  { view: 'verses', label: 'Verses', Icon: Heart },
  { view: 'stickers', label: 'Stickers', Icon: Star },
  { view: 'coloring', label: 'Color', Icon: Palette },
  { view: 'listen', label: 'Listen', Icon: Headphones },
] as const;

export function TopBar({ currentView, bedtimeDim = false, onNavigate, onStartReading }: TopBarProps) {
  return (
    <header className={`sb-header no-print ${bedtimeDim ? 'sb-header-dark' : ''}`}>
      <div className="sb-header-inner">
        <button type="button" className="sb-brand" onClick={() => onNavigate('home')} aria-label="Sunbeam Bible home">
          <img src={sunArt} alt="" aria-hidden="true" className="sb-brand-mark" />
          <span>Sunbeam<span className="sb-brand-bible"> Bible</span></span>
        </button>
        <nav className="sb-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ view, label, Icon }) => {
            const active = currentView === view || (view === 'home' && currentView === 'reader');
            return (
              <button key={view} type="button" className={`sb-nav-link ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined} onClick={() => onNavigate(view)}>
                <Icon aria-hidden="true" /><span>{label}</span>
              </button>
            );
          })}
        </nav>
        <div className="sb-header-actions">
          <span className="sb-header-divider" aria-hidden="true" />
          <button type="button" className={`sb-parent-link ${currentView === 'parents' ? 'is-active' : ''}`} aria-current={currentView === 'parents' ? 'page' : undefined} onClick={() => onNavigate('parents')}>
            <ShieldCheck aria-hidden="true" /> <span>Parents</span>
          </button>
          {/* The home screen has its own big "Start reading" button. */}
          {currentView !== 'home' && (
            <button type="button" className="sb-btn sb-btn-primary sb-header-read" onClick={onStartReading}>
              Start reading
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
