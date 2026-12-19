import { Award, CheckCircle2, Flame, Palette, Star } from 'lucide-react';
import { computeUnlockedStickerIds, STICKER_CATALOG, STORY_TO_STICKER_MAP } from '../data/stickers';
import { BIBLE_STORIES, TOTAL_POSSIBLE_STARS } from '../data/stories';
import { AlbumSceneId, BibleStory, FamilyState, StickerPlacement } from '../types/bible';
import { StickerAlbum } from './StickerAlbum';
import { StickerArt } from './StickerArt';

interface ProgressShelfProps {
  family: FamilyState;
  onPlaceSticker: (placement: StickerPlacement) => void;
  onUpdatePlacement: (placement: StickerPlacement) => void;
  onRemovePlacement: (placementId: string) => void;
  onClearScene: (sceneId: AlbumSceneId) => void;
  onOpenStory: (story: BibleStory) => void;
  onOpenQuizzes: () => void;
  onOpenVerses: () => void;
  onOpenColoring: () => void;
}

export function ProgressShelf({
  family,
  onPlaceSticker,
  onUpdatePlacement,
  onRemovePlacement,
  onClearScene,
  onOpenStory,
  onOpenQuizzes,
  onOpenVerses,
  onOpenColoring,
}: ProgressShelfProps) {
  const completedStories = BIBLE_STORIES.filter(
    (s) => family.storyProgress[s.id]?.completed
  ).length;
  const percentComplete = Math.round(
    (family.totalStars / Math.max(1, TOTAL_POSSIBLE_STARS)) * 100
  );
  const unlockedCount = computeUnlockedStickerIds(
    family.storyProgress,
    family.completedVerseIds
  ).size;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      {/* Summary Header */}
      <div className="bg-gradient-to-br from-amber-50 via-white to-sky-50 border border-amber-200 rounded-3xl p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2.5">
          <p className="text-sm font-semibold text-amber-800">
            {family.controls.childName}’s Rewards & Stickers
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 text-balance">
            Your Sticker Reward Album
          </h1>
          <p className="text-slate-600 text-base max-w-xl">
            Collect Bible stickers by reading stories, answering quizzes, and solving the weekly Memory Verse game.
          </p>
          <button
            type="button"
            onClick={onOpenColoring}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 text-sm font-semibold hover:bg-amber-50 transition-colors cursor-pointer min-h-[40px]"
          >
            <Palette className="w-4 h-4 text-amber-600" />
            Printable Coloring Pages
          </button>
        </div>

        <div className="flex items-center gap-5 sm:gap-7 shrink-0">
          <div className="text-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-100 text-amber-500 flex items-center justify-center mx-auto mb-2 animate-wiggle-soft">
              <Star className="w-7 h-7 sm:w-8 sm:h-8 fill-amber-400" />
            </div>
            <p className="font-display text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
              {family.totalStars}
            </p>
            <p className="text-xs font-medium text-slate-500">Stars</p>
          </div>
          <div className="text-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-orange-100 text-orange-500 flex items-center justify-center mx-auto mb-2">
              <Flame className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>
            <p className="font-display text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
              {family.streakDays}
            </p>
            <p className="text-xs font-medium text-slate-500">Day Streak</p>
          </div>
          <div className="text-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-2">
              <Award className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>
            <p className="font-display text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
              {unlockedCount}/{STICKER_CATALOG.length}
            </p>
            <p className="text-xs font-medium text-slate-500">Stickers</p>
          </div>
        </div>
      </div>

      {/* Interactive Digital Sticker Album Canvas */}
      <StickerAlbum
        family={family}
        onPlaceSticker={onPlaceSticker}
        onUpdatePlacement={onUpdatePlacement}
        onRemovePlacement={onRemovePlacement}
        onClearScene={onClearScene}
        onOpenStory={onOpenStory}
        onOpenQuizzes={onOpenQuizzes}
        onOpenVerses={onOpenVerses}
      />

      {/* Overall Star Progress Meter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
        <div className="flex items-center justify-between text-sm font-semibold">
          <span className="text-slate-800">Journey to Star Champion · {completedStories}/{BIBLE_STORIES.length} stories read</span>
          <span className="text-sky-700 tabular-nums">{percentComplete}%</span>
        </div>
        <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-sky-500 via-emerald-500 to-amber-400 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, percentComplete)}%` }}
          />
        </div>
      </div>

      {/* Story Badges */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Story Badges
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BIBLE_STORIES.map((story) => {
            const p = family.storyProgress[story.id];
            const earned = Boolean(p?.completed);
            const best = p?.bestQuizScore ?? 0;
            const total = story.quiz.length;
            const stickerId = STORY_TO_STICKER_MAP[story.id];

            return (
              <button
                key={story.id}
                type="button"
                onClick={() => onOpenStory(story)}
                className={`p-5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-3 ${
                  earned
                    ? 'bg-white border-emerald-200 hover:border-emerald-400'
                    : 'bg-slate-50 border-slate-200 hover:border-sky-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  {stickerId ? (
                    <div className={earned ? '' : 'opacity-35 grayscale'}>
                      <StickerArt stickerId={stickerId} className="w-11 h-11" />
                    </div>
                  ) : (
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        earned ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {earned ? <CheckCircle2 className="w-5 h-5" /> : <Star className="w-5 h-5" />}
                    </div>
                  )}
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    {best}/{total} quiz
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {story.shortTitle}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {earned ? 'Story Sticker Unlocked' : 'Tap to read & unlock'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
