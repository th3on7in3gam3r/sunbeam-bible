export type Testament = 'Old Testament' | 'New Testament';

export type NarrationVoice = 'Kore' | 'Puck' | 'Zephyr';

export type AppView =
  | 'home'
  | 'reader'
  | 'listen'
  | 'quizzes'
  | 'verses'
  | 'coloring'
  | 'stickers'
  | 'parents';

export type AlbumSceneId = 'garden' | 'ocean' | 'starry';

export type StickerSize = 'sm' | 'md' | 'lg';

export interface StickerPlacement {
  id: string;
  stickerId: string;
  sceneId: AlbumSceneId;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  size: StickerSize;
  rotate: number; // degrees -45..45
  z: number;
}

export type TextSizeMode = 'normal' | 'large' | 'xlarge';

export type AvatarColor = 'sky' | 'amber' | 'emerald' | 'coral' | 'indigo' | 'teal';

export type AvatarIcon = 'sun' | 'star' | 'heart' | 'cloud' | 'bird' | 'fish';

export interface StoryPage {
  heading: string;
  text: string;
  wonderNote: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  encouragement: string;
  hint: string;
}

export interface BibleStory {
  id: string;
  title: string;
  shortTitle: string;
  testament: Testament;
  reference: string;
  readMinutes: number;
  summary: string;
  themeColor: AvatarColor;
  imageUrl?: string;
  svgScene?: 'jonah' | 'children';
  imageAlt: string;
  memoryVerse: string;
  memoryReference: string;
  bigIdea: string;
  pages: StoryPage[];
  quiz: QuizQuestion[];
}

export interface StoryProgress {
  storyId: string;
  completed: boolean;
  lastPageIndex: number;
  bestQuizScore: number;
  totalQuizQuestions: number;
  starsEarned: number;
  updatedAtIso: string;
}

export interface ReadingSession {
  id: string;
  dateKey: string;
  minutes: number;
  storyId: string;
}

export interface ChildProfile {
  id: string;
  name: string;
  avatarColor: AvatarColor;
  avatarIcon: AvatarIcon;
  dailyLimitMinutes: number;
  totalStars: number;
  streakDays: number;
  lastActiveDate: string;
  todayMinutesUsed: number;
  storyProgress: Record<string, StoryProgress>;
  sessions: ReadingSession[];
  completedVerseIds: string[];
  stickerPlacements: StickerPlacement[];
}

export interface ReaderPreferences {
  textSize: TextSizeMode;
  calmMode: boolean;
  bedtimeMode: boolean;
  autoBedtimeEnabled: boolean;
  autoBedtimeStartHour: number;
  autoBedtimeEndHour: number;
  soundEnabled: boolean;
}

export interface ParentalControls {
  childName: string;
  dailyLimitMinutes: number;
  bedtimeEnabled: boolean;
  bedtimeHour: number;
  wakeHour: number;
  parentPinHash: string;
  narrationVoice: NarrationVoice;
}

export interface FamilyState {
  controls: ParentalControls;
  activeChildId: string;
  children: ChildProfile[];
  readerPrefs: ReaderPreferences;
  // Active child convenience mirrors (kept synced with activeChildId)
  totalStars: number;
  streakDays: number;
  lastActiveDate: string;
  todayMinutesUsed: number;
  storyProgress: Record<string, StoryProgress>;
  sessions: ReadingSession[];
  completedVerseIds: string[];
  stickerPlacements: StickerPlacement[];
}
