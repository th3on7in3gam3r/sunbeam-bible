import { AlbumSceneId, StoryProgress } from '../types/bible';
import { getWeeklyVerseInfo } from './memoryVerses';

export type StickerCategory = 'Stories' | 'Quizzes' | 'Verses';

export interface CollectibleSticker {
  id: string;
  name: string;
  category: StickerCategory;
  unlockLabel: string;
  accentColor: string;
  relatedStoryId?: string;
}

interface AlbumSceneDef {
  id: AlbumSceneId;
  label: string;
  subtitle: string;
}

export const ALBUM_SCENES: AlbumSceneDef[] = [
  {
    id: 'garden',
    label: 'Sunny Garden',
    subtitle: 'Green hills, blue stream, and wildflowers',
  },
  {
    id: 'ocean',
    label: 'Rainbow Cove',
    subtitle: 'Gentle waves, sandy beach, and a sky rainbow',
  },
  {
    id: 'starry',
    label: 'Starry Camp',
    subtitle: 'Cozy moonlight, twinkling stars, and soft meadow',
  },
];

export const STICKER_CATALOG: CollectibleSticker[] = [
  // 8 Story completion stickers
  {
    id: 'story-creation',
    name: 'Morning Sun',
    category: 'Stories',
    unlockLabel: 'Read Creation',
    accentColor: '#F59E0B',
    relatedStoryId: 'creation',
  },
  {
    id: 'story-noah',
    name: 'Rainbow Ark',
    category: 'Stories',
    unlockLabel: 'Read Noah’s Ark',
    accentColor: '#0EA5E9',
    relatedStoryId: 'noahs-ark',
  },
  {
    id: 'story-david',
    name: 'Brave Harp',
    category: 'Stories',
    unlockLabel: 'Read Brave David',
    accentColor: '#D97706',
    relatedStoryId: 'david-goliath',
  },
  {
    id: 'story-daniel',
    name: 'Sleepy Lion',
    category: 'Stories',
    unlockLabel: 'Read Daniel & Lions',
    accentColor: '#F97316',
    relatedStoryId: 'daniel-lions',
  },
  {
    id: 'story-jonah',
    name: 'Splashy Whale',
    category: 'Stories',
    unlockLabel: 'Read Jonah’s Fish',
    accentColor: '#14B8A6',
    relatedStoryId: 'jonah-big-fish',
  },
  {
    id: 'story-samaritan',
    name: 'Kind Heart',
    category: 'Stories',
    unlockLabel: 'Read Good Samaritan',
    accentColor: '#EC4899',
    relatedStoryId: 'good-samaritan',
  },
  {
    id: 'story-storm',
    name: 'Peace Sailboat',
    category: 'Stories',
    unlockLabel: 'Read Calming the Storm',
    accentColor: '#0284C7',
    relatedStoryId: 'jesus-calms-storm',
  },
  {
    id: 'story-children',
    name: 'Meadow Blossom',
    category: 'Stories',
    unlockLabel: 'Read Jesus & Kids',
    accentColor: '#10B981',
    relatedStoryId: 'jesus-loves-children',
  },
  {
    id: 'story-joseph',
    name: 'Rainbow Coat',
    category: 'Stories',
    unlockLabel: 'Read Joseph’s Coat',
    accentColor: '#F97316',
    relatedStoryId: 'josephs-coat',
  },
  {
    id: 'story-baby-jesus',
    name: 'Bethlehem Star',
    category: 'Stories',
    unlockLabel: 'Read Baby Jesus',
    accentColor: '#6366F1',
    relatedStoryId: 'baby-jesus',
  },
  {
    id: 'story-lost-sheep',
    name: 'Fluffy Lamb',
    category: 'Stories',
    unlockLabel: 'Read Lost Sheep',
    accentColor: '#14B8A6',
    relatedStoryId: 'lost-sheep',
  },
  {
    id: 'story-loaves',
    name: 'Sharing Basket',
    category: 'Stories',
    unlockLabel: 'Read Loaves & Fish',
    accentColor: '#F59E0B',
    relatedStoryId: 'loaves-and-fish',
  },

  // 6 Quiz champion stickers
  {
    id: 'quiz-starter',
    name: 'Bright Idea',
    category: 'Quizzes',
    unlockLabel: 'Try 1 story quiz',
    accentColor: '#EAB308',
  },
  {
    id: 'quiz-perfect',
    name: 'Gold Star',
    category: 'Quizzes',
    unlockLabel: 'Score 3/3 on any quiz',
    accentColor: '#F59E0B',
  },
  {
    id: 'quiz-harp',
    name: 'Joyful Bell',
    category: 'Quizzes',
    unlockLabel: 'Score on 2 quizzes',
    accentColor: '#8B5CF6',
  },
  {
    id: 'quiz-dove',
    name: 'Peace Dove',
    category: 'Quizzes',
    unlockLabel: 'Score on 3 quizzes',
    accentColor: '#38BDF8',
  },
  {
    id: 'quiz-crown',
    name: 'Shining Crown',
    category: 'Quizzes',
    unlockLabel: 'Score on 5 quizzes',
    accentColor: '#F59E0B',
  },
  {
    id: 'quiz-scholar',
    name: 'Star Lantern',
    category: 'Quizzes',
    unlockLabel: 'Score on 8+ quizzes',
    accentColor: '#10B981',
  },

  // 4 Weekly Memory Verse stickers
  {
    id: 'verse-seed',
    name: 'Sprout Seed',
    category: 'Verses',
    unlockLabel: 'Solve 1 memory verse',
    accentColor: '#22C55E',
  },
  {
    id: 'verse-scroll',
    name: 'Golden Scroll',
    category: 'Verses',
    unlockLabel: 'Solve 2 memory verses',
    accentColor: '#D97706',
  },
  {
    id: 'verse-rainbow-trophy',
    name: 'Rainbow Cup',
    category: 'Verses',
    unlockLabel: 'Solve 4 memory verses',
    accentColor: '#0EA5E9',
  },
  {
    id: 'verse-champion',
    name: 'Verse Star',
    category: 'Verses',
    unlockLabel: 'Solve this week’s verse',
    accentColor: '#6366F1',
  },
];

export const STORY_TO_STICKER_MAP: Record<string, string> = {
  creation: 'story-creation',
  'noahs-ark': 'story-noah',
  'david-goliath': 'story-david',
  'daniel-lions': 'story-daniel',
  'jonah-big-fish': 'story-jonah',
  'good-samaritan': 'story-samaritan',
  'jesus-calms-storm': 'story-storm',
  'jesus-loves-children': 'story-children',
  'josephs-coat': 'story-joseph',
  'baby-jesus': 'story-baby-jesus',
  'lost-sheep': 'story-lost-sheep',
  'loaves-and-fish': 'story-loaves',
};

export function getStickerById(id: string): CollectibleSticker | undefined {
  return STICKER_CATALOG.find((s) => s.id === id);
}

/**
 * Deterministically computes unlocked stickers from the child's real reading, quiz, and verse achievements.
 */
export function computeUnlockedStickerIds(
  storyProgress: Record<string, StoryProgress>,
  completedVerseIds: string[]
): Set<string> {
  const unlocked = new Set<string>();
  const progressList = Object.values(storyProgress);

  // Story completion stickers
  for (const [storyId, stickerId] of Object.entries(STORY_TO_STICKER_MAP)) {
    if (storyProgress[storyId]?.completed) {
      unlocked.add(stickerId);
    }
  }

  // Quiz stickers
  const quizzesWithScore = progressList.filter((p) => p.bestQuizScore > 0).length;
  const hasPerfectQuiz = progressList.some(
    (p) => p.totalQuizQuestions > 0 && p.bestQuizScore >= p.totalQuizQuestions
  );

  if (quizzesWithScore >= 1) unlocked.add('quiz-starter');
  if (hasPerfectQuiz) unlocked.add('quiz-perfect');
  if (quizzesWithScore >= 2) unlocked.add('quiz-harp');
  if (quizzesWithScore >= 3) unlocked.add('quiz-dove');
  if (quizzesWithScore >= 5) unlocked.add('quiz-crown');
  if (quizzesWithScore >= 8) unlocked.add('quiz-scholar');

  // Weekly Memory Verse stickers
  const solvedCount = new Set(completedVerseIds).size;
  const currentWeeklyId = getWeeklyVerseInfo().verse.id;
  if (solvedCount >= 1) unlocked.add('verse-seed');
  if (solvedCount >= 2) unlocked.add('verse-scroll');
  if (solvedCount >= 4) unlocked.add('verse-rainbow-trophy');
  if (completedVerseIds.includes(currentWeeklyId)) unlocked.add('verse-champion');

  return unlocked;
}
