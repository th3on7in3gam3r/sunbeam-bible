import '../studio.css';
import album from '../assets/home/stickers.webp';
import { CheckCircle2, Flame, Palette, Star } from 'lucide-react';
import { computeUnlockedStickerIds, STICKER_CATALOG, STORY_TO_STICKER_MAP } from '../data/stickers';
import { BIBLE_STORIES, TOTAL_POSSIBLE_STARS } from '../data/stories';
import { AlbumSceneId, BibleStory, FamilyState, StickerPlacement } from '../types/bible';
import { StickerAlbum } from './StickerAlbum';
import { StickerArt } from './StickerArt';
import { t, useLang } from '../i18n';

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
  useLang();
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
    <div className="creative">
      <header className="craft-heading">
        <img src={album} alt="" />
        <div>
          <h1>{t('My sticker album')}</h1>
          <p>{family.controls.childName} · {t('{n} of {total} stickers collected', { n: unlockedCount, total: STICKER_CATALOG.length })}</p>
        </div>
        <div className="craft-actions">
          <span><Star color="#ac7014" fill="#ffcf52" />{t('{n} stars', { n: family.totalStars })}</span>
          <span><Flame color="#b94821" fill="#ffb071" />{t('{n} day streak', { n: family.streakDays })}</span>
          <button onClick={onOpenColoring}><Palette /> {t('Color a page')}</button>
        </div>
      </header>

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
      <div className="craft-paper p-5 space-y-3">
        <div className="flex items-center justify-between text-sm font-semibold">
          <span className="text-slate-800">{t('Star Champion')} · {t('{n} of {total} stars', { n: family.totalStars, total: TOTAL_POSSIBLE_STARS })}</span>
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
      <section className="mt-7 space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">
          {t('Story badges')} <span className="text-sm font-sans tracking-normal">· {t('{n} of {total} stories read', { n: completedStories, total: BIBLE_STORIES.length })}</span>
        </h2>
        <div className="badge-grid grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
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
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-3 ${
                  earned
                    ? 'bg-white border-emerald-200 hover:border-emerald-400'
                    : 'bg-white border-stone-200 hover:border-amber-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  {stickerId ? (
                    <div className={earned ? '' : 'opacity-70'}>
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
                    {t('{best}/{total} quiz', { best, total })}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {story.shortTitle}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {earned ? t('Story Sticker Unlocked') : t('Tap to read & unlock')}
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
