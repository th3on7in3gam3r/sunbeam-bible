import { Themes, type ThemeState } from './Themes';
import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Cloud,
  Download,
  Lock,
  LogOut,
  MessageCircleHeart,
  Plus,
  RotateCcw,
  ShieldCheck,
  Star,
  Trash2,
  TrendingUp,
  Unlock,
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

interface ParentControlsProps {
  theme: ThemeState;
  family: FamilyState;
  user: User | null;
  cloudStatus: 'local' | 'syncing' | 'synced' | 'error';
  cloudError: string | null;
  isAppLockedNow: boolean;
  lockStatusText: string;
  onLockNow: () => void;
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

function getLast7Days(): { key: string; label: string }[] {
  const days: { key: string; label: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    days.push({
      key: `${y}-${m}-${day}`,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
    });
  }
  return days;
}

function formatHour(hour: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:00 ${period}`;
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
  const tabs = ['Overview', 'Child profiles', 'Screen time & PIN', 'My themes', 'Reading progress', 'Awards & family', 'Account'];
  const [tab, show] = useState('Overview');
  const [unlocked, setUnlocked] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState('');

  const [childName, setChildName] = useState(family.controls.childName);
  const [dailyLimit, setDailyLimit] = useState(family.controls.dailyLimitMinutes);
  const [bedtimeEnabled, setBedtimeEnabled] = useState(family.controls.bedtimeEnabled);
  const [wakeHour, setWakeHour] = useState(family.controls.wakeHour);
  const [bedtimeHour, setBedtimeHour] = useState(family.controls.bedtimeHour);
  const [narrationVoice, setNarrationVoice] = useState<NarrationVoice>(
    family.controls.narrationVoice
  );
  const [newPin, setNewPin] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  // Add sibling form state
  const [addingSibling, setAddingSibling] = useState(false);
  const [siblingName, setSiblingName] = useState('');
  const [siblingColor, setSiblingColor] = useState<AvatarColor>('emerald');
  const [siblingIcon, setSiblingIcon] = useState<AvatarIcon>('star');
  const [siblingLimit, setSiblingLimit] = useState(30);
  const [talkStoryId, setTalkStoryId] = useState<string>(BIBLE_STORIES[0].id);

  const activeChild = family.children.find((c) => c.id === family.activeChildId) ?? family.children[0];

  useEffect(() => {
    setChildName(activeChild.name);
    setDailyLimit(activeChild.dailyLimitMinutes);
    setNewPin('');
    setConfirmResetAll(false);
  }, [activeChild.id, activeChild.name, activeChild.dailyLimitMinutes]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await checkParentPin(pinEntry, family.controls.parentPinHash);
    setPinEntry('');
    if (result.ok) {
      setUnlocked(true);
      setPinError('');
      setChildName(activeChild.name);
      setDailyLimit(activeChild.dailyLimitMinutes);
      setBedtimeEnabled(family.controls.bedtimeEnabled);
      setWakeHour(family.controls.wakeHour);
      setBedtimeHour(family.controls.bedtimeHour);
      setNarrationVoice(family.controls.narrationVoice);
      if (family.readerPrefs.soundEnabled) playChimeSound('chime');
    } else {
      setPinError(pinErrorMessage(result, 'Incorrect PIN. Please try again.'));
      if (family.readerPrefs.soundEnabled) playChimeSound('oops');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    let pinHash = family.controls.parentPinHash;
    if (newPin.length > 0) {
      if (newPin.length !== 4) {
        setSaveMessage('New PIN must be exactly 4 digits.');
        return;
      }
      pinHash = await hashPin(newPin);
      if (isDefaultPin(pinHash)) {
        setSaveMessage('Please choose a PIN other than the starting PIN 1234.');
        return;
      }
    }

    const cleanName = childName.trim().slice(0, 40) || 'Friend';
    const cleanLimit = Math.min(120, Math.max(5, dailyLimit));

    await onUpdateChild({
      ...activeChild,
      name: cleanName,
      dailyLimitMinutes: cleanLimit,
    });

    await onSaveControls({
      childName: cleanName,
      dailyLimitMinutes: cleanLimit,
      bedtimeEnabled,
      wakeHour: Math.min(12, Math.max(5, wakeHour)),
      bedtimeHour: Math.min(22, Math.max(17, bedtimeHour)),
      parentPinHash: pinHash,
      narrationVoice,
    });
    setNewPin('');
    setSaveMessage('Settings saved.');
    if (family.readerPrefs.soundEnabled) playChimeSound('chime');
    window.setTimeout(() => setSaveMessage(''), 3000);
  };

  const handleCreateSibling = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = siblingName.trim().slice(0, 40);
    if (!clean) return;
    await onAddChild(clean, siblingColor, siblingIcon, siblingLimit);
    setSiblingName('');
    setAddingSibling(false);
  };

  const handleExportCsv = () => {
    const header = [
      'Story Title',
      'Testament',
      'Bible Reference',
      'Status',
      'Pages Reached',
      'Total Pages',
      'Best Quiz Score',
      'Quiz Total',
      'Quiz Percent',
      'Stars Earned',
    ];
    const rows = BIBLE_STORIES.map((story) => {
      const p = family.storyProgress[story.id];
      const status = p?.completed ? 'Completed' : p && p.lastPageIndex > 0 ? 'In Progress' : 'Not Started';
      const pagesReached = p?.completed ? story.pages.length : p ? p.lastPageIndex + 1 : 0;
      const best = p?.bestQuizScore ?? 0;
      const totalQ = story.quiz.length;
      const pct = Math.round((best / totalQ) * 100);
      const stars = p?.starsEarned ?? 0;
      return [
        `"${story.title.replace(/"/g, '""')}"`,
        story.testament,
        `"${story.reference}"`,
        status,
        pagesReached,
        story.pages.length,
        best,
        totalQ,
        `${pct}%`,
        stars,
      ].join(',');
    });

    const unlockedStickersCsv = computeUnlockedStickerIds(
      family.storyProgress,
      family.completedVerseIds
    ).size;

    const summaryLine = [
      `"Child: ${family.controls.childName.replace(/"/g, '""')}"`,
      `Daily Limit: ${family.controls.dailyLimitMinutes} min`,
      `Allowed Hours: ${bedtimeEnabled ? `${formatHour(wakeHour)} - ${formatHour(bedtimeHour)}` : 'Always Open'}`,
      `Today Used: ${Math.round(family.todayMinutesUsed)} min`,
      `Total Stars: ${family.totalStars}/${TOTAL_POSSIBLE_STARS}`,
      `Memory Verses Solved: ${family.completedVerseIds.length}/${MEMORY_VERSES.length}`,
      `Stickers Unlocked: ${unlockedStickersCsv}/${STICKER_CATALOG.length}`,
      `Streak: ${family.streakDays} days`,
    ].join(',');

    const csvContent = [summaryLine, '', header.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sunbeam-bible-report-${getTodayKey()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-sky-50 text-emerald-800 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Parent Controls
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Enter your 4-digit PIN to manage screen time limits, allowed reading hours, storyteller voice, and progress reports.
            </p>
          </div>
          <form onSubmit={handleUnlock} className="space-y-4">
            <label htmlFor="parent-pin-input" className="sr-only">
              4-digit parent PIN
            </label>
            <input
              id="parent-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinEntry}
              onChange={(e) => setPinEntry(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="••••"
              className="w-full px-4 py-3.5 rounded-xl border border-slate-300 text-center text-2xl tracking-[0.4em] tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500"
              autoFocus
            />
            {pinError && <p className="text-sm text-orange-700">{pinError}</p>}
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-emerald-800 text-white font-semibold text-sm hover:bg-emerald-900 transition-colors cursor-pointer min-h-[46px]"
            >
              Unlock Parent Area
            </button>
          </form>
          {isDefaultPin(family.controls.parentPinHash) && (
            <p className="text-xs text-slate-500">First time here? Use the starting PIN 1234, then choose your own.</p>
          )}
        </div>
      </div>
    );
  }

  const last7 = getLast7Days();
  const todayKey = getTodayKey();
  const dailyTotals = last7.map((d) => {
    const logged = family.sessions
      .filter((s) => s.dateKey === d.key)
      .reduce((acc, s) => acc + s.minutes, 0);
    const total = d.key === todayKey ? family.todayMinutesUsed : logged;
    return { ...d, minutes: Math.round(total) };
  });
  const maxBar = Math.max(family.controls.dailyLimitMinutes, ...dailyTotals.map((d) => d.minutes), 10);

  const completedCount = BIBLE_STORIES.filter((s) => family.storyProgress[s.id]?.completed).length;
  const attemptedQuizzes = BIBLE_STORIES.filter(
    (s) => (family.storyProgress[s.id]?.bestQuizScore ?? 0) > 0
  );
  const avgQuizPct =
    attemptedQuizzes.length > 0
      ? Math.round(
          attemptedQuizzes.reduce(
            (sum, s) =>
              sum +
              ((family.storyProgress[s.id]?.bestQuizScore ?? 0) / Math.max(1, s.quiz.length)) * 100,
            0
          ) / attemptedQuizzes.length
        )
      : 0;

  const completedQuizzesCount = BIBLE_STORIES.filter(
    (s) => (family.storyProgress[s.id]?.bestQuizScore ?? 0) > 0
  ).length;
  const solvedVersesCount = family.completedVerseIds.length;
  const unlockedStickerCount = computeUnlockedStickerIds(
    family.storyProgress,
    family.completedVerseIds
  ).size;

  const weekChart = (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Last 7 Days Screen Time
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Daily limit: {family.controls.dailyLimitMinutes} min · Used today: {Math.round(family.todayMinutesUsed)} min
          </p>
        </div>
        <button
          type="button"
          onClick={() => void onResetTodayTime()}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Today
        </button>
      </div>
      <div className="relative">
        {/* Daily Limit Reference Line */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 border-t border-dashed border-orange-400 pointer-events-none"
          style={{
            bottom: `${Math.min(92, Math.max(12, Math.round((family.controls.dailyLimitMinutes / maxBar) * 100)))}%`,
          }}
        />
        <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
          {dailyTotals.map((day) => {
            const heightPct = Math.max(6, Math.round((day.minutes / maxBar) * 100));
            const isToday = day.key === todayKey;
            return (
              <div key={day.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[11px] font-semibold text-slate-600 tabular-nums">
                  {day.minutes}m
                </span>
                <div className="w-full max-w-[34px] flex-1 flex items-end">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-300 ${
                      isToday ? 'bg-emerald-800' : 'bg-sky-200'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-slate-500">{day.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="portal max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-5">
      <div className="portal-head no-print">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Parent Portal
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Managing reading and screen time for {family.controls.childName}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer min-h-[42px] whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-emerald-800" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onLockNow}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-sm font-semibold hover:bg-amber-400 transition-colors cursor-pointer min-h-[42px] whitespace-nowrap"
          >
            <Lock className="w-4 h-4" />
            Lock App Now
          </button>
          <button
            type="button"
            onClick={() => { show("Overview"); setUnlocked(false); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 transition-colors cursor-pointer min-h-[42px] whitespace-nowrap"
          >
            <Unlock className="w-4 h-4" />
            Lock Dashboard
          </button>
        </div>
      </div>

      <nav className="portal-tabs no-print" aria-label="Parent tools">
        {tabs.map(t => <button key={t} aria-pressed={t === tab} onClick={() => show(t)}>{t}</button>)}
      </nav>

      {isDefaultPin(family.controls.parentPinHash) && (
        <a
          href="#new-pin" onClick={event => {
            event.preventDefault();
            show('Screen time & PIN');
            requestAnimationFrame(() => document.getElementById('new-pin')?.focus());
          }}
          className="block rounded-2xl border border-orange-200 bg-orange-50 p-5 text-sm text-orange-950 hover:bg-orange-100"
        >
          <strong className="font-semibold">Please choose your own Parent PIN.</strong> The starting PIN 1234 is easy for children to guess. Set a new one under Screen time & PIN.
        </a>
      )}

      {tab === 'Overview' && <>
      {/* Live Automatic App Lock Status Banner */}
      <section
        className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isAppLockedNow
            ? 'bg-orange-50 border-orange-200 text-orange-950'
            : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
        }`}
      >
        <div className="flex items-start gap-3">
          <ShieldCheck
            className={`w-5 h-5 shrink-0 mt-0.5 ${
              isAppLockedNow ? 'text-orange-600' : 'text-emerald-600'
            }`}
          />
          <div>
            <p className="font-display font-bold text-base">
              {isAppLockedNow ? 'Kid View Is Currently Locked' : 'Kid View Is Open & Monitored'}
            </p>
            <p className="text-xs sm:text-sm opacity-90 mt-0.5 tabular-nums">
              {lockStatusText} · Completed quizzes: {completedQuizzesCount}/{BIBLE_STORIES.length} · Memory verses: {solvedVersesCount}/{MEMORY_VERSES.length} · Stickers: {unlockedStickerCount}/{STICKER_CATALOG.length}
            </p>
          </div>
        </div>
        {isAppLockedNow && (
          <button
            type="button"
            onClick={() => void onResetTodayTime()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-orange-300 text-orange-900 text-xs font-semibold hover:bg-orange-100 transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Unlock & Reset Today
          </button>
        )}
      </section>
      </>}

      {tab === 'Overview' && <>
      {/* Report Summary KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Progress report summary">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Completed Stories</p>
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {completedCount}/{BIBLE_STORIES.length}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-sky-50 text-emerald-800 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Avg Quiz Score</p>
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {avgQuizPct}%
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
            <Star className="w-5 h-5 fill-amber-400" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Stars</p>
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {family.totalStars}/{TOTAL_POSSIBLE_STARS}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Used Today</p>
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {Math.round(family.todayMinutesUsed)}/{family.controls.dailyLimitMinutes}m
            </p>
          </div>
        </div>
      </section>
      </>}

      {tab === 'Overview' && <div className="portal-overview">
        {weekChart}
        <div className="portal-preview">
          <h2>{activeChild.name}’s theme</h2>
          <button onClick={() => show('My themes')}><span style={{backgroundImage:'url('+theme.image+')'}} />{theme.name} · Change theme →</button>
        </div>
      </div>}
      {tab === 'My themes' && <Themes key={theme.key} state={theme} parent />}

      {tab === 'Child profiles' && <>
      {/* Sibling Child Profiles Manager */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Child Profiles ({family.children.length}/6)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Each child has their own stars, completed stories, quiz scores, and daily screen-time limit.
            </p>
          </div>
          {family.children.length < 6 && !addingSibling && (
            <button
              type="button"
              onClick={() => setAddingSibling(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 transition-colors cursor-pointer min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              Add Child
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {family.children.map((child) => {
            const isActive = child.id === family.activeChildId;
            const childCompleted = BIBLE_STORIES.filter(
              (s) => child.storyProgress[s.id]?.completed
            ).length;
            return (
              <div
                key={child.id}
                className={`rounded-2xl border p-4 flex items-center justify-between gap-3 transition-colors ${
                  isActive ? 'bg-sky-50/70 border-sky-400' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSwitchChild(child.id);
                    setChildName(child.name);
                    setDailyLimit(child.dailyLimitMinutes);
                  }}
                  className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                >
                  <ChildAvatar color={child.avatarColor} icon={child.avatarIcon} size="md" />
                  <div className="min-w-0">
                    <p className="font-display font-bold text-slate-900 truncate">
                      {child.name} {isActive && <span className="text-xs font-semibold text-sky-700">· Viewing</span>}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {child.totalStars} stars · {childCompleted}/{BIBLE_STORIES.length} read · {child.dailyLimitMinutes}m/day
                    </p>
                  </div>
                </button>
                {family.children.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove ${child.name}`}
                    onClick={() => void onDeleteChild(child.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-orange-700 hover:bg-orange-50 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {addingSibling && (
          <form
            onSubmit={(e) => void handleCreateSibling(e)}
            className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="sibling-name" className="block text-xs font-semibold text-slate-700">
                  Child Name
                </label>
                <input
                  id="sibling-name"
                  type="text"
                  maxLength={40}
                  required
                  value={siblingName}
                  onChange={(e) => setSiblingName(e.target.value)}
                  placeholder="e.g. Maya"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="sibling-limit" className="block text-xs font-semibold text-slate-700">
                  Daily Limit ({siblingLimit} min/day)
                </label>
                <input
                  id="sibling-limit"
                  type="range"
                  min={5}
                  max={120}
                  step={5}
                  value={siblingLimit}
                  onChange={(e) => setSiblingLimit(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer mt-2"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">Color:</span>
                {AVATAR_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSiblingColor(c)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border capitalize cursor-pointer ${
                      siblingColor === c
                        ? 'bg-emerald-800 text-white border-sky-600'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">Badge:</span>
                {AVATAR_ICONS.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setSiblingIcon(ic)}
                    className={`p-1 rounded-xl border cursor-pointer ${
                      siblingIcon === ic ? 'border-sky-600 ring-2 ring-sky-200' : 'border-slate-200'
                    }`}
                  >
                    <ChildAvatar color={siblingColor} icon={ic} size="sm" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                Create Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddingSibling(false);
                  setSiblingName('');
                }}
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>
      </>}

      {tab === 'Account' && <>
      {/* Cloud Sync Account Card */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-sky-50 text-emerald-800 flex items-center justify-center shrink-0">
            <Cloud className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {user ? 'Cloud Sync Active' : 'Save Progress Across Devices'}
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              {user
                ? `Signed in as ${user.email ?? 'Parent Account'} · Status: ${
                    cloudStatus === 'syncing'
                      ? 'Syncing'
                      : cloudStatus === 'error'
                        ? 'Check connection'
                        : 'Saved'
                  }`
                : 'Currently saved on this device. Sign in with Google to back up reading progress and screen-time limits.'}
            </p>
            {cloudError && <p className="text-xs text-orange-700 mt-1">{cloudError}</p>}
          </div>
        </div>

        {user ? (
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void onSignIn()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
          >
            <ShieldCheck className="w-4 h-4" />
            Sign In with Google
          </button>
        )}
      </section>
      </>}

      {tab === 'Screen time & PIN' && <div className="portal-settings">
        {/* Controls Form */}
        <form
          onSubmit={(e) => void handleSave(e)}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6"
        >
          <h2 className="font-display text-xl font-bold text-slate-900">
            Screen Time & Access Schedule
          </h2>

          <div className="space-y-2">
            <label htmlFor="child-name-input" className="block text-sm font-semibold text-slate-800">
              Child’s Name or Nickname
            </label>
            <input
              id="child-name-input"
              type="text"
              maxLength={40}
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="daily-limit-slider" className="font-semibold text-slate-800">
                Daily Screen-Time Limit
              </label>
              <span className="font-bold text-sky-700 tabular-nums">{dailyLimit} min / day</span>
            </div>
            <input
              id="daily-limit-slider"
              type="range"
              min={5}
              max={120}
              step={5}
              value={dailyLimit}
              onChange={(e) => setDailyLimit(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-500 tabular-nums">
              <span>5 min</span>
              <span>30 min</span>
              <span>60 min</span>
              <span>120 min</span>
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-slate-800">Allowed Hours Window</p>
                <p className="text-xs text-slate-500">
                  Lock the app before morning open time and after evening close time.
                </p>
              </div>
              <input
                type="checkbox"
                checked={bedtimeEnabled}
                onChange={(e) => setBedtimeEnabled(e.target.checked)}
                className="w-5 h-5 accent-sky-600 cursor-pointer"
              />
            </label>

            {bedtimeEnabled && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <label htmlFor="wake-hour" className="block text-xs font-semibold text-slate-700">
                    Open at
                  </label>
                  <select
                    id="wake-hour"
                    value={wakeHour}
                    onChange={(e) => setWakeHour(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    {[5, 6, 7, 8, 9, 10, 11, 12].map((h) => (
                      <option key={h} value={h}>
                        {formatHour(h)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bedtime-hour" className="block text-xs font-semibold text-slate-700">
                    Lock after
                  </label>
                  <select
                    id="bedtime-hour"
                    value={bedtimeHour}
                    onChange={(e) => setBedtimeHour(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    {[17, 18, 19, 20, 21, 22].map((h) => (
                      <option key={h} value={h}>
                        {formatHour(h)}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="col-span-2 text-xs text-sky-700 font-medium">
                  Active schedule: {formatHour(wakeHour)} – {formatHour(bedtimeHour)} daily
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-slate-800">Auto Bedtime Story Mode</p>
                <p className="text-xs text-slate-500">
                  Automatically dim the reader to warm amber and mute sound effects at night.
                </p>
              </div>
              <input
                type="checkbox"
                checked={family.readerPrefs.autoBedtimeEnabled}
                onChange={(e) =>
                  onUpdateReaderPrefs({ autoBedtimeEnabled: e.target.checked })
                }
                className="w-5 h-5 accent-amber-500 cursor-pointer"
              />
            </label>

            {family.readerPrefs.autoBedtimeEnabled && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <label htmlFor="auto-bedtime-start" className="block text-xs font-semibold text-slate-700">
                    Dim colors after
                  </label>
                  <select
                    id="auto-bedtime-start"
                    value={family.readerPrefs.autoBedtimeStartHour}
                    onChange={(e) =>
                      onUpdateReaderPrefs({ autoBedtimeStartHour: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    {[17, 18, 19, 20, 21, 22, 23].map((h) => (
                      <option key={h} value={h}>
                        {formatHour(h)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="auto-bedtime-end" className="block text-xs font-semibold text-slate-700">
                    Brighten again at
                  </label>
                  <select
                    id="auto-bedtime-end"
                    value={family.readerPrefs.autoBedtimeEndHour}
                    onChange={(e) =>
                      onUpdateReaderPrefs({ autoBedtimeEndHour: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    {[4, 5, 6, 7, 8, 9, 10, 11].map((h) => (
                      <option key={h} value={h}>
                        {formatHour(h)}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="col-span-2 text-xs text-amber-800 font-medium">
                  {isWithinBedtimeWindow(
                    new Date().getHours(),
                    family.readerPrefs.autoBedtimeStartHour,
                    family.readerPrefs.autoBedtimeEndHour
                  )
                    ? 'Warm amber Bedtime Mode is active right now!'
                    : `Auto-switches on between ${formatHour(family.readerPrefs.autoBedtimeStartHour)} and ${formatHour(family.readerPrefs.autoBedtimeEndHour)}.`}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label htmlFor="voice-select" className="block text-sm font-semibold text-slate-800">
              Storyteller Voice
            </label>
            <select
              id="voice-select"
              value={narrationVoice}
              onChange={(e) => setNarrationVoice(e.target.value as NarrationVoice)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="Kore">Warm & Calm Storyteller (Kore)</option>
              <option value="Puck">Cheerful & Lively Storyteller (Puck)</option>
              <option value="Zephyr">Gentle & Bright Storyteller (Zephyr)</option>
            </select>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label htmlFor="new-pin" className="block text-sm font-semibold text-slate-800">
              {isDefaultPin(family.controls.parentPinHash) ? 'Choose your own Parent PIN' : 'Change Parent PIN (optional)'}
            </label>
            {isDefaultPin(family.controls.parentPinHash) && (
              <p className="text-sm text-orange-700">
                You are still using the starting PIN 1234, which anyone can guess. Choose your own so children cannot change these settings or unlock more time.
              </p>
            )}
            <input
              id="new-pin"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="Leave blank to keep current PIN"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 transition-colors cursor-pointer min-h-[44px]"
            >
              Save Settings
            </button>
            {saveMessage && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                {saveMessage}
              </span>
            )}
          </div>
        </form>
        {weekChart}
      </div>}

      {tab === 'Reading progress' && <>
          {/* Quiz Scores Bar Chart */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Quiz Scores by Story
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Best quiz accuracy achieved for each story
              </p>
            </div>
            <div className="space-y-3">
              {BIBLE_STORIES.map((story) => {
                const best = family.storyProgress[story.id]?.bestQuizScore ?? 0;
                const total = story.quiz.length;
                const pct = Math.round((best / total) * 100);
                const barColor =
                  pct === 100
                    ? 'bg-emerald-500'
                    : pct >= 50
                      ? 'bg-sky-500'
                      : pct > 0
                        ? 'bg-amber-400'
                        : 'bg-slate-200';
                return (
                  <div key={story.id} className="grid grid-cols-12 gap-3 items-center text-sm">
                    <span className="col-span-4 font-medium text-slate-700 truncate">
                      {story.shortTitle}
                    </span>
                    <div className="col-span-6 h-3.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${Math.max(pct, 0)}%` }}
                      />
                    </div>
                    <span className="col-span-2 text-right font-semibold text-slate-700 tabular-nums text-xs">
                      {best}/{total} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
      </>}

      {tab === 'Reading progress' && <>
      {/* Full Story Breakdown Table */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Detailed Story Breakdown
          </h2>
          {!confirmResetAll ? (
            <button
              type="button"
              onClick={() => setConfirmResetAll(true)}
              className="text-xs font-semibold text-orange-700 hover:text-orange-800 underline cursor-pointer"
            >
              Reset all reading progress
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="text-slate-700 font-medium">Clear all stars & badges?</span>
              <button
                type="button"
                onClick={() => {
                  void onResetAllProgress();
                  setConfirmResetAll(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-orange-600 text-white font-semibold cursor-pointer"
              >
                Yes, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetAll(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-3">Story</th>
                <th className="py-2.5 px-3">Testament</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Scenes Read</th>
                <th className="py-2.5 px-3 text-right">Best Quiz</th>
                <th className="py-2.5 pl-3 text-right">Stars</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {BIBLE_STORIES.map((story) => {
                const p = family.storyProgress[story.id];
                const scenesRead = p?.completed
                  ? story.pages.length
                  : p
                    ? p.lastPageIndex + 1
                    : 0;
                const best = p?.bestQuizScore ?? 0;
                const total = story.quiz.length;
                return (
                  <tr key={story.id}>
                    <td className="py-3 pr-3 font-semibold text-slate-900">
                      {story.title}
                    </td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      {story.testament}
                    </td>
                    <td className="py-3 px-3 text-xs font-semibold whitespace-nowrap">
                      {p?.completed ? (
                        <span className="text-emerald-700">Completed</span>
                      ) : p && p.lastPageIndex > 0 ? (
                        <span className="text-sky-700">In Progress</span>
                      ) : (
                        <span className="text-slate-400">Not Started</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-slate-700">
                      {scenesRead}/{story.pages.length}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums font-semibold text-slate-800">
                      {best}/{total} ({Math.round((best / total) * 100)}%)
                    </td>
                    <td className="py-3 pl-3 text-right tabular-nums font-semibold text-amber-700">
                      {p?.starsEarned ?? 0}/{1 + total}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      </>}

      {tab === 'Awards & family' && <>
      {/* Printable Star Award Certificate */}
      <PrintableAward family={family} />

      {/* Family Talk Prompts Library */}
      <section className="no-print bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 inline-flex items-center gap-2">
              <MessageCircleHeart className="w-5 h-5 text-amber-500" />
              Family Talk Prompts
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Dinner-table and bedtime questions to help your child talk about each story.
            </p>
          </div>
          <select
            value={talkStoryId}
            onChange={(e) => setTalkStoryId(e.target.value)}
            aria-label="Choose story for family talk prompts"
            className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-800 focus:outline-2 focus:outline-sky-500"
          >
            {BIBLE_STORIES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.shortTitle} ({st.reference})
              </option>
            ))}
          </select>
        </div>

        {(() => {
          const talk = getFamilyTalkPrompts(talkStoryId);
          if (!talk) return null;
          return (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 space-y-3">
              <ul className="space-y-2 text-sm text-slate-800 list-disc pl-5 leading-relaxed">
                {talk.tableQuestions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
              <p className="text-xs font-semibold text-amber-900 pt-2 border-t border-amber-200">
                Try this together: {talk.tinyAction}
              </p>
            </div>
          );
        })()}
      </section>
      </>}
    </div>
  );
}
