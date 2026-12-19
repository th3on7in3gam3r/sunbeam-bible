import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { DEFAULT_PIN_HASH } from './crypto';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  AlbumSceneId,
  AvatarColor,
  AvatarIcon,
  ChildProfile,
  FamilyState,
  NarrationVoice,
  ParentalControls,
  ReaderPreferences,
  ReadingSession,
  StickerPlacement,
  StickerSize,
  StoryProgress,
  TextSizeMode,
} from '../types/bible';

const LOCAL_STORAGE_KEY = 'sunbeam_bible_family_state_v2';
const LEGACY_LOCAL_KEY = 'sunbeam_bible_family_state_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sanitizeVoice(voice: unknown): NarrationVoice {
  if (voice === 'Puck' || voice === 'Zephyr' || voice === 'Kore') {
    return voice;
  }
  return 'Kore';
}

function sanitizeColor(color: unknown): AvatarColor {
  if (
    color === 'sky' ||
    color === 'amber' ||
    color === 'emerald' ||
    color === 'coral' ||
    color === 'indigo' ||
    color === 'teal'
  ) {
    return color;
  }
  return 'sky';
}

function sanitizeIcon(icon: unknown): AvatarIcon {
  if (
    icon === 'sun' ||
    icon === 'star' ||
    icon === 'heart' ||
    icon === 'cloud' ||
    icon === 'bird' ||
    icon === 'fish'
  ) {
    return icon;
  }
  return 'sun';
}

function sanitizeTextSize(mode: unknown): TextSizeMode {
  if (mode === 'normal' || mode === 'large' || mode === 'xlarge') {
    return mode;
  }
  return 'normal';
}

function sanitizeControls(input: Partial<ParentalControls>): ParentalControls {
  const cleanName = (input.childName ?? 'Friend').trim().slice(0, 40) || 'Friend';
  const limitVal = Number(input.dailyLimitMinutes);
  const dailyLimitMinutes = Number.isFinite(limitVal)
    ? Math.min(120, Math.max(5, Math.round(limitVal)))
    : 30;
  const hourVal = Number(input.bedtimeHour);
  const bedtimeHour = Number.isFinite(hourVal)
    ? Math.min(22, Math.max(17, Math.round(hourVal)))
    : 20;
  const wakeVal = Number(input.wakeHour);
  const wakeHour = Number.isFinite(wakeVal)
    ? Math.min(12, Math.max(5, Math.round(wakeVal)))
    : 7;
  const pinHash =
    typeof input.parentPinHash === 'string' && /^[a-f0-9]{64}$/.test(input.parentPinHash)
      ? input.parentPinHash
      : DEFAULT_PIN_HASH;

  return {
    childName: cleanName,
    dailyLimitMinutes,
    bedtimeEnabled: Boolean(input.bedtimeEnabled),
    bedtimeHour,
    wakeHour,
    parentPinHash: pinHash,
    narrationVoice: sanitizeVoice(input.narrationVoice),
  };
}

export function isWithinBedtimeWindow(
  hour: number,
  startHour: number,
  endHour: number
): boolean {
  if (startHour === endHour) return true;
  if (startHour > endHour) {
    return hour >= startHour || hour < endHour;
  }
  return hour >= startHour && hour < endHour;
}

function sanitizeReaderPrefs(input?: Partial<ReaderPreferences>): ReaderPreferences {
  const startRaw = Number(input?.autoBedtimeStartHour);
  const endRaw = Number(input?.autoBedtimeEndHour);
  return {
    textSize: sanitizeTextSize(input?.textSize),
    calmMode: Boolean(input?.calmMode),
    bedtimeMode: Boolean(input?.bedtimeMode),
    autoBedtimeEnabled: Boolean(input?.autoBedtimeEnabled),
    autoBedtimeStartHour: Number.isFinite(startRaw)
      ? Math.min(23, Math.max(17, Math.round(startRaw)))
      : 19,
    autoBedtimeEndHour: Number.isFinite(endRaw)
      ? Math.min(11, Math.max(4, Math.round(endRaw)))
      : 7,
    soundEnabled: input?.soundEnabled !== undefined ? Boolean(input.soundEnabled) : true,
  };
}

function sanitizeSceneId(scene: unknown): AlbumSceneId {
  if (scene === 'garden' || scene === 'ocean' || scene === 'starry') {
    return scene;
  }
  return 'garden';
}

function sanitizeStickerSize(size: unknown): StickerSize {
  if (size === 'sm' || size === 'md' || size === 'lg') {
    return size;
  }
  return 'md';
}

function sanitizeStickerPlacement(raw: Partial<StickerPlacement>): StickerPlacement | null {
  const id = typeof raw.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(raw.id) ? raw.id : null;
  const stickerId =
    typeof raw.stickerId === 'string' && /^[a-z0-9-]{1,40}$/.test(raw.stickerId)
      ? raw.stickerId
      : null;
  if (!id || !stickerId) return null;

  const x = Number(raw.x);
  const y = Number(raw.y);
  const rotate = Number(raw.rotate);
  const z = Number(raw.z);

  return {
    id,
    stickerId,
    sceneId: sanitizeSceneId(raw.sceneId),
    x: Number.isFinite(x) ? Math.min(94, Math.max(6, Number(x.toFixed(1)))) : 50,
    y: Number.isFinite(y) ? Math.min(92, Math.max(8, Number(y.toFixed(1)))) : 50,
    size: sanitizeStickerSize(raw.size),
    rotate: Number.isFinite(rotate) ? Math.min(45, Math.max(-45, Math.round(rotate))) : 0,
    z: Number.isFinite(z) ? Math.min(500, Math.max(1, Math.round(z))) : 1,
  };
}

function sanitizeCompletedVerseIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const unique = new Set<string>();
  for (const item of raw) {
    if (typeof item === 'string' && /^[a-z0-9-]{1,40}$/.test(item)) {
      unique.add(item);
      if (unique.size >= 24) break;
    }
  }
  return Array.from(unique);
}

export function createDefaultChild(overrides?: Partial<ChildProfile>): ChildProfile {
  return {
    id: overrides?.id ?? 'child-1',
    name: (overrides?.name ?? 'Friend').trim().slice(0, 40) || 'Friend',
    avatarColor: sanitizeColor(overrides?.avatarColor),
    avatarIcon: sanitizeIcon(overrides?.avatarIcon),
    dailyLimitMinutes: Number.isFinite(overrides?.dailyLimitMinutes)
      ? Math.min(120, Math.max(5, Math.round(Number(overrides?.dailyLimitMinutes))))
      : 30,
    totalStars: Number.isFinite(overrides?.totalStars) ? Math.max(0, Number(overrides?.totalStars)) : 0,
    streakDays: Number.isFinite(overrides?.streakDays) ? Math.max(1, Number(overrides?.streakDays)) : 1,
    lastActiveDate: getTodayKey(),
    todayMinutesUsed: Number.isFinite(overrides?.todayMinutesUsed)
      ? Math.max(0, Number(overrides?.todayMinutesUsed))
      : 0,
    storyProgress: overrides?.storyProgress ?? {},
    sessions: overrides?.sessions ?? [],
    completedVerseIds: sanitizeCompletedVerseIds(overrides?.completedVerseIds),
    stickerPlacements: Array.isArray(overrides?.stickerPlacements)
      ? overrides.stickerPlacements
          .map((p) => sanitizeStickerPlacement(p))
          .filter((p): p is StickerPlacement => p !== null)
          .slice(0, 60)
      : [],
  };
}

/** Projects the active child's fields onto the top-level convenience mirrors of FamilyState. */
export function syncActiveChildMirrors(
  state: Omit<
    FamilyState,
    | 'totalStars'
    | 'streakDays'
    | 'lastActiveDate'
    | 'todayMinutesUsed'
    | 'storyProgress'
    | 'sessions'
    | 'completedVerseIds'
    | 'stickerPlacements'
  >
): FamilyState {
  const safeChildren =
    state.children.length > 0 ? state.children : [createDefaultChild({ name: state.controls.childName })];
  const active = safeChildren.find((c) => c.id === state.activeChildId) ?? safeChildren[0];

  return {
    controls: {
      ...state.controls,
      childName: active.name,
      dailyLimitMinutes: active.dailyLimitMinutes,
    },
    activeChildId: active.id,
    children: safeChildren,
    readerPrefs: sanitizeReaderPrefs(state.readerPrefs),
    totalStars: active.totalStars,
    streakDays: active.streakDays,
    lastActiveDate: active.lastActiveDate,
    todayMinutesUsed: active.todayMinutesUsed,
    storyProgress: active.storyProgress,
    sessions: active.sessions,
    completedVerseIds: active.completedVerseIds ?? [],
    stickerPlacements: active.stickerPlacements ?? [],
  };
}

function getDefaultFamilyState(): FamilyState {
  const firstChild = createDefaultChild({ id: 'child-1', name: 'Friend', avatarColor: 'sky', avatarIcon: 'sun' });
  return syncActiveChildMirrors({
    controls: {
      childName: firstChild.name,
      dailyLimitMinutes: firstChild.dailyLimitMinutes,
      bedtimeEnabled: false,
      bedtimeHour: 20,
      wakeHour: 7,
      parentPinHash: DEFAULT_PIN_HASH,
      narrationVoice: 'Kore',
    },
    activeChildId: firstChild.id,
    children: [firstChild],
    readerPrefs: {
      textSize: 'normal',
      calmMode: false,
      bedtimeMode: false,
      autoBedtimeEnabled: false,
      autoBedtimeStartHour: 19,
      autoBedtimeEndHour: 7,
      soundEnabled: true,
    },
  });
}

function normalizeChildForToday(raw: Partial<ChildProfile>, fallbackName: string, fallbackLimit: number): ChildProfile {
  const today = getTodayKey();
  const lastDate =
    typeof raw.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastActiveDate)
      ? raw.lastActiveDate
      : today;

  let streak = Number.isFinite(raw.streakDays) ? Math.max(1, Number(raw.streakDays)) : 1;
  let todayMinutesUsed = Number.isFinite(raw.todayMinutesUsed)
    ? Math.max(0, Number(raw.todayMinutesUsed))
    : 0;

  if (lastDate !== today) {
    todayMinutesUsed = 0;
    streak = lastDate === getYesterdayKey() ? Math.max(1, streak + 1) : 1;
  }

  return {
    id: typeof raw.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(raw.id) ? raw.id : 'child-1',
    name: (raw.name ?? fallbackName).trim().slice(0, 40) || 'Friend',
    avatarColor: sanitizeColor(raw.avatarColor),
    avatarIcon: sanitizeIcon(raw.avatarIcon),
    dailyLimitMinutes: Number.isFinite(raw.dailyLimitMinutes)
      ? Math.min(120, Math.max(5, Math.round(Number(raw.dailyLimitMinutes))))
      : fallbackLimit,
    totalStars: Number.isFinite(raw.totalStars) ? Math.max(0, Number(raw.totalStars)) : 0,
    streakDays: streak,
    lastActiveDate: today,
    todayMinutesUsed,
    storyProgress: raw.storyProgress && typeof raw.storyProgress === 'object' ? raw.storyProgress : {},
    sessions: Array.isArray(raw.sessions) ? raw.sessions.slice(-50) : [],
    completedVerseIds: sanitizeCompletedVerseIds(raw.completedVerseIds),
    stickerPlacements: Array.isArray(raw.stickerPlacements)
      ? raw.stickerPlacements
          .map((p) => sanitizeStickerPlacement(p))
          .filter((p): p is StickerPlacement => p !== null)
          .slice(0, 60)
      : [],
  };
}

export function loadLocalFamilyState(): FamilyState {
  try {
    const rawV2 = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<FamilyState>;
      const controls = sanitizeControls(parsed.controls ?? {});
      const children = Array.isArray(parsed.children) && parsed.children.length > 0
        ? parsed.children.slice(0, 6).map((c) => normalizeChildForToday(c, controls.childName, controls.dailyLimitMinutes))
        : [normalizeChildForToday({}, controls.childName, controls.dailyLimitMinutes)];
      const activeChildId =
        typeof parsed.activeChildId === 'string' && children.some((c) => c.id === parsed.activeChildId)
          ? parsed.activeChildId
          : children[0].id;
      return syncActiveChildMirrors({
        controls,
        activeChildId,
        children,
        readerPrefs: sanitizeReaderPrefs(parsed.readerPrefs),
      });
    }

    // Seamless migration from v1 single-child storage
    const rawV1 = localStorage.getItem(LEGACY_LOCAL_KEY);
    if (rawV1) {
      const old = JSON.parse(rawV1) as Partial<FamilyState>;
      const controls = sanitizeControls(old.controls ?? {});
      const migratedChild = normalizeChildForToday(
        {
          id: 'child-1',
          name: controls.childName,
          avatarColor: 'sky',
          avatarIcon: 'sun',
          dailyLimitMinutes: controls.dailyLimitMinutes,
          totalStars: old.totalStars,
          streakDays: old.streakDays,
          lastActiveDate: old.lastActiveDate,
          todayMinutesUsed: old.todayMinutesUsed,
          storyProgress: old.storyProgress,
          sessions: old.sessions,
        },
        controls.childName,
        controls.dailyLimitMinutes
      );
      return syncActiveChildMirrors({
        controls,
        activeChildId: migratedChild.id,
        children: [migratedChild],
        readerPrefs: {
          textSize: 'normal',
          calmMode: false,
          bedtimeMode: false,
          autoBedtimeEnabled: false,
          autoBedtimeStartHour: 19,
          autoBedtimeEndHour: 7,
          soundEnabled: true,
        },
      });
    }

    return getDefaultFamilyState();
  } catch {
    return getDefaultFamilyState();
  }
}

export function saveLocalFamilyState(state: FamilyState): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export async function ensureAndLoadCloudFamily(
  userId: string,
  fallbackLocal: FamilyState
): Promise<FamilyState> {
  const familyPath = `families/${userId}`;
  const familyRef = doc(db, 'families', userId);

  let familySnap;
  try {
    familySnap = await getDoc(familyRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, familyPath);
  }

  const today = getTodayKey();
  if (!familySnap.exists()) {
    const cleanControls = sanitizeControls(fallbackLocal.controls);
    try {
      await setDoc(familyRef, {
        ownerId: userId,
        childName: cleanControls.childName,
        dailyLimitMinutes: cleanControls.dailyLimitMinutes,
        bedtimeEnabled: cleanControls.bedtimeEnabled,
        bedtimeHour: cleanControls.bedtimeHour,
        wakeHour: cleanControls.wakeHour,
        parentPinHash: cleanControls.parentPinHash,
        narrationVoice: cleanControls.narrationVoice,
        totalStars: Math.min(10000, Math.max(0, Math.round(fallbackLocal.totalStars))),
        streakDays: Math.min(3650, Math.max(0, Math.round(fallbackLocal.streakDays))),
        lastActiveDate: today,
        todayMinutesUsed: Math.min(1440, Math.max(0, Number(fallbackLocal.todayMinutesUsed.toFixed(2)))),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, familyPath);
    }

    for (const child of fallbackLocal.children) {
      await saveChildProfileCloud(userId, child);
      for (const prog of Object.values(child.storyProgress)) {
        await saveChildStoryProgressCloud(userId, child.id, prog);
      }
    }
    return fallbackLocal;
  }

  const data = familySnap.data();
  const controls = sanitizeControls({
    childName: data.childName,
    dailyLimitMinutes: data.dailyLimitMinutes,
    bedtimeEnabled: data.bedtimeEnabled,
    bedtimeHour: data.bedtimeHour,
    wakeHour: data.wakeHour,
    parentPinHash: data.parentPinHash,
    narrationVoice: data.narrationVoice,
  });

  // Load sibling children subcollection
  const childrenPath = `families/${userId}/children`;
  const loadedChildren: ChildProfile[] = [];
  try {
    const cq = query(collection(db, 'families', userId, 'children'), where('ownerId', '==', userId), limit(10));
    const cSnap = await getDocs(cq);
    for (const childDoc of cSnap.docs) {
      const cd = childDoc.data();
      const childId = childDoc.id;

      const storyProgress: Record<string, StoryProgress> = {};
      try {
        const pq = query(
          collection(db, 'families', userId, 'children', childId, 'storyProgress'),
          where('ownerId', '==', userId),
          limit(30)
        );
        const pSnap = await getDocs(pq);
        pSnap.forEach((docSnap) => {
          const p = docSnap.data();
          storyProgress[docSnap.id] = {
            storyId: String(p.storyId ?? docSnap.id),
            completed: Boolean(p.completed),
            lastPageIndex: Number(p.lastPageIndex ?? 0),
            bestQuizScore: Number(p.bestQuizScore ?? 0),
            totalQuizQuestions: Number(p.totalQuizQuestions ?? 3),
            starsEarned: Number(p.starsEarned ?? 0),
            updatedAtIso: new Date().toISOString(),
          };
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, `families/${userId}/children/${childId}/storyProgress`);
      }

      const sessions: ReadingSession[] = [];
      try {
        const sq = query(
          collection(db, 'families', userId, 'children', childId, 'sessions'),
          where('ownerId', '==', userId),
          limit(50)
        );
        const sSnap = await getDocs(sq);
        sSnap.forEach((docSnap) => {
          const s = docSnap.data();
          sessions.push({
            id: docSnap.id,
            dateKey: String(s.dateKey ?? today),
            minutes: Number(s.minutes ?? 0),
            storyId: String(s.storyId ?? 'creation'),
          });
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, `families/${userId}/children/${childId}/sessions`);
      }

      const completedVerseIds: string[] = [];
      try {
        const vq = query(
          collection(db, 'families', userId, 'children', childId, 'verseProgress'),
          where('ownerId', '==', userId),
          limit(30)
        );
        const vSnap = await getDocs(vq);
        vSnap.forEach((docSnap) => {
          const v = docSnap.data();
          if (v.solved) {
            completedVerseIds.push(String(v.verseId ?? docSnap.id));
          }
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, `families/${userId}/children/${childId}/verseProgress`);
      }

      const stickerPlacements: StickerPlacement[] = [];
      try {
        const stq = query(
          collection(db, 'families', userId, 'children', childId, 'placedStickers'),
          where('ownerId', '==', userId),
          limit(60)
        );
        const stSnap = await getDocs(stq);
        stSnap.forEach((docSnap) => {
          const st = docSnap.data();
          const cleaned = sanitizeStickerPlacement({
            id: docSnap.id,
            stickerId: st.stickerId,
            sceneId: st.sceneId,
            x: st.x,
            y: st.y,
            size: st.size,
            rotate: st.rotate,
            z: st.z,
          });
          if (cleaned) stickerPlacements.push(cleaned);
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, `families/${userId}/children/${childId}/placedStickers`);
      }

      loadedChildren.push(
        normalizeChildForToday(
          {
            id: childId,
            name: String(cd.name ?? controls.childName),
            avatarColor: sanitizeColor(cd.avatarColor),
            avatarIcon: sanitizeIcon(cd.avatarIcon),
            dailyLimitMinutes: Number(cd.dailyLimitMinutes ?? controls.dailyLimitMinutes),
            totalStars: Number(cd.totalStars ?? 0),
            streakDays: Number(cd.streakDays ?? 1),
            lastActiveDate: String(cd.lastActiveDate ?? today),
            todayMinutesUsed: Number(cd.todayMinutesUsed ?? 0),
            storyProgress,
            sessions: sessions.sort((a, b) => a.dateKey.localeCompare(b.dateKey)),
            completedVerseIds,
            stickerPlacements,
          },
          controls.childName,
          controls.dailyLimitMinutes
        )
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, childrenPath);
  }

  // If no children docs yet, migrate legacy top-level progress into child-1
  if (loadedChildren.length === 0) {
    const legacyProgress: Record<string, StoryProgress> = {};
    try {
      const pq = query(
        collection(db, 'families', userId, 'storyProgress'),
        where('ownerId', '==', userId),
        limit(30)
      );
      const pSnap = await getDocs(pq);
      pSnap.forEach((docSnap) => {
        const p = docSnap.data();
        legacyProgress[docSnap.id] = {
          storyId: String(p.storyId ?? docSnap.id),
          completed: Boolean(p.completed),
          lastPageIndex: Number(p.lastPageIndex ?? 0),
          bestQuizScore: Number(p.bestQuizScore ?? 0),
          totalQuizQuestions: Number(p.totalQuizQuestions ?? 3),
          starsEarned: Number(p.starsEarned ?? 0),
          updatedAtIso: new Date().toISOString(),
        };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `families/${userId}/storyProgress`);
    }

    const first = normalizeChildForToday(
      {
        id: 'child-1',
        name: controls.childName,
        avatarColor: 'sky',
        avatarIcon: 'sun',
        dailyLimitMinutes: controls.dailyLimitMinutes,
        totalStars: Number(data.totalStars ?? 0),
        streakDays: Number(data.streakDays ?? 1),
        lastActiveDate: String(data.lastActiveDate ?? today),
        todayMinutesUsed: Number(data.todayMinutesUsed ?? 0),
        storyProgress: legacyProgress,
        sessions: fallbackLocal.sessions,
      },
      controls.childName,
      controls.dailyLimitMinutes
    );
    await saveChildProfileCloud(userId, first);
    for (const p of Object.values(legacyProgress)) {
      await saveChildStoryProgressCloud(userId, first.id, p);
    }
    loadedChildren.push(first);
  }

  const preferredId = loadedChildren.some((c) => c.id === fallbackLocal.activeChildId)
    ? fallbackLocal.activeChildId
    : loadedChildren[0].id;

  return syncActiveChildMirrors({
    controls,
    activeChildId: preferredId,
    children: loadedChildren,
    readerPrefs: fallbackLocal.readerPrefs,
  });
}

export async function saveFamilyControlsCloud(
  userId: string,
  controls: ParentalControls
): Promise<void> {
  const familyPath = `families/${userId}`;
  const clean = sanitizeControls(controls);
  try {
    await updateDoc(doc(db, 'families', userId), {
      childName: clean.childName,
      dailyLimitMinutes: clean.dailyLimitMinutes,
      bedtimeEnabled: clean.bedtimeEnabled,
      bedtimeHour: clean.bedtimeHour,
      wakeHour: clean.wakeHour,
      parentPinHash: clean.parentPinHash,
      narrationVoice: clean.narrationVoice,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, familyPath);
  }
}

export async function saveChildProfileCloud(userId: string, child: ChildProfile): Promise<void> {
  const docPath = `families/${userId}/children/${child.id}`;
  const ref = doc(db, 'families', userId, 'children', child.id);
  const payload = {
    ownerId: userId,
    childId: child.id,
    name: child.name.trim().slice(0, 40) || 'Friend',
    avatarColor: sanitizeColor(child.avatarColor),
    avatarIcon: sanitizeIcon(child.avatarIcon),
    dailyLimitMinutes: Math.min(120, Math.max(5, Math.round(child.dailyLimitMinutes))),
    totalStars: Math.min(10000, Math.max(0, Math.round(child.totalStars))),
    streakDays: Math.min(3650, Math.max(0, Math.round(child.streakDays))),
    lastActiveDate: child.lastActiveDate,
    todayMinutesUsed: Math.min(1440, Math.max(0, Number(child.todayMinutesUsed.toFixed(2)))),
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        name: payload.name,
        avatarColor: payload.avatarColor,
        avatarIcon: payload.avatarIcon,
        dailyLimitMinutes: payload.dailyLimitMinutes,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function saveChildActivityCloud(
  userId: string,
  child: {
    id: string;
    totalStars: number;
    streakDays: number;
    lastActiveDate: string;
    todayMinutesUsed: number;
  }
): Promise<void> {
  const docPath = `families/${userId}/children/${child.id}`;
  try {
    await updateDoc(doc(db, 'families', userId, 'children', child.id), {
      totalStars: Math.min(10000, Math.max(0, Math.round(child.totalStars))),
      streakDays: Math.min(3650, Math.max(0, Math.round(child.streakDays))),
      lastActiveDate: child.lastActiveDate,
      todayMinutesUsed: Math.min(1440, Math.max(0, Number(child.todayMinutesUsed.toFixed(2)))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteChildCloud(
  userId: string,
  childId: string,
  storyIds: string[]
): Promise<void> {
  for (const storyId of storyIds) {
    const spPath = `families/${userId}/children/${childId}/storyProgress/${storyId}`;
    try {
      await deleteDoc(doc(db, 'families', userId, 'children', childId, 'storyProgress', storyId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, spPath);
    }
  }
  const cPath = `families/${userId}/children/${childId}`;
  try {
    await deleteDoc(doc(db, 'families', userId, 'children', childId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, cPath);
  }
}

export async function saveChildStoryProgressCloud(
  userId: string,
  childId: string,
  progress: StoryProgress
): Promise<void> {
  const docPath = `families/${userId}/children/${childId}/storyProgress/${progress.storyId}`;
  const ref = doc(db, 'families', userId, 'children', childId, 'storyProgress', progress.storyId);
  const safeTotal = Math.min(10, Math.max(1, Math.round(progress.totalQuizQuestions)));
  const safeBest = Math.min(safeTotal, Math.max(0, Math.round(progress.bestQuizScore)));
  const payload = {
    ownerId: userId,
    storyId: progress.storyId,
    completed: Boolean(progress.completed),
    lastPageIndex: Math.min(10, Math.max(0, Math.round(progress.lastPageIndex))),
    bestQuizScore: safeBest,
    totalQuizQuestions: safeTotal,
    starsEarned: Math.min(5, Math.max(0, Math.round(progress.starsEarned))),
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        completed: payload.completed,
        lastPageIndex: payload.lastPageIndex,
        bestQuizScore: payload.bestQuizScore,
        totalQuizQuestions: payload.totalQuizQuestions,
        starsEarned: payload.starsEarned,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function logChildReadingSessionCloud(
  userId: string,
  childId: string,
  session: ReadingSession
): Promise<void> {
  const safeId = session.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || `s-${Date.now()}`;
  const docPath = `families/${userId}/children/${childId}/sessions/${safeId}`;
  try {
    await setDoc(doc(db, 'families', userId, 'children', childId, 'sessions', safeId), {
      ownerId: userId,
      dateKey: session.dateKey,
      minutes: Math.min(180, Math.max(0.1, Number(session.minutes.toFixed(2)))),
      storyId: session.storyId.replace(/[^a-z0-9-]/g, '').slice(0, 40) || 'creation',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function resetChildStoryProgressCloud(
  userId: string,
  childId: string,
  storyIds: string[]
): Promise<void> {
  for (const storyId of storyIds) {
    const docPath = `families/${userId}/children/${childId}/storyProgress/${storyId}`;
    try {
      await deleteDoc(doc(db, 'families', userId, 'children', childId, 'storyProgress', storyId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }
}

export async function saveChildVerseProgressCloud(
  userId: string,
  childId: string,
  verseId: string,
  weekKey: string
): Promise<void> {
  const safeVerseId = verseId.replace(/[^a-z0-9-]/g, '').slice(0, 40) || 'creation';
  const safeWeek = /^[0-9]{4}-W[0-9]{2}$/.test(weekKey) ? weekKey : '2026-W01';
  const docPath = `families/${userId}/children/${childId}/verseProgress/${safeVerseId}`;
  const ref = doc(db, 'families', userId, 'children', childId, 'verseProgress', safeVerseId);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        weekKey: safeWeek,
        solved: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: userId,
        verseId: safeVerseId,
        weekKey: safeWeek,
        solved: true,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function saveChildStickerPlacementCloud(
  userId: string,
  childId: string,
  placement: StickerPlacement
): Promise<void> {
  const cleaned = sanitizeStickerPlacement(placement);
  if (!cleaned) return;
  const docPath = `families/${userId}/children/${childId}/placedStickers/${cleaned.id}`;
  const ref = doc(db, 'families', userId, 'children', childId, 'placedStickers', cleaned.id);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        sceneId: cleaned.sceneId,
        x: cleaned.x,
        y: cleaned.y,
        size: cleaned.size,
        rotate: cleaned.rotate,
        z: cleaned.z,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: userId,
        stickerId: cleaned.stickerId,
        sceneId: cleaned.sceneId,
        x: cleaned.x,
        y: cleaned.y,
        size: cleaned.size,
        rotate: cleaned.rotate,
        z: cleaned.z,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function deleteChildStickerPlacementCloud(
  userId: string,
  childId: string,
  placementId: string
): Promise<void> {
  const safeId = placementId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (!safeId) return;
  const docPath = `families/${userId}/children/${childId}/placedStickers/${safeId}`;
  try {
    await deleteDoc(doc(db, 'families', userId, 'children', childId, 'placedStickers', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function clearChildStickerSceneCloud(
  userId: string,
  childId: string,
  placementIds: string[]
): Promise<void> {
  for (const id of placementIds) {
    await deleteChildStickerPlacementCloud(userId, childId, id);
  }
}
