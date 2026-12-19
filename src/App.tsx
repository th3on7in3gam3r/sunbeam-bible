import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { BIBLE_STORIES } from './data/stories';
import { t, useLang } from './i18n';
import { auth, googleProvider } from './lib/firebase';
import {
  clearChildStickerSceneCloud,
  createDefaultChild,
  deleteChildCloud,
  deleteChildStickerPlacementCloud,
  ensureAndLoadCloudFamily,
  getTodayKey,
  getYesterdayKey,
  isWithinBedtimeWindow,
  loadLocalFamilyState,
  logChildReadingSessionCloud,
  resetChildStoryProgressCloud,
  saveChildActivityCloud,
  saveChildProfileCloud,
  saveChildStickerPlacementCloud,
  saveChildStoryProgressCloud,
  saveChildVerseProgressCloud,
  saveFamilyControlsCloud,
  saveLocalFamilyState,
  syncActiveChildMirrors,
} from './lib/storage';
import {
  AlbumSceneId,
  AppView,
  AvatarColor,
  AvatarIcon,
  BibleStory,
  ChildProfile,
  FamilyState,
  ParentalControls,
  ReaderPreferences,
  StickerPlacement,
  StoryProgress,
} from './types/bible';
import { AudioPodcastView, PodcastMiniBar, useStoryPodcast } from './components/AudioPodcastPlayer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Themes, useTheme } from './components/Themes';
import { HomeLibrary } from './components/HomeLibrary';
import { ScreenTimeGate } from './components/ScreenTimeGate';
import { TopBar } from './components/TopBar';

// Each activity loads only when it is opened, so the story shelf appears quickly on phones.
const BedtimePrayerModal = lazy(() =>
  import('./components/BedtimePrayerModal').then((m) => ({ default: m.BedtimePrayerModal }))
);
const ColoringGallery = lazy(() =>
  import('./components/ColoringGallery').then((m) => ({ default: m.ColoringGallery }))
);
const MemoryVerseGame = lazy(() =>
  import('./components/MemoryVerseGame').then((m) => ({ default: m.MemoryVerseGame }))
);
const ParentControls = lazy(() =>
  import('./components/ParentControls').then((m) => ({ default: m.ParentControls }))
);
const ProgressShelf = lazy(() =>
  import('./components/ProgressShelf').then((m) => ({ default: m.ProgressShelf }))
);
const QuizArena = lazy(() =>
  import('./components/QuizArena').then((m) => ({ default: m.QuizArena }))
);
const StoryReader = lazy(() =>
  import('./components/StoryReader').then((m) => ({ default: m.StoryReader }))
);

function PageLoading({ dark }: { dark: boolean }) {
  return (
    <div role="status" className="flex min-h-[50vh] items-center justify-center">
      <span className={`text-sm font-semibold ${dark ? 'text-[#E8D5B5]' : 'text-slate-500'}`}>
        Opening…
      </span>
    </div>
  );
}

function computeTotalStars(storyProgress: Record<string, StoryProgress>): number {
  return Object.values(storyProgress).reduce((sum, p) => sum + Math.max(0, p.starsEarned), 0);
}

function updateActiveChild(
  prev: FamilyState,
  updater: (child: ChildProfile) => ChildProfile
): FamilyState {
  const nextChildren = prev.children.map((c) => (c.id === prev.activeChildId ? updater(c) : c));
  return syncActiveChildMirrors({
    controls: prev.controls,
    activeChildId: prev.activeChildId,
    children: nextChildren,
    readerPrefs: prev.readerPrefs,
  });
}

function SunbeamBibleApp() {
  const [view, setView] = useState<AppView>('home');
  const [activeStoryPick, setActiveStory] = useState<BibleStory | null>(null);
  const [quizStoryPick, setQuizStory] = useState<BibleStory | null>(null);
  // Re-render in the chosen language, and look stories up again so an open story switches too.
  useLang();
  const activeStory = activeStoryPick && (BIBLE_STORIES.find((s) => s.id === activeStoryPick.id) ?? activeStoryPick);
  const quizStory = quizStoryPick && (BIBLE_STORIES.find((s) => s.id === quizStoryPick.id) ?? quizStoryPick);
  const [coloringStoryId, setColoringStoryId] = useState<string | null>(null);

  const [family, setFamily] = useState<FamilyState>(() => loadLocalFamilyState());
  const [bonusMinutes, setBonusMinutes] = useState(0);
  const [overrideBedtime, setOverrideBedtime] = useState(false);
  const [manualLock, setManualLock] = useState(false);
  const [sessionBedtimeOverride, setSessionBedtimeOverride] = useState<boolean | null>(null);
  const [clockHour, setClockHour] = useState(() => new Date().getHours());
  const [showPrayerModal, setShowPrayerModal] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [cloudStatus, setCloudStatus] = useState<'local' | 'syncing' | 'synced' | 'error'>('local');
  const [cloudError, setCloudError] = useState<string | null>(null);

  const familyRef = useRef(family);
  familyRef.current = family;

  // Keep local backup always in sync
  useEffect(() => {
    saveLocalFamilyState(family);
  }, [family]);

  // Firebase Auth listener & initial cloud hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setCloudStatus('local');
        setCloudError(null);
        return;
      }

      setCloudStatus('syncing');
      setCloudError(null);
      try {
        const merged = await ensureAndLoadCloudFamily(nextUser.uid, familyRef.current);
        setFamily(merged);
        setCloudStatus('synced');
      } catch (err) {
        setCloudStatus('error');
        setCloudError(
          err instanceof Error
            ? t('Could not sync right now. Changes remain safely saved on this device.')
            : t('Cloud sync failed.')
        );
      }
    });

    return () => unsub();
  }, []);

  // Screen-time tracker: ticks every 30 seconds while in kids views
  useEffect(() => {
    if (view === 'parents') return;

    const timer = window.setInterval(() => {
      setClockHour(new Date().getHours());
      // Only count time while the app is actually on screen.
      if (document.visibilityState !== 'visible') return;
      const today = getTodayKey();
      setFamily((prev) =>
        updateActiveChild(prev, (child) => {
          // Left open past midnight: start the new day from zero and keep the streak going.
          if (child.lastActiveDate !== today) {
            return {
              ...child,
              lastActiveDate: today,
              streakDays: child.lastActiveDate === getYesterdayKey() ? child.streakDays + 1 : 1,
              todayMinutesUsed: 0.5,
            };
          }
          return {
            ...child,
            todayMinutesUsed: Number((child.todayMinutesUsed + 0.5).toFixed(2)),
          };
        })
      );
    }, 30000);

    return () => window.clearInterval(timer);
  }, [view]);

  // Periodically flush active child minutes to Firestore (every 2 minutes when signed in)
  useEffect(() => {
    if (!authReady || !user) return;

    const syncTimer = window.setInterval(() => {
      const snap = familyRef.current;
      void saveChildActivityCloud(user.uid, {
        id: snap.activeChildId,
        totalStars: snap.totalStars,
        streakDays: snap.streakDays,
        lastActiveDate: snap.lastActiveDate,
        todayMinutesUsed: snap.todayMinutesUsed,
      }).catch(() => setCloudStatus('error'));
    }, 120000);

    return () => window.clearInterval(syncTimer);
  }, [authReady, user]);

  // Determine whether gentle allowed-hours or screen-time gate should show
  const currentHour = new Date().getHours();
  const isTooEarly =
    family.controls.bedtimeEnabled && !overrideBedtime && currentHour < family.controls.wakeHour;
  const isBedtime =
    family.controls.bedtimeEnabled &&
    !overrideBedtime &&
    currentHour >= family.controls.bedtimeHour;
  const isLimitReached =
    family.todayMinutesUsed >= family.controls.dailyLimitMinutes + bonusMinutes;
  const isAppLockedNow = manualLock || isTooEarly || isBedtime || isLimitReached;
  const showGate = view !== 'parents' && isAppLockedNow;
  const gateReason: 'early' | 'bedtime' | 'limit' = manualLock
    ? 'limit'
    : isTooEarly
      ? 'early'
      : isBedtime
        ? 'bedtime'
        : 'limit';

  const remainingToday = Math.max(
    0,
    Math.ceil(family.controls.dailyLimitMinutes + bonusMinutes - family.todayMinutesUsed)
  );
  const lockStatusText = manualLock
    ? t('Manually paused by parent')
    : isTooEarly
      ? t('Before allowed opening time ({time})', { time: `${family.controls.wakeHour}:00` })
      : isBedtime
        ? t('After bedtime limit ({time})', { time: `${family.controls.bedtimeHour}:00` })
        : isLimitReached
          ? t('Daily screen-time limit reached')
          : t('{n} min remaining today', { n: remainingToday });

  const navigateTo = (nextView: AppView) => {
    setView(nextView);
    if (nextView === 'home') {
      setActiveStory(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openStory = (story: BibleStory) => {
    setActiveStory(story);
    setView('reader');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openQuiz = (story: BibleStory) => {
    setQuizStory(story);
    setView('quizzes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openColoring = (storyId?: string) => {
    if (storyId) setColoringStoryId(storyId);
    setView('coloring');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openListen = (story?: BibleStory) => {
    setView('listen');
    if (story) {
      podcast.playStory(story, 0);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartReading = () => {
    const next =
      BIBLE_STORIES.find((s) => !family.storyProgress[s.id]?.completed) ?? BIBLE_STORIES[0];
    openStory(next);
  };

  const handleSwitchChild = (childId: string) => {
    setBonusMinutes(0);
    setOverrideBedtime(false);
    setFamily((prev) =>
      syncActiveChildMirrors({
        controls: prev.controls,
        activeChildId: childId,
        children: prev.children,
        readerPrefs: prev.readerPrefs,
      })
    );
  };

  const handleUpdateReaderPrefs = (patch: Partial<ReaderPreferences>) => {
    if (typeof patch.bedtimeMode === 'boolean') {
      setSessionBedtimeOverride(patch.bedtimeMode);
    }
    if (
      patch.autoBedtimeEnabled !== undefined ||
      patch.autoBedtimeStartHour !== undefined ||
      patch.autoBedtimeEndHour !== undefined
    ) {
      setSessionBedtimeOverride(null);
    }
    setFamily((prev) => ({
      ...prev,
      readerPrefs: {
        ...prev.readerPrefs,
        ...patch,
      },
    }));
  };

  const handleAddChild = async (
    name: string,
    avatarColor: AvatarColor,
    avatarIcon: AvatarIcon,
    dailyLimitMinutes: number
  ) => {
    const newChild = createDefaultChild({
      id: `child-${Date.now()}`,
      name,
      avatarColor,
      avatarIcon,
      dailyLimitMinutes,
    });
    setFamily((prev) =>
      syncActiveChildMirrors({
        controls: prev.controls,
        activeChildId: newChild.id,
        children: [...prev.children.slice(0, 5), newChild],
        readerPrefs: prev.readerPrefs,
      })
    );
    if (user) {
      await saveChildProfileCloud(user.uid, newChild).catch(() => setCloudStatus('error'));
    }
  };

  const handleUpdateChild = async (updatedChild: ChildProfile) => {
    setFamily((prev) =>
      syncActiveChildMirrors({
        controls: prev.controls,
        activeChildId: prev.activeChildId,
        children: prev.children.map((c) => (c.id === updatedChild.id ? updatedChild : c)),
        readerPrefs: prev.readerPrefs,
      })
    );
    if (user) {
      await saveChildProfileCloud(user.uid, updatedChild).catch(() => setCloudStatus('error'));
    }
  };

  const handleDeleteChild = async (childId: string) => {
    const target = familyRef.current.children.find((c) => c.id === childId);
    if (!target || familyRef.current.children.length <= 1) return;

    setFamily((prev) => {
      const remaining = prev.children.filter((c) => c.id !== childId);
      const nextActive = prev.activeChildId === childId ? remaining[0].id : prev.activeChildId;
      return syncActiveChildMirrors({
        controls: prev.controls,
        activeChildId: nextActive,
        children: remaining,
        readerPrefs: prev.readerPrefs,
      });
    });

    if (user) {
      await deleteChildCloud(user.uid, childId, Object.keys(target.storyProgress)).catch(() =>
        setCloudStatus('error')
      );
    }
  };

  const handlePageChange = (story: BibleStory, pageIndex: number) => {
    setFamily((prev) =>
      updateActiveChild(prev, (child) => {
        const existing = child.storyProgress[story.id];
        const updated: StoryProgress = {
          storyId: story.id,
          completed: existing?.completed ?? false,
          lastPageIndex: Math.max(existing?.lastPageIndex ?? 0, pageIndex),
          bestQuizScore: existing?.bestQuizScore ?? 0,
          totalQuizQuestions: story.quiz.length,
          starsEarned: existing?.starsEarned ?? 0,
          updatedAtIso: new Date().toISOString(),
        };
        return {
          ...child,
          storyProgress: {
            ...child.storyProgress,
            [story.id]: updated,
          },
        };
      })
    );
  };

  const handleCompleteStory = (story: BibleStory) => {
    const today = getTodayKey();
    const sessionId = `s-${Date.now()}`;
    const childId = familyRef.current.activeChildId;
    let updatedProgress: StoryProgress | null = null;
    let nextTotalStars = familyRef.current.totalStars;

    setFamily((prev) =>
      updateActiveChild(prev, (child) => {
        const existing = child.storyProgress[story.id];
        const bestQuiz = existing?.bestQuizScore ?? 0;
        const newStars = Math.min(5, 1 + bestQuiz);
        updatedProgress = {
          storyId: story.id,
          completed: true,
          lastPageIndex: story.pages.length - 1,
          bestQuizScore: bestQuiz,
          totalQuizQuestions: story.quiz.length,
          starsEarned: Math.max(existing?.starsEarned ?? 0, newStars),
          updatedAtIso: new Date().toISOString(),
        };
        const nextMap = {
          ...child.storyProgress,
          [story.id]: updatedProgress,
        };
        nextTotalStars = computeTotalStars(nextMap);
        return {
          ...child,
          totalStars: nextTotalStars,
          lastActiveDate: today,
          storyProgress: nextMap,
          sessions: [
            ...child.sessions.slice(-49),
            {
              id: sessionId,
              dateKey: today,
              minutes: Math.max(1, story.readMinutes),
              storyId: story.id,
            },
          ],
        };
      })
    );

    if (user && updatedProgress) {
      const progToSave = updatedProgress;
      void Promise.all([
        saveChildStoryProgressCloud(user.uid, childId, progToSave),
        saveChildActivityCloud(user.uid, {
          id: childId,
          totalStars: nextTotalStars,
          streakDays: familyRef.current.streakDays,
          lastActiveDate: today,
          todayMinutesUsed: familyRef.current.todayMinutesUsed,
        }),
        logChildReadingSessionCloud(user.uid, childId, {
          id: sessionId,
          dateKey: today,
          minutes: Math.max(1, story.readMinutes),
          storyId: story.id,
        }),
      ]).catch(() => setCloudStatus('error'));
    }
  };

  const podcast = useStoryPodcast({
    voice: family.controls.narrationVoice,
    forceStop: showGate,
    onCompleteStory: handleCompleteStory,
  });

  const handleCompleteQuiz = (storyId: string, score: number, total: number) => {
    const today = getTodayKey();
    const childId = familyRef.current.activeChildId;
    let updatedProgress: StoryProgress | null = null;
    let nextTotalStars = familyRef.current.totalStars;

    setFamily((prev) =>
      updateActiveChild(prev, (child) => {
        const existing = child.storyProgress[storyId];
        const completed = existing?.completed ?? false;
        const bestQuiz = Math.max(existing?.bestQuizScore ?? 0, score);
        const starsEarned = Math.min(5, (completed ? 1 : 0) + bestQuiz);
        updatedProgress = {
          storyId,
          completed,
          lastPageIndex: existing?.lastPageIndex ?? 0,
          bestQuizScore: bestQuiz,
          totalQuizQuestions: total,
          starsEarned: Math.max(existing?.starsEarned ?? 0, starsEarned),
          updatedAtIso: new Date().toISOString(),
        };
        const nextMap = {
          ...child.storyProgress,
          [storyId]: updatedProgress,
        };
        nextTotalStars = computeTotalStars(nextMap);
        return {
          ...child,
          totalStars: nextTotalStars,
          lastActiveDate: today,
          storyProgress: nextMap,
        };
      })
    );

    if (user && updatedProgress) {
      const progToSave = updatedProgress;
      void Promise.all([
        saveChildStoryProgressCloud(user.uid, childId, progToSave),
        saveChildActivityCloud(user.uid, {
          id: childId,
          totalStars: nextTotalStars,
          streakDays: familyRef.current.streakDays,
          lastActiveDate: today,
          todayMinutesUsed: familyRef.current.todayMinutesUsed,
        }),
      ]).catch(() => setCloudStatus('error'));
    }
  };

  const handleSolveVerse = (verseId: string, weekKey: string) => {
    const childId = familyRef.current.activeChildId;
    setFamily((prev) =>
      updateActiveChild(prev, (child) => {
        if (child.completedVerseIds.includes(verseId)) return child;
        return {
          ...child,
          completedVerseIds: [...child.completedVerseIds, verseId].slice(0, 24),
        };
      })
    );

    if (user) {
      void saveChildVerseProgressCloud(user.uid, childId, verseId, weekKey).catch(() =>
        setCloudStatus('error')
      );
    }
  };

  const handlePlaceSticker = (placement: StickerPlacement) => {
    const childId = familyRef.current.activeChildId;
    setFamily((prev) =>
      updateActiveChild(prev, (child) => ({
        ...child,
        stickerPlacements: [...child.stickerPlacements.slice(-59), placement],
      }))
    );

    if (user) {
      void saveChildStickerPlacementCloud(user.uid, childId, placement).catch(() =>
        setCloudStatus('error')
      );
    }
  };

  const handleUpdatePlacement = (placement: StickerPlacement) => {
    const childId = familyRef.current.activeChildId;
    setFamily((prev) =>
      updateActiveChild(prev, (child) => ({
        ...child,
        stickerPlacements: child.stickerPlacements.map((p) =>
          p.id === placement.id ? placement : p
        ),
      }))
    );

    if (user) {
      void saveChildStickerPlacementCloud(user.uid, childId, placement).catch(() =>
        setCloudStatus('error')
      );
    }
  };

  const handleRemovePlacement = (placementId: string) => {
    const childId = familyRef.current.activeChildId;
    setFamily((prev) =>
      updateActiveChild(prev, (child) => ({
        ...child,
        stickerPlacements: child.stickerPlacements.filter((p) => p.id !== placementId),
      }))
    );

    if (user) {
      void deleteChildStickerPlacementCloud(user.uid, childId, placementId).catch(() =>
        setCloudStatus('error')
      );
    }
  };

  const handleClearScene = (sceneId: AlbumSceneId) => {
    const childId = familyRef.current.activeChildId;
    const removedIds = familyRef.current.stickerPlacements
      .filter((p) => p.sceneId === sceneId)
      .map((p) => p.id);

    setFamily((prev) =>
      updateActiveChild(prev, (child) => ({
        ...child,
        stickerPlacements: child.stickerPlacements.filter((p) => p.sceneId !== sceneId),
      }))
    );

    if (user && removedIds.length > 0) {
      void clearChildStickerSceneCloud(user.uid, childId, removedIds).catch(() =>
        setCloudStatus('error')
      );
    }
  };

  const handleSaveControls = async (next: ParentalControls) => {
    setFamily((prev) => ({
      ...prev,
      controls: next,
    }));
    if (user) {
      setCloudStatus('syncing');
      try {
        await saveFamilyControlsCloud(user.uid, next);
        setCloudStatus('synced');
      } catch {
        setCloudStatus('error');
        setCloudError(t('Could not save settings to cloud right now.'));
      }
    }
  };

  const handleResetTodayTime = async () => {
    const today = getTodayKey();
    const childId = familyRef.current.activeChildId;
    setBonusMinutes(0);
    setOverrideBedtime(true);
    setManualLock(false);
    setFamily((prev) =>
      updateActiveChild(prev, (child) => ({
        ...child,
        lastActiveDate: today,
        todayMinutesUsed: 0,
      }))
    );
    if (user) {
      await saveChildActivityCloud(user.uid, {
        id: childId,
        totalStars: familyRef.current.totalStars,
        streakDays: familyRef.current.streakDays,
        lastActiveDate: today,
        todayMinutesUsed: 0,
      }).catch(() => setCloudStatus('error'));
    }
  };

  const handleResetAllProgress = async () => {
    const today = getTodayKey();
    const childId = familyRef.current.activeChildId;
    const storyIds = Object.keys(familyRef.current.storyProgress);
    setFamily((prev) =>
      updateActiveChild(prev, (child) => ({
        ...child,
        totalStars: 0,
        streakDays: 1,
        lastActiveDate: today,
        todayMinutesUsed: 0,
        storyProgress: {},
        sessions: [],
        completedVerseIds: [],
        stickerPlacements: [],
      }))
    );
    if (user) {
      await Promise.all([
        resetChildStoryProgressCloud(user.uid, childId, storyIds),
        saveChildActivityCloud(user.uid, {
          id: childId,
          totalStars: 0,
          streakDays: 1,
          lastActiveDate: today,
          todayMinutesUsed: 0,
        }),
      ]).catch(() => setCloudStatus('error'));
    }
  };

  const handleSignIn = async () => {
    setCloudError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setCloudStatus('error');
      setCloudError(err instanceof Error ? err.message : t('Sign-in was cancelled.'));
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const isScheduledBedtimeNow =
    family.readerPrefs.autoBedtimeEnabled &&
    isWithinBedtimeWindow(
      clockHour,
      family.readerPrefs.autoBedtimeStartHour,
      family.readerPrefs.autoBedtimeEndHour
    );
  const effectiveBedtimeMode =
    sessionBedtimeOverride !== null
      ? sessionBedtimeOverride
      : Boolean(family.readerPrefs.bedtimeMode || isScheduledBedtimeNow);
  const theme = useTheme(user?.uid, family.activeChildId);
  const isReaderBedtime = view === 'reader' && effectiveBedtimeMode;
  const isListenView = view === 'listen';
  const isDarkShell = isReaderBedtime || isListenView;
  const effectiveFamily: FamilyState =
    effectiveBedtimeMode === family.readerPrefs.bedtimeMode
      ? family
      : {
          ...family,
          readerPrefs: {
            ...family.readerPrefs,
            bedtimeMode: effectiveBedtimeMode,
          },
        };

  return (
    <div
      data-world={view !== 'parents' && !isDarkShell && theme.name !== 'Storybook' ? theme.name : undefined}
      style={view !== 'parents' && !isDarkShell ? theme.style : undefined}
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        isReaderBedtime
          ? 'bg-[#241B12] text-[#FAF0DA]'
          : isListenView
            ? effectiveBedtimeMode
              ? 'bg-[#1E160F] text-[#FAF0DA]'
              : 'bg-[#131829] text-slate-100'
            : view === 'reader' && family.readerPrefs.calmMode
              ? 'bg-[#F2EFE6] text-slate-900'
              : view === 'home'
                ? 'sb-parchment-page bg-[#FBF3DF] text-slate-900'
                : 'bg-[#FBF7EE] text-slate-900'
      }`}
    >
      {view !== 'parents' && <TopBar
        currentView={view}
        bedtimeDim={isDarkShell}
        onNavigate={navigateTo}
        onStartReading={handleStartReading}
      />}

      <main className="flex-1">
        {view === 'home' && theme.allowed && <details key={theme.key} className="theme-quick">
          <summary>{t('My themes')} · {t(theme.name)}</summary>
          <Themes state={theme} />
        </details>}
        <Suspense fallback={<PageLoading dark={isDarkShell} />}>
          {view === 'home' && (
            <HomeLibrary
              family={effectiveFamily}
              onOpenStory={openStory}
              onOpenQuiz={openQuiz}
              onOpenVerses={() => navigateTo('verses')}
              onOpenStickers={() => navigateTo('stickers')}
              onOpenColoring={openColoring}
              onOpenListen={openListen}
              onOpenPrayer={() => setShowPrayerModal(true)}
              onSwitchChild={handleSwitchChild}
              remainingMinutes={remainingToday}
            />
          )}

          {view === 'reader' && activeStory && (
            <StoryReader
              story={activeStory}
              initialPage={family.storyProgress[activeStory.id]?.lastPageIndex ?? 0}
              voice={family.controls.narrationVoice}
              readerPrefs={effectiveFamily.readerPrefs}
              isAutoBedtimeActive={isScheduledBedtimeNow && sessionBedtimeOverride === null}
              alreadyCompleted={Boolean(family.storyProgress[activeStory.id]?.completed)}
              onUpdateReaderPrefs={handleUpdateReaderPrefs}
              onPageChange={(idx) => handlePageChange(activeStory, idx)}
              onCompleteStory={() => handleCompleteStory(activeStory)}
              onStartQuiz={() => openQuiz(activeStory)}
              onOpenStickers={() => navigateTo('stickers')}
              onOpenColoring={(st) => openColoring(st.id)}
              onOpenListen={openListen}
              onOpenPrayer={() => setShowPrayerModal(true)}
              onBackHome={() => navigateTo('home')}
            />
          )}

          {view === 'quizzes' && (
            <QuizArena
              family={family}
              activeStory={quizStory}
              onSelectStory={(s) => setQuizStory(s)}
              onClearStory={() => setQuizStory(null)}
              onCompleteQuiz={handleCompleteQuiz}
              onReadStory={openStory}
              onOpenStickers={() => navigateTo('stickers')}
            />
          )}

          {view === 'verses' && (
            <MemoryVerseGame
              family={family}
              onSolveVerse={handleSolveVerse}
              onOpenStickerAlbum={() => navigateTo('stickers')}
            />
          )}

          {view === 'stickers' && (
            <ProgressShelf
              family={family}
              onPlaceSticker={handlePlaceSticker}
              onUpdatePlacement={handleUpdatePlacement}
              onRemovePlacement={handleRemovePlacement}
              onClearScene={handleClearScene}
              onOpenStory={openStory}
              onOpenQuizzes={() => navigateTo('quizzes')}
              onOpenVerses={() => navigateTo('verses')}
              onOpenColoring={() => openColoring()}
            />
          )}

          {view === 'coloring' && (
            <ColoringGallery
              family={family}
              initialStoryId={coloringStoryId}
              onBackHome={() => navigateTo('home')}
              onOpenStory={openStory}
            />
          )}

          {view === 'listen' && (
            <AudioPodcastView
              podcast={podcast}
              storyProgress={family.storyProgress}
              bedtimeMode={effectiveBedtimeMode}
              onToggleBedtime={() =>
                handleUpdateReaderPrefs({ bedtimeMode: !effectiveBedtimeMode })
              }
              onOpenReader={openStory}
              onOpenPrayer={() => setShowPrayerModal(true)}
              onBackHome={() => navigateTo('home')}
            />
          )}

          {view === 'parents' && (
            <ParentControls
              theme={theme}
              family={family}
              user={user}
              cloudStatus={cloudStatus}
              cloudError={cloudError}
              isAppLockedNow={isAppLockedNow}
              lockStatusText={lockStatusText}
              onLockNow={() => {
                setManualLock(true);
                navigateTo('home');
              }}
              onBackToKids={() => navigateTo('home')}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onSaveControls={handleSaveControls}
              onUpdateReaderPrefs={handleUpdateReaderPrefs}
              onSwitchChild={handleSwitchChild}
              onAddChild={handleAddChild}
              onUpdateChild={handleUpdateChild}
              onDeleteChild={handleDeleteChild}
              onResetTodayTime={handleResetTodayTime}
              onResetAllProgress={handleResetAllProgress}
            />
          )}
        </Suspense>
      </main>

      <footer
        className={`no-print mt-12 border-t transition-colors duration-300 ${
          isDarkShell
            ? isListenView && !effectiveBedtimeMode
              ? 'border-[#2B3556] bg-[#101423]'
              : 'border-[#4D3B28] bg-[#2B2016]'
            : 'border-slate-200 bg-white'
        } ${podcast.isVisible && !isListenView && !showGate ? 'pb-20 sm:pb-24' : ''}`}
      >
        <div
          className={`max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs ${
            isDarkShell ? 'text-[#C8B292]' : 'text-slate-500'
          }`}
        >
          <p className={`font-medium ${isDarkShell ? 'text-[#E8D5B5]' : 'text-slate-600'}`}>
            Sunbeam Bible · {t('Safe, ad-free stories for young readers')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className={`${isDarkShell ? 'hover:text-amber-300' : 'hover:text-sky-700'} cursor-pointer`}
            >
              {t('Stories')}
            </button>
            <button
              type="button"
              onClick={() => openListen()}
              className={`${isDarkShell ? 'hover:text-amber-300' : 'hover:text-sky-700'} cursor-pointer`}
            >
              {t('Audio')}
            </button>
            <button
              type="button"
              onClick={() => setShowPrayerModal(true)}
              className={`${isDarkShell ? 'hover:text-amber-300' : 'hover:text-sky-700'} cursor-pointer`}
            >
              {t('Prayer')}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('quizzes')}
              className={`${isDarkShell ? 'hover:text-amber-300' : 'hover:text-sky-700'} cursor-pointer`}
            >
              {t('Quizzes')}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('verses')}
              className={`${isDarkShell ? 'hover:text-amber-300' : 'hover:text-sky-700'} cursor-pointer`}
            >
              {t('Verses')}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('stickers')}
              className={`${isDarkShell ? 'hover:text-amber-300' : 'hover:text-sky-700'} cursor-pointer`}
            >
              {t('Stickers')}
            </button>
            <button
              type="button"
              onClick={() => openColoring()}
              className={`${isDarkShell ? 'hover:text-amber-300' : 'hover:text-sky-700'} cursor-pointer`}
            >
              {t('Coloring')}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('parents')}
              className={`${isDarkShell ? 'hover:text-amber-300' : 'hover:text-sky-700'} cursor-pointer`}
            >
              {t('Parents')}
            </button>
          </div>
        </div>
      </footer>

      {podcast.isVisible && !isListenView && !showGate && (
        <PodcastMiniBar
          podcast={podcast}
          bedtimeMode={effectiveBedtimeMode}
          onExpand={() => navigateTo('listen')}
        />
      )}

      {showPrayerModal && !showGate && (
        <Suspense fallback={null}>
          <BedtimePrayerModal
            childId={family.activeChildId}
            childName={family.controls.childName}
            voice={family.controls.narrationVoice}
            soundEnabled={family.readerPrefs.soundEnabled && !effectiveBedtimeMode}
            onClose={() => setShowPrayerModal(false)}
          />
        </Suspense>
      )}

      {showGate && (
        <ScreenTimeGate
          reason={gateReason}
          childName={family.controls.childName}
          dailyLimitMinutes={family.controls.dailyLimitMinutes}
          wakeHour={family.controls.wakeHour}
          bedtimeHour={family.controls.bedtimeHour}
          parentPinHash={family.controls.parentPinHash}
          onUnlockMoreTime={() => {
            setManualLock(false);
            if (isTooEarly || isBedtime) setOverrideBedtime(true);
            if (isLimitReached) setBonusMinutes((prev) => prev + 15);
          }}
          onOpenParents={() => navigateTo('parents')}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SunbeamBibleApp />
    </ErrorBoundary>
  );
}
