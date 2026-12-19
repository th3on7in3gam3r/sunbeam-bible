import { themes as palettes, type ThemeState } from './Themes';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Cloud,
  CloudCheck,
  Download,
  Home,
  Lock,
  LogOut,
  Monitor,
  Moon,
  Palette,
  Plus,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sprout,
  Star,
  SunMedium,
  Timer,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { getFamilyTalkPrompts } from '../data/familyTalk';
import { MEMORY_VERSES } from '../data/memoryVerses';
import { computeUnlockedStickerIds, STICKER_CATALOG } from '../data/stickers';
import { BIBLE_STORIES, TOTAL_POSSIBLE_STARS } from '../data/stories';
import { checkParentPin, hashPin, isDefaultPin, pinErrorMessage } from '../lib/crypto';
import { playChimeSound } from '../lib/pageSound';
import { getTodayKey, isWithinBedtimeWindow } from '../lib/storage';
import {
  AvatarColor,
  AvatarIcon,
  ChildProfile,
  FamilyState,
  NarrationVoice,
  ParentalControls,
  ReaderPreferences,
} from '../types/bible';
import { AVATAR_COLORS, AVATAR_ICONS, ChildAvatar } from './ChildAvatar';
import { PrintableAward } from './PrintableAward';
import sunArt from '../assets/home/sun.webp';
import heroArt from '../assets/home/hero-banner.webp';
import journeyArt from '../assets/parent/journey.webp';
import landscapeArt from '../assets/parent/landscape.webp';
import sidebarArt from '../assets/parent/sidebar.webp';
import themeCardArt from '../assets/parent/theme-card.webp';
import flowerArt from '../assets/parent/flower.webp';
import thStorybook from '../assets/parent/th-storybook.webp';
import thGarden from '../assets/parent/th-garden.webp';
import thOcean from '../assets/parent/th-ocean.webp';
import thStarry from '../assets/parent/th-starry.webp';
import thWoodland from '../assets/parent/th-woodland.webp';
import thKingdom from '../assets/parent/th-kingdom.webp';
import { getLang, t, useLang } from '../i18n';
import { LanguageSwitch } from './LanguageSwitch';

interface ParentControlsProps {
  theme: ThemeState;
  family: FamilyState;
  user: User | null;
  cloudStatus: 'local' | 'syncing' | 'synced' | 'error';
  cloudError: string | null;
  isAppLockedNow: boolean;
  lockStatusText: string;
  onLockNow: () => void;
  onBackToKids: () => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveControls: (next: ParentalControls) => Promise<void>;
  onUpdateReaderPrefs: (patch: Partial<ReaderPreferences>) => void;
  onSwitchChild: (childId: string) => void;
  onAddChild: (name: string, avatarColor: AvatarColor, avatarIcon: AvatarIcon, dailyLimitMinutes: number) => Promise<void>;
  onUpdateChild: (child: ChildProfile) => Promise<void>;
  onDeleteChild: (childId: string) => Promise<void>;
  onResetTodayTime: () => Promise<void>;
  onResetAllProgress: () => Promise<void>;
}

type Section = 'overview' | 'profiles' | 'screen' | 'themes' | 'progress' | 'awards' | 'account';

const SECTIONS: { id: Section; label: string; Icon: typeof Home }[] = [
  { id: 'overview', label: 'Overview', Icon: Home },
  { id: 'profiles', label: 'Child Profiles', Icon: Users },
  { id: 'screen', label: 'Screen Time', Icon: Clock },
  { id: 'themes', label: 'Themes', Icon: Palette },
  { id: 'progress', label: 'Reading Progress', Icon: BarChart3 },
  { id: 'awards', label: 'Awards & Family', Icon: Trophy },
  { id: 'account', label: 'Account & Security', Icon: ShieldCheck },
];

const MAX_CHILDREN = 6;
const LIMIT_STOPS = [5, 15, 30, 45, 60, 90, 120];
const VOICES: { id: NarrationVoice; label: string }[] = [
  { id: 'Kore', label: 'Warm & Calm Storyteller (Kore)' },
  { id: 'Puck', label: 'Cheerful & Lively Storyteller (Puck)' },
  { id: 'Zephyr', label: 'Gentle & Bright Storyteller (Zephyr)' },
];
const THEMES = [
  { id: 'storybook', name: 'Storybook', art: thStorybook },
  { id: 'garden', name: 'Soft Garden', art: thGarden },
  { id: 'ocean', name: 'Ocean Adventure', art: thOcean },
  { id: 'starry', name: 'Starry Night', art: thStarry },
  { id: 'woodland', name: 'Woodland', art: thWoodland },
  { id: 'kingdom', name: 'Golden Kingdom', art: thKingdom },
];

function getLast7Days(): { key: string; label: string }[] {
  const days: { key: string; label: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const lang = getLang();
    // Browsers have no Luganda day names: Sabbiiti, Bbalaza, Lwakubiri … Lwamukaaga.
    const LG_DAYS = ['Sab', 'Bbal', 'Lw2', 'Lw3', 'Lw4', 'Lw5', 'Lw6'];
    const label = lang === 'lg' ? LG_DAYS[d.getDay()] : d.toLocaleDateString(lang === 'sw' ? 'sw' : 'en-US', { weekday: 'short' });
    days.push({ key, label });
  }
  return days;
}

function formatHour(hour: number): string {
  const period = hour >= 12 && hour < 24 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:00 ${period}`;
}

function nearestStop(value: number): number {
  let best = 0;
  LIMIT_STOPS.forEach((s, i) => {
    if (Math.abs(s - value) < Math.abs(LIMIT_STOPS[best] - value)) best = i;
  });
  return best;
}

function GoogleMark() {
  return (
    <svg className="sbp-g" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z" />
    </svg>
  );
}

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={t(label)} className="sbp-switch" onClick={() => onChange(!on)}>
      <i aria-hidden="true" />
      {on ? t('On') : t('Off')}
    </button>
  );
}

function Swash() {
  return (
    <svg className="sbp-swash" viewBox="0 0 128 10" aria-hidden="true">
      <path d="M2 7 C 30 1, 70 1, 126 5" stroke="#e2a536" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Stars({ earned, total }: { earned: number; total: number }) {
  return (
    <span className="sbp-stars" aria-label={`${earned} of ${total} stars`}>
      {Array.from({ length: total }, (_, i) => (
        <Star key={i} aria-hidden="true" className={i < earned ? '' : 'is-off'} fill={i < earned ? 'currentColor' : 'none'} />
      ))}
    </span>
  );
}

export function ParentControls({
  theme,
  family,
  user,
  cloudStatus,
  cloudError,
  isAppLockedNow,
  lockStatusText,
  onLockNow,
  onBackToKids,
  onSignIn,
  onSignOut,
  onSaveControls,
  onUpdateReaderPrefs,
  onSwitchChild,
  onAddChild,
  onUpdateChild,
  onDeleteChild,
  onResetTodayTime,
  onResetAllProgress,
}: ParentControlsProps) {
  const lang = useLang();
  const [unlocked, setUnlocked] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState('');
  const [section, setSection] = useState<Section>('overview');

  const activeChild = family.children.find((c) => c.id === family.activeChildId) ?? family.children[0];

  // Screen-time form (saved together with "Save settings")
  const [childName, setChildName] = useState(activeChild.name);
  const [dailyLimit, setDailyLimit] = useState(activeChild.dailyLimitMinutes);
  const [bedtimeEnabled, setBedtimeEnabled] = useState(family.controls.bedtimeEnabled);
  const [wakeHour, setWakeHour] = useState(family.controls.wakeHour);
  const [bedtimeHour, setBedtimeHour] = useState(family.controls.bedtimeHour);
  const [narrationVoice, setNarrationVoice] = useState<NarrationVoice>(family.controls.narrationVoice);
  const [saveMessage, setSaveMessage] = useState('');

  const [newPin, setNewPin] = useState('');
  const [pinMessage, setPinMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  const [addingSibling, setAddingSibling] = useState(false);
  const [siblingName, setSiblingName] = useState('');
  const [siblingColor, setSiblingColor] = useState<AvatarColor>('emerald');
  const [siblingIcon, setSiblingIcon] = useState<AvatarIcon>('star');
  const [siblingLimit, setSiblingLimit] = useState(30);

  const [talkStoryId, setTalkStoryId] = useState<string>(BIBLE_STORIES[0].id);
  const [showAllStories, setShowAllStories] = useState(false);
  const [previewBedtime, setPreviewBedtime] = useState(false);

  const [chosen, choose] = useState(theme.name);
  const [allowChoice, allow] = useState(theme.allowed);
  const [themeMessage, report] = useState('');
  const preview = palettes.find(t => t[0] === chosen) ?? palettes[0];
  useEffect(() => {
    choose(theme.name);
    allow(theme.allowed);
    report('');
  }, [theme.key, section, unlocked]);

  // Keep the form in step with whichever child is being viewed.
  useEffect(() => {
    setChildName(activeChild.name);
    setDailyLimit(activeChild.dailyLimitMinutes);
  }, [activeChild.id, activeChild.name, activeChild.dailyLimitMinutes]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    document.querySelector('.sbp-nav.is-active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [section, unlocked]);

  const sound = (kind: 'chime' | 'oops') => {
    if (family.readerPrefs.soundEnabled) playChimeSound(kind);
  };

  const goTo = (s: Section) => setSection(s);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    const result = await checkParentPin(pinEntry, family.controls.parentPinHash);
    setPinEntry('');
    if (result.ok) {
      setUnlocked(true);
      setPinError('');
      setBedtimeEnabled(family.controls.bedtimeEnabled);
      setWakeHour(family.controls.wakeHour);
      setBedtimeHour(family.controls.bedtimeHour);
      setNarrationVoice(family.controls.narrationVoice);
      sound('chime');
    } else {
      setPinError(pinErrorMessage(result, t('Incorrect PIN. Please try again.')));
      sound('oops');
    }
  };

  const saveControls = async (patch: Partial<ParentalControls>) => {
    await onSaveControls({
      childName: family.controls.childName,
      dailyLimitMinutes: family.controls.dailyLimitMinutes,
      bedtimeEnabled: family.controls.bedtimeEnabled,
      wakeHour: family.controls.wakeHour,
      bedtimeHour: family.controls.bedtimeHour,
      parentPinHash: family.controls.parentPinHash,
      narrationVoice: family.controls.narrationVoice,
      ...patch,
    });
  };

  const handleSaveSettings = async (e?: FormEvent) => {
    e?.preventDefault();
    const cleanName = childName.trim().slice(0, 40) || 'Friend';
    const cleanLimit = Math.min(120, Math.max(5, dailyLimit));
    await onUpdateChild({ ...activeChild, name: cleanName, dailyLimitMinutes: cleanLimit });
    await saveControls({
      childName: cleanName,
      dailyLimitMinutes: cleanLimit,
      bedtimeEnabled,
      wakeHour: Math.min(12, Math.max(5, wakeHour)),
      bedtimeHour: Math.min(22, Math.max(17, bedtimeHour)),
      narrationVoice,
    });
    setSaveMessage(t('Settings saved'));
    sound('chime');
    window.setTimeout(() => setSaveMessage(''), 3000);
  };

  const handleUpdatePin = async () => {
    if (newPin.length !== 4) {
      setPinMessage({ ok: false, text: t('Your PIN must be exactly 4 digits.') });
      return;
    }
    const pinHash = await hashPin(newPin);
    if (isDefaultPin(pinHash)) {
      setPinMessage({ ok: false, text: t('Please choose a PIN other than the starting PIN 1234.') });
      return;
    }
    await saveControls({ parentPinHash: pinHash });
    setNewPin('');
    setPinMessage({ ok: true, text: t('PIN updated') });
    sound('chime');
    window.setTimeout(() => setPinMessage(null), 3000);
  };

  const handleCreateSibling = async (e: FormEvent) => {
    e.preventDefault();
    const clean = siblingName.trim().slice(0, 40);
    if (!clean) return;
    await onAddChild(clean, siblingColor, siblingIcon, siblingLimit);
    setSiblingName('');
    setAddingSibling(false);
  };

  const handleExportCsv = () => {
    const header = ['Story Title', 'Testament', 'Bible Reference', 'Status', 'Pages Reached', 'Total Pages', 'Best Quiz Score', 'Quiz Total', 'Quiz Percent', 'Stars Earned'];
    const rows = BIBLE_STORIES.map((story) => {
      const p = family.storyProgress[story.id];
      const status = p?.completed ? 'Completed' : p && p.lastPageIndex > 0 ? 'In Progress' : 'Not Started';
      const pagesReached = p?.completed ? story.pages.length : p ? p.lastPageIndex + 1 : 0;
      const best = p?.bestQuizScore ?? 0;
      const totalQ = story.quiz.length;
      return [
        `"${story.title.replace(/"/g, '""')}"`,
        story.testament,
        `"${story.reference}"`,
        status,
        pagesReached,
        story.pages.length,
        best,
        totalQ,
        `${Math.round((best / totalQ) * 100)}%`,
        p?.starsEarned ?? 0,
      ].join(',');
    });
    const summaryLine = [
      `"Child: ${family.controls.childName.replace(/"/g, '""')}"`,
      `Daily Limit: ${family.controls.dailyLimitMinutes} min`,
      `Allowed Hours: ${family.controls.bedtimeEnabled ? `${formatHour(family.controls.wakeHour)} - ${formatHour(family.controls.bedtimeHour)}` : 'Always Open'}`,
      `Today Used: ${Math.round(family.todayMinutesUsed)} min`,
      `Total Stars: ${family.totalStars}/${TOTAL_POSSIBLE_STARS}`,
      `Memory Verses Solved: ${family.completedVerseIds.length}/${MEMORY_VERSES.length}`,
      `Stickers Unlocked: ${computeUnlockedStickerIds(family.storyProgress, family.completedVerseIds).size}/${STICKER_CATALOG.length}`,
      `Streak: ${family.streakDays} days`,
    ].join(',');
    const blob = new Blob([[summaryLine, '', header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sunbeam-bible-report-${getTodayKey()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // ---------- header (shown locked and unlocked) ----------
  const header = (
    <header className="sbp-header no-print">
      <button type="button" className="sbp-brand" onClick={onBackToKids} aria-label={t('Sunbeam Bible, back to Kids View')}>
        <img src={sunArt} alt="" aria-hidden="true" />
        <span className="sbp-brand-text">Sunbeam Bible</span>
      </button>
      <div className="sbp-header-actions">
        <LanguageSwitch compact />
        <button type="button" className="sbp-btn" onClick={onBackToKids} aria-label={t('Back to Kids View')}>
          <ArrowLeft aria-hidden="true" />
          <span className="sbp-hide-sm">{t('Back to Kids View')}</span>
        </button>
        {unlocked && (
          <button type="button" className="sbp-btn" onClick={() => setUnlocked(false)} aria-label={t('Lock Dashboard')}>
            <Lock aria-hidden="true" />
            <span className="sbp-hide-sm">{t('Lock Dashboard')}</span>
          </button>
        )}
      </div>
    </header>
  );

  if (!unlocked) {
    return (
      <div className="sbp">
        {header}
        <div className="sbp-gate">
          <div className="sbp-card">
            <div className="sbp-gate-icon">
              <Lock aria-hidden="true" />
            </div>
            <h1 style={{ fontSize: 32 }}>{t('Parent Dashboard')}</h1>
            <p className="sbp-sub" style={{ fontSize: 16, lineHeight: 1.5 }}>
              {t('Enter your 4-digit PIN to manage screen time, themes, the storyteller voice and reading progress.')}
            </p>
            <form onSubmit={(e) => void handleUnlock(e)} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label htmlFor="parent-pin-input" className="sr-only">
                {t('4-digit parent PIN')}
              </label>
              <input
                id="parent-pin-input"
                className="sbp-input"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={4}
                value={pinEntry}
                onChange={(e) => setPinEntry(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                autoFocus
              />
              {pinError && <p className="sbp-err">{pinError}</p>}
              <button type="submit" className="sbp-btn sbp-btn-primary sbp-btn-block" style={{ minHeight: 52 }}>
                {t('Unlock Parent Area')}
              </button>
            </form>
            {isDefaultPin(family.controls.parentPinHash) && (
              <p className="sbp-sub">{t('First time here? Use the starting PIN 1234, then choose your own.')}</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------- numbers ----------
  const last7 = getLast7Days();
  const todayKey = getTodayKey();
  const dailyTotals = last7.map((d) => {
    const logged = family.sessions.filter((s) => s.dateKey === d.key).reduce((acc, s) => acc + s.minutes, 0);
    const total = d.key === todayKey ? family.todayMinutesUsed : logged;
    return { ...d, minutes: Math.round(total) };
  });
  const limit = activeChild.dailyLimitMinutes;
  const chartMax = Math.max(limit, ...dailyTotals.map((d) => d.minutes), 10);
  const usedToday = Math.round(family.todayMinutesUsed);
  const minutesLeft = Math.max(0, limit - usedToday);

  const completedCount = BIBLE_STORIES.filter((s) => family.storyProgress[s.id]?.completed).length;
  const attempted = BIBLE_STORIES.filter((s) => (family.storyProgress[s.id]?.bestQuizScore ?? 0) > 0);
  const avgQuizPct = attempted.length
    ? Math.round(
        attempted.reduce((sum, s) => sum + ((family.storyProgress[s.id]?.bestQuizScore ?? 0) / Math.max(1, s.quiz.length)) * 100, 0) /
          attempted.length
      )
    : 0;
  const versesSolved = new Set(family.completedVerseIds).size;
  const firstName = activeChild.name.split(' ')[0] || activeChild.name;
  const defaultPin = isDefaultPin(family.controls.parentPinHash);
  const allowedText = family.controls.bedtimeEnabled
    ? `${formatHour(family.controls.wakeHour).replace(':00', '')}–${formatHour(family.controls.bedtimeHour).replace(':00', '')}`
    : t('Off');

  // ---------- shared pieces ----------
  const childPicker = (extra?: ReactNode) => (
    <div className="sbp-picker">
      <ChildAvatar color={activeChild.avatarColor} icon={activeChild.avatarIcon} size="lg" />
      <strong>{activeChild.name}</strong>
      <ChevronDown aria-hidden="true" width={22} height={22} />
      {extra}
      <select
        aria-label={t('Choose which child to view')}
        value={activeChild.id}
        onChange={(e) => onSwitchChild(e.target.value)}
      >
        {family.children.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </div>
  );

  const pinAlert = defaultPin ? (
    <button type="button" className="sbp-alert" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => goTo('account')}>
      <strong>{t('Please choose your own Parent PIN.')}</strong>{' '}
      {t('The starting PIN 1234 is easy for children to guess. Set a new one under Account & Security.')}
    </button>
  ) : null;

  const statCards = (flip: boolean) => {
    const items = flip
      ? [
          { label: 'stories', value: `${completedCount}/${BIBLE_STORIES.length}`, Icon: BookOpen, color: '#d39a2a' },
          { label: 'best quiz average', value: `${avgQuizPct}%`, Icon: ClipboardCheck, color: '#4f7fb3' },
          { label: 'stars', value: `${family.totalStars}/${TOTAL_POSSIBLE_STARS}`, Icon: Star, color: '#e4a11b', fill: true },
          { label: 'verses', value: `${versesSolved}/${MEMORY_VERSES.length}`, Icon: Sprout, color: '#6a9a4d' },
        ]
      : [
          { label: 'Stories read', value: `${completedCount}/${BIBLE_STORIES.length}`, Icon: BookOpen, color: '#2c4a3a' },
          { label: 'Quiz score', value: `${avgQuizPct}%`, Icon: ClipboardCheck, color: '#2e6847' },
          { label: 'Stars earned', value: `${family.totalStars}/${TOTAL_POSSIBLE_STARS}`, Icon: Star, color: '#e4a11b', fill: true },
          { label: 'Screen time today', value: `${usedToday}/${limit} min`, Icon: Timer, color: '#2e6847' },
        ];
    return (
      <section className="sbp-stats" aria-label={t('Summary')}>
        {items.map(({ label, value, Icon, color, fill }) => (
          <div key={label} className={`sbp-stat ${flip ? 'is-flip' : ''}`}>
            <Icon aria-hidden="true" style={{ color }} fill={fill ? '#f6c544' : 'none'} />
            <div className="sbp-stat-text">
              <span>{t(label)}</span>
              <strong>{value}</strong>
            </div>
          </div>
        ))}
      </section>
    );
  };

  const syncCard = (title: string) => (
    <section className="sbp-card">
      <div className="sbp-card-title">
        <h2>
          {title === 'Save progress across devices' && <Cloud aria-hidden="true" />}
          {t(title)}
        </h2>
      </div>
      <div className="sbp-sync">
        <CloudCheck className="sbp-sync-icon" aria-hidden="true" />
        <div style={{ flex: '1 1 200px', minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 18 }}>
            {user
              ? cloudStatus === 'syncing'
                ? t('Syncing…')
                : cloudStatus === 'error'
                  ? t('Couldn’t sync — check your connection')
                  : t('Synced to your Google account')
              : t('Saved on this device')}
          </p>
          <p className="sbp-sub" style={{ fontSize: 14 }}>
            {user
              ? t('Signed in as {email}', { email: user.email ?? t('Parent account') })
              : t('Sign in to keep reading progress, favorites and settings in sync across your devices.')}
          </p>
          {cloudError && <p className="sbp-err">{cloudError}</p>}
        </div>
        {user ? (
          <button type="button" className="sbp-btn" onClick={() => void onSignOut()}>
            <LogOut aria-hidden="true" /> {t('Sign out')}
          </button>
        ) : (
          <button type="button" className="sbp-btn" onClick={() => void onSignIn()}>
            <GoogleMark /> {t('Sign in with Google')}
          </button>
        )}
      </div>
    </section>
  );

  const securityCard = (
    <section className="sbp-card">
      <div className="sbp-card-title">
        <h2>
          <ShieldCheck aria-hidden="true" /> {t('Parent security')}
        </h2>
      </div>
      <div className="sbp-field-row">
        <label htmlFor="new-pin" className="sbp-label">
          {defaultPin ? t('Choose a parent PIN') : t('Change parent PIN')}
        </label>
        <div className="sbp-row-wrap" style={{ flexWrap: 'nowrap' }}>
          <input
            id="new-pin"
            className="sbp-input"
            style={{ flex: '1 1 90px', minWidth: 0, maxWidth: 200, letterSpacing: '.3em' }}
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            maxLength={4}
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="••••"
          />
          <button type="button" className="sbp-btn sbp-btn-soft" onClick={() => void handleUpdatePin()} disabled={newPin.length === 0}>
            {t('Update PIN')}
          </button>
        </div>
      </div>
      <p className="sbp-sub" style={{ fontSize: 14 }}>
        {t('Use a 4-digit PIN to open the Parent Dashboard and its settings.')}
      </p>
      {defaultPin && <p className="sbp-err">{t('You are still using the starting PIN 1234, which anyone can guess.')}</p>}
      {pinMessage && <p className={pinMessage.ok ? 'sbp-ok' : 'sbp-err'}>{pinMessage.ok && <CheckCircle2 aria-hidden="true" />}{pinMessage.text}</p>}
      <button type="button" className="sbp-btn" style={{ marginTop: 14 }} onClick={() => setUnlocked(false)}>
        <Lock aria-hidden="true" /> {t('Lock dashboard')}
      </button>
    </section>
  );

  const resetCard = (
    <section className="sbp-row-wrap">
      {!confirmResetAll ? (
        <button type="button" className="sbp-btn sbp-btn-danger" onClick={() => setConfirmResetAll(true)}>
          <Trash2 aria-hidden="true" /> {t('Reset reading progress')}
        </button>
      ) : (
        <>
          <span style={{ fontWeight: 700 }}>{t('Clear all of {name}’s stars, stories and badges? This can’t be undone.', { name: firstName })}</span>
          <button
            type="button"
            className="sbp-btn sbp-btn-danger"
            onClick={() => {
              void onResetAllProgress();
              setConfirmResetAll(false);
            }}
          >
            {t('Yes, reset')}
          </button>
          <button type="button" className="sbp-btn" onClick={() => setConfirmResetAll(false)}>
            {t('Cancel')}
          </button>
        </>
      )}
    </section>
  );

  const talk = getFamilyTalkPrompts(talkStoryId);
  const familyTalkCard = (
    <section className="sbp-card no-print">
      <div className="sbp-card-title" style={{ flexWrap: 'wrap', justifyContent: 'flex-start', gap: 16 }}>
        <h2>
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#e2a536" strokeWidth="2" aria-hidden="true">
            <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 20l1.2-4.4A8.4 8.4 0 1 1 21 11.5z" />
          </svg>
          {t('Family Talk Prompts')}
        </h2>
        <select
          className="sbp-select"
          style={{ width: 'auto', minWidth: 240 }}
          value={talkStoryId}
          onChange={(e) => setTalkStoryId(e.target.value)}
          aria-label={t('Choose a story for family talk prompts')}
        >
          {BIBLE_STORIES.map((st) => (
            <option key={st.id} value={st.id}>
              {st.shortTitle} ({st.reference})
            </option>
          ))}
        </select>
      </div>
      {talk && (
        <div className="sbp-talk">
          <ul>
            {talk.tableQuestions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
          <span className="sbp-talk-div" aria-hidden="true" />
          <p className="sbp-activity">
            <Sprout aria-hidden="true" />
            <span>
              <strong>{t('Family Activity:')}</strong> {talk.tinyAction}
            </span>
          </p>
          <img className="sbp-talk-art" src={flowerArt} alt="" aria-hidden="true" />
        </div>
      )}
    </section>
  );

  // ---------- sections ----------
  const overview = (
    <>
      <div className="sbp-head">
        <div>
          <h1>{t('Parent Dashboard')}</h1>
          <p>{t('Guide their faith. Celebrate their growth.')}</p>
        </div>
        <div className="sbp-head-right">
          {childPicker(
            <small>
              {t('{n} of {total} profiles', { n: family.children.length, total: MAX_CHILDREN })}
            </small>
          )}
          {family.children.length < MAX_CHILDREN && (
            <button
              type="button"
              className="sbp-btn sbp-btn-primary"
              style={{ minHeight: 52 }}
              onClick={() => {
                setAddingSibling(true);
                goTo('profiles');
              }}
            >
              <Plus aria-hidden="true" /> {t('Add child')}
            </button>
          )}
        </div>
      </div>
      {pinAlert}

      <section className="sbp-banner">
        <img className="sbp-banner-art" src={journeyArt} alt="" aria-hidden="true" />
        <div className="sbp-banner-copy">
          <h2>{t('{name}’s reading journey', { name: firstName })}</h2>
          <span className={`sbp-dot ${isAppLockedNow ? 'is-locked' : ''}`}>{isAppLockedNow ? t('Kids View is locked') : t('Kids View is open')}</span>
          <div className="sbp-banner-row">
            <big>
              {t('{n} min', { n: minutesLeft })} <span>{t('left today')}</span>
            </big>
            {isAppLockedNow ? (
              <button type="button" className="sbp-btn sbp-btn-goldline" onClick={() => void onResetTodayTime()}>
                <RotateCcw aria-hidden="true" /> Unlock &amp; reset today
              </button>
            ) : (
              <button type="button" className="sbp-btn sbp-btn-goldline" onClick={onLockNow}>
                <Lock aria-hidden="true" /> {t('Lock app now')}
              </button>
            )}
          </div>
        </div>
      </section>

      {statCards(false)}

      <div className="sbp-grid-2">
        <section className="sbp-card">
          <div className="sbp-card-title">
            <h2>{t('Weekly screen time')}</h2>
          </div>
          <div className="sbp-chart">
            <div className="sbp-chart-y" aria-hidden="true">
              {[0, 1 / 3, 2 / 3, 1].map((f) => (
                <span key={f} style={{ bottom: `${f * 100}%` }}>
                  {t('{n} min', { n: Math.round(chartMax * f) })}
                </span>
              ))}
            </div>
            <div className="sbp-chart-plot">
              {[1 / 3, 2 / 3, 1].map((f) => (
                <div key={f} className="sbp-chart-grid" style={{ bottom: `${f * 100}%` }} />
              ))}
              <div className="sbp-chart-limit" style={{ bottom: `${(limit / chartMax) * 100}%` }}>
                <em>{t('Daily limit: {n} min', { n: limit })}</em>
              </div>
              <div className="sbp-chart-bars">
                {dailyTotals.map((d) => (
                  <div key={d.key} className={`sbp-chart-bar ${d.key === todayKey ? 'is-today' : ''}`}>
                    <small>{t('{n} min', { n: d.minutes })}</small>
                    <i style={{ height: `${Math.min(100, (d.minutes / chartMax) * 100) * 0.82}%` }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="sbp-chart-x" aria-hidden="true">
            {dailyTotals.map((d) => (
              <span key={d.key}>{d.key === todayKey ? t('Today') : d.label}</span>
            ))}
          </div>
          <p className="sr-only">
            {t('Minutes used over the last 7 days:')} {dailyTotals.map((d) => `${d.label} ${d.minutes}`).join(', ')}.
          </p>
        </section>

        <section className="sbp-card">
          <div className="sbp-card-title">
            <h2>{t('Today’s controls')}</h2>
            <button type="button" className="sbp-link" onClick={() => goTo('screen')}>
              <Settings aria-hidden="true" width={20} height={20} /> {t('Settings')}
            </button>
          </div>
          <div className="sbp-rows">
            {[
              { Icon: Clock, label: 'Daily limit', value: t('{n} min', { n: limit }) },
              { Icon: CalendarDays, label: 'Allowed hours', value: allowedText },
              { Icon: Moon, label: 'Bedtime mode', value: family.readerPrefs.autoBedtimeEnabled ? t('On') : t('Off') },
            ].map(({ Icon, label, value }) => (
              <button key={label} type="button" className="sbp-row" onClick={() => goTo('screen')}>
                <Icon aria-hidden="true" />
                <span>{t(label)}</span>
                <b>{value}</b>
                <ChevronRight aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="sbp-grid-3">
        <section className="sbp-card">
          <div className="sbp-card-title">
            <h2>{t('Current theme')}</h2>
          </div>
          <div className="sbp-row-wrap" style={{ flexWrap: 'nowrap' }}>
            <img src={theme.name === 'Storybook' ? themeCardArt : theme.image} alt="" aria-hidden="true" style={{ width: '52%', maxWidth: 210, height: 'auto' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <strong style={{ fontSize: 21, fontFamily: '"Sunbeam Fraunces",Georgia,serif' }}>{t(theme.name)}</strong>
              <button type="button" className="sbp-btn" onClick={() => goTo('themes')}>
                {t('Change theme')}
              </button>
            </div>
          </div>
        </section>
        <section className="sbp-card">
          <div className="sbp-card-title">
            <h2>{t('Reading progress')}</h2>
          </div>
          <p style={{ margin: '0 0 12px', fontSize: 20 }}>
            {t('{n} of {total}', { n: completedCount, total: BIBLE_STORIES.length })}
          </p>
          <div className="sbp-progress" role="progressbar" aria-valuemin={0} aria-valuemax={BIBLE_STORIES.length} aria-valuenow={completedCount} aria-label={t('Stories completed')}>
            <i style={{ width: `${(completedCount / BIBLE_STORIES.length) * 100}%` }} />
          </div>
          <button type="button" className="sbp-link" style={{ marginTop: 18, fontSize: 18 }} onClick={() => goTo('progress')}>
            {t('View progress')} <ChevronRight aria-hidden="true" width={20} height={20} />
          </button>
        </section>
        {syncCard('Sync across devices')}
      </div>
    </>
  );

  const profiles = (
    <>
      <div className="sbp-head">
        <div>
          <h1>{t('Child profiles')}</h1>
          <p>{t('Each child has their own stars, stories, quiz scores and daily limit.')}</p>
        </div>
        {family.children.length < MAX_CHILDREN && !addingSibling && (
          <button type="button" className="sbp-btn sbp-btn-primary" style={{ minHeight: 52 }} onClick={() => setAddingSibling(true)}>
            <Plus aria-hidden="true" /> {t('Add child')}
          </button>
        )}
      </div>

      {addingSibling && (
        <form className="sbp-card" onSubmit={(e) => void handleCreateSibling(e)}>
          <div className="sbp-card-title">
            <h2>{t('Add a child')}</h2>
          </div>
          <div className="sbp-two" style={{ marginTop: 0 }}>
            <label>
              {t('Child’s name')}
              <input
                className="sbp-input"
                type="text"
                maxLength={40}
                required
                value={siblingName}
                onChange={(e) => setSiblingName(e.target.value)}
                placeholder={t('e.g. Maya')}
                autoFocus
              />
            </label>
            <label>
              {t('Daily limit: {n} min', { n: siblingLimit })}
              <input
                type="range"
                min={5}
                max={120}
                step={5}
                value={siblingLimit}
                onChange={(e) => setSiblingLimit(Number(e.target.value))}
                style={{ accentColor: '#2e6847', marginTop: 12 }}
              />
            </label>
          </div>
          <p className="sbp-label" style={{ margin: '18px 0 8px', fontSize: 15 }}>
            {t('Color')}
          </p>
          <div className="sbp-swatches">
            {AVATAR_COLORS.map((c) => (
              <button key={c} type="button" className="sbp-colorbtn" aria-pressed={siblingColor === c} onClick={() => setSiblingColor(c)}>
                {c}
              </button>
            ))}
          </div>
          <p className="sbp-label" style={{ margin: '16px 0 8px', fontSize: 15 }}>
            {t('Badge')}
          </p>
          <div className="sbp-swatches">
            {AVATAR_ICONS.map((ic) => (
              <button key={ic} type="button" aria-pressed={siblingIcon === ic} aria-label={`${ic} badge`} onClick={() => setSiblingIcon(ic)}>
                <ChildAvatar color={siblingColor} icon={ic} size="md" />
              </button>
            ))}
          </div>
          <div className="sbp-row-wrap" style={{ marginTop: 20 }}>
            <button type="submit" className="sbp-btn sbp-btn-primary">
              {t('Create profile')}
            </button>
            <button
              type="button"
              className="sbp-btn"
              onClick={() => {
                setAddingSibling(false);
                setSiblingName('');
              }}
            >
              {t('Cancel')}
            </button>
          </div>
        </form>
      )}

      <div className="sbp-profiles">
        {family.children.map((child) => {
          const isActive = child.id === family.activeChildId;
          const done = BIBLE_STORIES.filter((s) => child.storyProgress[s.id]?.completed).length;
          return (
            <article key={child.id} className={`sbp-profile ${isActive ? 'is-active' : ''}`}>
              <div className="sbp-profile-top">
                <ChildAvatar color={child.avatarColor} icon={child.avatarIcon} size="lg" />
                <h3 style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{child.name}</h3>
                {isActive && <span className="sbp-chip">{t('Viewing')}</span>}
              </div>
              <div className="sbp-profile-meta">
                <div>
                  <b>{child.totalStars}</b>
                  <span>{t('stars')}</span>
                </div>
                <div>
                  <b>
                    {done}/{BIBLE_STORIES.length}
                  </b>
                  <span>{t('stories')}</span>
                </div>
                <div>
                  <b>{child.dailyLimitMinutes}</b>
                  <span>{t('min/day')}</span>
                </div>
              </div>
              <div className="sbp-row-wrap">
                {!isActive && (
                  <button type="button" className="sbp-btn sbp-btn-soft" onClick={() => onSwitchChild(child.id)}>
                    {t('View {name}', { name: child.name.split(' ')[0] })}
                  </button>
                )}
                {isActive && (
                  <button type="button" className="sbp-btn sbp-btn-soft" onClick={() => goTo('screen')}>
                    {t('Edit settings')}
                  </button>
                )}
                {family.children.length > 1 &&
                  (confirmRemove === child.id ? (
                    <>
                      <button
                        type="button"
                        className="sbp-btn sbp-btn-danger"
                        onClick={() => {
                          void onDeleteChild(child.id);
                          setConfirmRemove(null);
                        }}
                      >
                        {t('Yes, remove')}
                      </button>
                      <button type="button" className="sbp-btn" onClick={() => setConfirmRemove(null)}>
                        {t('Keep')}
                      </button>
                    </>
                  ) : (
                    <button type="button" className="sbp-btn sbp-btn-danger" aria-label={t('Remove {name}', { name: child.name })} onClick={() => setConfirmRemove(child.id)}>
                      <Trash2 aria-hidden="true" /> {t('Remove')}
                    </button>
                  ))}
              </div>
            </article>
          );
        })}
      </div>
      <p className="sbp-sub">
        {t('{n} of {total} profiles used.', { n: family.children.length, total: MAX_CHILDREN })}
      </p>
    </>
  );

  const stopIndex = nearestStop(dailyLimit);
  const exactStop = LIMIT_STOPS[stopIndex] === dailyLimit;
  const pct = (stopIndex / (LIMIT_STOPS.length - 1)) * 100;
  const screen = (
    <>
      <div className="sbp-head" style={{ justifyContent: 'flex-start', gap: '16px 40px' }}>
        <div>
          <h1>{t('Screen time & access')}</h1>
          <Swash />
        </div>
        <div className="sbp-row-wrap">
          <span className="sbp-label">{t('Child:')}</span>
          {childPicker()}
        </div>
      </div>

      <section className="sbp-strip">
        <div className="sbp-strip-used">
          <Clock aria-hidden="true" />
          <div>
            <b>
              {t('{n} minutes used', { n: usedToday })} <span>/ {t('{n} minute daily limit', { n: limit })}</span>
            </b>
            <div className="sbp-progress" role="progressbar" aria-label={t('Minutes used today')} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={usedToday}>
              <i style={{ width: `${Math.min(100, (usedToday / Math.max(1, limit)) * 100)}%` }} />
            </div>
          </div>
        </div>
        <div className="sbp-strip-item">{t('{n} min remaining', { n: minutesLeft })}</div>
        <div className="sbp-strip-item">
          <Monitor aria-hidden="true" /> {isAppLockedNow ? t('Kids View is locked') : t('Kids View is open')}
        </div>
        <div>
          {isAppLockedNow ? (
            <button type="button" className="sbp-btn sbp-btn-gold" onClick={() => void onResetTodayTime()}>
              <RotateCcw aria-hidden="true" /> Unlock &amp; reset today
            </button>
          ) : (
            <button type="button" className="sbp-btn sbp-btn-gold" onClick={onLockNow}>
              <Lock aria-hidden="true" /> {t('Lock app now')}
            </button>
          )}
        </div>
      </section>
      {isAppLockedNow && (
        <p className="sbp-sub" style={{ marginTop: -8 }}>
          {lockStatusText}
        </p>
      )}

      <div className="sbp-grid-2">
        <form className="sbp-card" onSubmit={(e) => void handleSaveSettings(e)}>
          <div className="sbp-section">
            <div className="sbp-section-head">
              <h2>
                <Clock aria-hidden="true" /> {t('Daily screen-time limit')}
              </h2>
            </div>
            <p className="sbp-sub">{t('Set how long {name} can use Sunbeam Bible each day.', { name: firstName })}</p>
            <div className="sbp-slider" style={{ ['--pct' as string]: `${pct}%` }}>
              <span className="sbp-slider-bubble" style={{ left: `calc(${pct}% + ${16 - pct * 0.32}px)` }}>
                {t('{n} min', { n: dailyLimit })}
              </span>
              <input
                type="range"
                min={0}
                max={LIMIT_STOPS.length - 1}
                step={1}
                value={stopIndex}
                aria-label={t('Daily screen-time limit')}
                aria-valuetext={`${dailyLimit} minutes`}
                onChange={(e) => setDailyLimit(LIMIT_STOPS[Number(e.target.value)])}
              />
            </div>
            <div className="sbp-ticks">
              {LIMIT_STOPS.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  className={exactStop && i === stopIndex ? 'is-on' : ''}
                  style={{ left: `calc(${(i / (LIMIT_STOPS.length - 1)) * 100}% + ${16 - (i / (LIMIT_STOPS.length - 1)) * 32}px)` }}
                  onClick={() => setDailyLimit(s)}
                >
                  {t('{n} min', { n: s })}
                </button>
              ))}
            </div>
          </div>

          <div className="sbp-section">
            <div className="sbp-section-head">
              <h2>
                <CalendarDays aria-hidden="true" /> {t('Allowed hours')}
              </h2>
              <Switch on={bedtimeEnabled} onChange={setBedtimeEnabled} label="Allowed hours" />
            </div>
            <p className="sbp-sub">{t('Choose a daily window when {name} can use Sunbeam Bible.', { name: firstName })}</p>
            <div className="sbp-two">
              <label>
                {t('Start time')}
                <select className="sbp-select" value={wakeHour} disabled={!bedtimeEnabled} onChange={(e) => setWakeHour(Number(e.target.value))}>
                  {[5, 6, 7, 8, 9, 10, 11, 12].map((h) => (
                    <option key={h} value={h}>
                      {formatHour(h)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t('End time')}
                <select className="sbp-select" value={bedtimeHour} disabled={!bedtimeEnabled} onChange={(e) => setBedtimeHour(Number(e.target.value))}>
                  {[17, 18, 19, 20, 21, 22].map((h) => (
                    <option key={h} value={h}>
                      {formatHour(h)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="sbp-section">
            <div className="sbp-section-head">
              <h2>
                <Moon aria-hidden="true" /> {t('Auto bedtime story mode')}
              </h2>
              <Switch
                on={family.readerPrefs.autoBedtimeEnabled}
                onChange={(v) => onUpdateReaderPrefs({ autoBedtimeEnabled: v })}
                label="Auto bedtime story mode"
              />
            </div>
            <p className="sbp-sub">{t('Turns on a warm amber reader and muted sound during bedtime hours.')}</p>
            {family.readerPrefs.autoBedtimeEnabled && (
              <>
                <div className="sbp-two">
                  <label>
                    {t('Dim colors after')}
                    <select
                      className="sbp-select"
                      value={family.readerPrefs.autoBedtimeStartHour}
                      onChange={(e) => onUpdateReaderPrefs({ autoBedtimeStartHour: Number(e.target.value) })}
                    >
                      {[17, 18, 19, 20, 21, 22, 23].map((h) => (
                        <option key={h} value={h}>
                          {formatHour(h)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t('Brighten again at')}
                    <select
                      className="sbp-select"
                      value={family.readerPrefs.autoBedtimeEndHour}
                      onChange={(e) => onUpdateReaderPrefs({ autoBedtimeEndHour: Number(e.target.value) })}
                    >
                      {[4, 5, 6, 7, 8, 9, 10, 11].map((h) => (
                        <option key={h} value={h}>
                          {formatHour(h)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <p className="sbp-note">
                  {isWithinBedtimeWindow(new Date().getHours(), family.readerPrefs.autoBedtimeStartHour, family.readerPrefs.autoBedtimeEndHour)
                    ? t('Bedtime mode is on right now.')
                    : t('Switches on between {start} and {end}.', { start: formatHour(family.readerPrefs.autoBedtimeStartHour), end: formatHour(family.readerPrefs.autoBedtimeEndHour) })}
                </p>
              </>
            )}
          </div>

          <button type="submit" className="sbp-btn sbp-btn-primary sbp-btn-block" style={{ minHeight: 54, fontSize: 18 }}>
            {t('Save settings')}
          </button>
          {saveMessage && (
            <p className="sbp-ok" style={{ marginTop: 10 }}>
              <CheckCircle2 aria-hidden="true" /> {saveMessage}
            </p>
          )}
        </form>

        <div className="sbp-stack">
          <section className="sbp-card">
            <div className="sbp-card-title">
              <h2>
                <BookOpen aria-hidden="true" /> {t('Reading preferences')}
              </h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="sbp-field-row">
                <label htmlFor="child-name-input" className="sbp-label">
                  {t('Child nickname')}
                </label>
                <input id="child-name-input" className="sbp-input" type="text" maxLength={40} value={childName} onChange={(e) => setChildName(e.target.value)} />
              </div>
              <div className="sbp-field-row">
                <label htmlFor="voice-select" className="sbp-label">
                  {t('Storyteller voice')}
                </label>
                <select id="voice-select" className="sbp-select" value={narrationVoice} onChange={(e) => setNarrationVoice(e.target.value as NarrationVoice)}>
                  {VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {t(v.label)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sbp-field-row">
                <span className="sbp-label">{t('Theme')}</span>
                <div className="sbp-row-wrap" style={{ flexWrap: 'nowrap' }}>
                  <img src={theme.image} alt="" aria-hidden="true" style={{ width: 150, height: 64, objectFit: 'cover', borderRadius: 10 }} />
                  <div>
                    <div style={{ fontSize: 17 }}>{t(theme.name)}</div>
                    <button type="button" className="sbp-link" onClick={() => goTo('themes')}>
                      {t('Change theme')}
                    </button>
                  </div>
                </div>
              </div>
              <p className="sbp-sub" style={{ fontSize: 14 }}>
                {t('The nickname and voice are saved with')} <strong>{t('Save settings')}</strong>.
              </p>
            </div>
          </section>
          {securityCard}
          {syncCard('Save progress across devices')}
        </div>
      </div>
    </>
  );

  const previewStories = BIBLE_STORIES.slice(0, 4);
  const themes = (
    <>
      <div className="sbp-head">
        <div>
          <h1>{t('Choose a theme')}</h1>
          <Swash />
          <p>{t('Make {name}’s Bible world feel like home.', { name: firstName })}</p>
        </div>
        {childPicker()}
      </div>

      <div className="sbp-grid-2" style={{ gridTemplateColumns: 'minmax(0,1.15fr) minmax(0,1fr)' }}>
        <div className="sbp-stack">
          <div className="sbp-themes" role="radiogroup" aria-label={t('Themes')}>
            {THEMES.map((th) => {
              const current = th.name === chosen;
              return (
                <button
                  key={th.id}
                  type="button"
                  role="radio"
                  aria-checked={current}
                  className={`sbp-theme ${current ? 'is-current' : ''}`}
                  onClick={() => { choose(th.name); report(''); }}
                >
                  <img src={th.art} alt="" aria-hidden="true" />
                  <span className="sbp-theme-name">
                    <i aria-hidden="true">{current && <Check width={16} height={16} strokeWidth={3} />}</i>
                    {t(th.name)}
                  </span>
                  {th.name === theme.name && <span className="sbp-theme-pill">{t('Current theme')}</span>}
                </button>
              );
            })}
          </div>
          <label className="flex items-center gap-3">
            <input type="checkbox" checked={allowChoice} onChange={e => { allow(e.target.checked); report(''); }} />
            {t('Let {name} choose a theme in Kids View', { name: firstName })}
          </label>
          <button type="button" className="sbp-btn sbp-btn-primary" onClick={() => {
            const stored = theme.save({name:chosen, allowed:allowChoice});
            report(stored ? t('Theme saved on this device.') : t('Applied for this session only. Storage unavailable.'));
          }}>{t('Save theme')}</button>
          <p role="status" className="sbp-sub">{themeMessage || t('Themes are saved for each reader on this device.')}</p>
        </div>

        <section className="sbp-card sbp-preview">
          <h2 style={{ fontSize: 19, fontFamily: '"Sunbeam Nunito",system-ui,sans-serif' }}>
            {t('Live preview:')} <span style={{ fontWeight: 500 }}>{t('{name}’s homepage', { name: firstName })}</span>
          </h2>
          <div className={`sbp-preview-frame ${previewBedtime ? 'is-bedtime' : ''}`} aria-hidden="true">
            <div className="sbp-preview-bar">
              <img src={sunArt} alt="" /> {t('Sunbeam Bible')}
            </div>
            <div className="sbp-preview-hero" style={{ backgroundImage: `url(${chosen === 'Storybook' ? heroArt : preview[1]})` }}>
              <div>
                <strong>{t('Hello, {name}!', { name: firstName })}</strong>
                <span style={{background:preview[2]}}>
                  <BookOpen width={15} height={15} /> {t('Start reading')}
                </span>
              </div>
            </div>
            <div className="sbp-preview-stories">
              <b>{t('Bible Stories')}</b>
              <div>
                {previewStories.map((s) => (
                  <figure key={s.id}>
                    {s.imageUrl ? <img src={s.imageUrl} alt="" /> : <span style={{ display: 'block', height: '100%', background: '#e8e0c8' }} />}
                    <figcaption>{s.shortTitle}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
          <div className="sbp-seg">
            <span>{t('Preview:')}</span>
            <button type="button" aria-pressed={!previewBedtime} onClick={() => setPreviewBedtime(false)}>
              <SunMedium aria-hidden="true" /> {t('Light')}
            </button>
            <button type="button" aria-pressed={previewBedtime} onClick={() => setPreviewBedtime(true)}>
              <Moon aria-hidden="true" /> {t('Bedtime')}
            </button>
          </div>
        </section>
      </div>
    </>
  );

  const shownStories = showAllStories ? BIBLE_STORIES : BIBLE_STORIES.slice(0, 6);
  const storyTable = (
    <section className="sbp-card">
      <div className="sbp-card-title">
        <h2>{t('Story breakdown')}</h2>
      </div>
      <div className="sbp-table-wrap">
        <table className="sbp-table">
          <thead>
            <tr>
              <th>{t('Story')}</th>
              <th>{t('Status')}</th>
              <th className="sbp-hide-phone">{t('Scenes')}</th>
              <th className="sbp-hide-phone">{t('Quiz')}</th>
              <th>{t('Stars')}</th>
            </tr>
          </thead>
          <tbody>
            {shownStories.map((story) => {
              const p = family.storyProgress[story.id];
              const scenes = p?.completed ? story.pages.length : p ? p.lastPageIndex + 1 : 0;
              const status = p?.completed ? 'done' : p && p.lastPageIndex > 0 ? 'going' : 'new';
              return (
                <tr key={story.id}>
                  <td>
                    <span className="sbp-story">
                      {story.imageUrl ? <img src={story.imageUrl} alt="" /> : <span style={{ width: 72, height: 46, borderRadius: 8, background: '#e8e0c8' }} />}
                      {story.shortTitle}
                    </span>
                  </td>
                  <td>
                    <span className={`sbp-status is-${status}`}>
                      {status === 'done' && <Check aria-hidden="true" strokeWidth={3} />}
                      {status === 'done' ? t('Completed') : status === 'going' ? t('In progress') : t('Not started')}
                    </span>
                  </td>
                  <td className="sbp-hide-phone">
                    {scenes}/{story.pages.length}
                  </td>
                  <td className="sbp-hide-phone">
                    {p?.bestQuizScore ?? 0}/{story.quiz.length}
                  </td>
                  <td>
                    <Stars earned={p?.starsEarned ?? 0} total={1 + story.quiz.length} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {BIBLE_STORIES.length > 6 && (
        <button
          type="button"
          className="sbp-btn sbp-btn-soft sbp-btn-block"
          style={{ marginTop: 14, border: 0 }}
          onClick={() => setShowAllStories((v) => !v)}
          aria-expanded={showAllStories}
        >
          {showAllStories ? t('Show fewer stories') : t('View all {n} stories', { n: BIBLE_STORIES.length })} <ArrowRight aria-hidden="true" />
        </button>
      )}
    </section>
  );

  const progress = (
    <>
      <div className="sbp-progress-head">
        <img src={landscapeArt} alt="" aria-hidden="true" />
        <div>
          <h1 style={{ fontSize: 'clamp(30px,3.2vw,44px)' }}>{t('Reading progress & awards')}</h1>
          <div className="sbp-row-wrap">
            {childPicker()}
            <button type="button" className="sbp-btn" onClick={handleExportCsv}>
              <Download aria-hidden="true" /> {t('Export CSV')}
            </button>
          </div>
        </div>
      </div>
      {statCards(true)}
      <div className="sbp-grid-2">
        {storyTable}
        <PrintableAward family={family} />
      </div>
      {familyTalkCard}
      {resetCard}
    </>
  );

  const unlockedStickers = computeUnlockedStickerIds(family.storyProgress, family.completedVerseIds).size;
  const awards = (
    <>
      <div className="sbp-head">
        <div>
          <h1>{t('Awards & family')}</h1>
          <Swash />
          <p>{t('Celebrate {name}’s growth and talk about the stories together.', { name: firstName })}</p>
        </div>
        {childPicker()}
      </div>
      <section className="sbp-stats" aria-label={t('Achievements')}>
        {[
          { label: 'stories read', value: `${completedCount}/${BIBLE_STORIES.length}`, Icon: BookOpen, color: '#d39a2a' },
          { label: 'stars', value: `${family.totalStars}`, Icon: Star, color: '#e4a11b', fill: true },
          { label: 'memory verses', value: `${versesSolved}/${MEMORY_VERSES.length}`, Icon: Sprout, color: '#6a9a4d' },
          { label: 'stickers', value: `${unlockedStickers}/${STICKER_CATALOG.length}`, Icon: Trophy, color: '#c98a1b' },
        ].map(({ label, value, Icon, color, fill }) => (
          <div key={label} className="sbp-stat is-flip">
            <Icon aria-hidden="true" style={{ color }} fill={fill ? '#f6c544' : 'none'} />
            <div className="sbp-stat-text">
              <span>{t(label)}</span>
              <strong>{value}</strong>
            </div>
          </div>
        ))}
      </section>
      <div style={{ maxWidth: 760 }}>
        <PrintableAward family={family} />
      </div>
      {familyTalkCard}
    </>
  );

  const account = (
    <>
      <div className="sbp-head">
        <div>
          <h1>{t('Account & security')}</h1>
          <Swash />
          <p>{t('Your PIN, cloud backup and family data.')}</p>
        </div>
      </div>
      {pinAlert}
      <div className="sbp-grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
        {securityCard}
        {syncCard('Save progress across devices')}
      </div>
      <section className="sbp-card">
        <div className="sbp-card-title">
          <h2>{t('Reading data for {name}', { name: firstName })}</h2>
        </div>
        <p className="sbp-sub" style={{ marginBottom: 14 }}>
          {t('Download a report of every story, quiz and star, or start {name}’s reading journey over.', { name: firstName })}
        </p>
        <div className="sbp-row-wrap">
          <button type="button" className="sbp-btn" onClick={handleExportCsv}>
            <Download aria-hidden="true" /> {t('Export CSV')}
          </button>
        </div>
        <div style={{ marginTop: 16 }}>{resetCard}</div>
      </section>
    </>
  );

  const content: Record<Section, ReactNode> = { overview, profiles, screen, themes, progress, awards, account };

  return (
    <div className="sbp">
      {header}
      <div className="sbp-shell">
        <aside className="sbp-side no-print">
          <nav aria-label={t('Parent sections')}>
            {SECTIONS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={`sbp-nav ${section === id ? 'is-active' : ''}`}
                aria-current={section === id ? 'page' : undefined}
                onClick={() => goTo(id)}
              >
                <Icon aria-hidden="true" />
                {t(label)}
              </button>
            ))}
          </nav>
          {(section === 'screen' || section === 'account') && <img className="sbp-side-art" src={sidebarArt} alt="" aria-hidden="true" />}
        </aside>
        <div className="sbp-main" id="parent-main">
          {content[section]}
        </div>
      </div>
    </div>
  );
}
