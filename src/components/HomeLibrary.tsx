import { useState, type CSSProperties } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Flame, Headphones, Sparkles, Star } from 'lucide-react';
import { getWeeklyVerseInfo } from '../data/memoryVerses';
import { computeUnlockedStickerIds, STICKER_CATALOG } from '../data/stickers';
import { BIBLE_STORIES, TOTAL_POSSIBLE_STARS } from '../data/stories';
import { BibleStory, FamilyState, Testament } from '../types/bible';
import { ChildAvatar } from './ChildAvatar';
import { StoryArtwork } from './StoryArtwork';
import versesArt from '../assets/home/verses.webp';
import stickersArt from '../assets/home/stickers.webp';
import coloringArt from '../assets/home/coloring.webp';
import prayerArt from '../assets/home/prayer.webp';
import journeyArt from '../assets/home/journey.webp';
import shelfArt from '../assets/home/shelf.webp';
import sunArt from '../assets/home/sun.webp';
import heroArt from '../assets/home/hero-banner.webp';
import heroArtSmall from '../assets/home/hero-banner-sm.webp';
import { canReadAloud, localRef, t, useLang } from '../i18n';

interface HomeLibraryProps {
  family: FamilyState;
  onOpenStory: (story: BibleStory) => void;
  onOpenQuiz: (story: BibleStory) => void;
  onOpenVerses: () => void;
  onOpenStickers: () => void;
  onOpenColoring: (storyId?: string) => void;
  onOpenListen?: (story?: BibleStory) => void;
  onOpenPrayer?: () => void;
  onSwitchChild: (childId: string) => void;
  remainingMinutes?: number;
}

type FilterOption = 'All' | Testament;

/** Leather color for each story's book spine on the shelf. */
const SPINE: Record<BibleStory['themeColor'], string> = {
  emerald: '#2f6b45',
  sky: '#2f5f9b',
  amber: '#a4472c',
  coral: '#6b3f8f',
  teal: '#23707a',
  indigo: '#3d4a8f',
};

export function HomeLibrary({
  family, onOpenStory, onOpenQuiz, onOpenVerses, onOpenStickers,
  onOpenColoring, onOpenListen, onOpenPrayer, onSwitchChild, remainingMinutes,
}: HomeLibraryProps) {
  const lang = useLang();
  const [filter, setFilter] = useState<FilterOption>('All');
  const weeklyVerse = getWeeklyVerseInfo();
  const weeklySolved = family.completedVerseIds.includes(weeklyVerse.verse.id);
  const unlockedStickerCount = computeUnlockedStickerIds(family.storyProgress, family.completedVerseIds).size;
  const completedCount = BIBLE_STORIES.filter((s) => family.storyProgress[s.id]?.completed).length;
  const timeLeft = remainingMinutes ?? Math.max(0, Math.ceil(family.controls.dailyLimitMinutes - family.todayMinutesUsed));
  const featuredStory = BIBLE_STORIES.find((s) => !family.storyProgress[s.id]?.completed) ?? BIBLE_STORIES[0];
  const featuredProgress = family.storyProgress[featuredStory.id];
  const hasStarted = (featuredProgress?.lastPageIndex ?? 0) > 0 || Boolean(featuredProgress?.completed);
  const visibleStories = filter === 'All' ? BIBLE_STORIES : BIBLE_STORIES.filter((s) => s.testament === filter);

  const stats = [
    { label: t('stories'), value: completedCount, of: BIBLE_STORIES.length, Icon: BookOpen, tone: 'sage' },
    { label: t('stars'), value: family.totalStars, of: TOTAL_POSSIBLE_STARS, Icon: Star, tone: 'gold' },
    { label: family.streakDays === 1 ? t('day streak') : t('days streak'), value: family.streakDays, Icon: Flame, tone: 'peach' },
    { label: t('min left'), value: timeLeft, Icon: Clock, tone: 'blue' },
  ];
  const activities = [
    { title: t('Memory verses'), detail: weeklySolved ? t('Play again') : localRef(weeklyVerse.verse.reference), art: versesArt, tone: 'lavender', action: onOpenVerses },
    { title: t('Sticker album'), detail: t('{n} of {total} collected', { n: unlockedStickerCount, total: STICKER_CATALOG.length }), art: stickersArt, tone: 'gold', action: onOpenStickers },
    { title: t('Coloring studio'), detail: t('{n} pictures to color', { n: BIBLE_STORIES.length }), art: coloringArt, tone: 'sage', action: () => onOpenColoring(featuredStory.id) },
    ...(onOpenPrayer ? [{ title: t('Bedtime prayer'), detail: t('End the day with God'), art: prayerArt, tone: 'night', action: onOpenPrayer }] : []),
  ];

  return (
    <div className="sb-home">
      {/* Greeting, open storybook and reading journey */}
      <section className="sb-hero" aria-label={t('Your next Bible adventure')}>
        <div
          className="sb-hero-panel"
          style={{ '--sb-hero-art': `url(${heroArt})`, '--sb-hero-art-sm': `url(${heroArtSmall})` } as CSSProperties}
        >
          <div className="sb-hero-copy">
            <h1>
              {t('Hello, {name}!', { name: family.controls.childName })}
              <img src={sunArt} alt="" aria-hidden="true" className="sb-hello-sun" />
            </h1>
            <p className="sb-hero-sub">{t('Your next Bible adventure')}</p>
            <p className="sb-up-next">
              <span>{t('Up next')}</span> {featuredStory.title}
            </p>
            <div className="sb-hero-actions">
              <button className="sb-btn sb-btn-primary" type="button" onClick={() => onOpenStory(featuredStory)}>
                <BookOpen aria-hidden="true" />
                {hasStarted ? t('Keep reading') : t('Start reading')}
                <ArrowRight aria-hidden="true" />
              </button>
              {onOpenListen && canReadAloud(lang) && (
                <button className="sb-btn sb-btn-light" type="button" onClick={() => onOpenListen(featuredStory)}>
                  <Headphones aria-hidden="true" /> {t('Listen along')}
                </button>
              )}
            </div>
            <button type="button" className="sb-quiz-link" onClick={() => onOpenQuiz(featuredStory)}>
              <Sparkles aria-hidden="true" /> {t('Try a Bible quiz')} <ArrowRight aria-hidden="true" />
            </button>
            {family.children.length > 1 && (
              <div className="sb-profile-switch" aria-label={t('Switch reader profile')}>
                <span>{t('Reading as')}</span>
                {family.children.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    className={`sb-profile ${child.id === family.activeChildId ? 'is-active' : ''}`}
                    aria-pressed={child.id === family.activeChildId}
                    onClick={() => onSwitchChild(child.id)}
                  >
                    <ChildAvatar color={child.avatarColor} icon={child.avatarIcon} size="sm" />
                    {child.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* The painted storybook in the banner opens today's story */}
          <button
            type="button"
            className="sb-hero-book"
            onClick={() => onOpenStory(featuredStory)}
            aria-label={t('Open the storybook: {title}', { title: featuredStory.title })}
          />
        </div>

        <aside className="sb-journey" aria-labelledby="sb-journey-title">
          <div className="sb-journey-head">
            <img src={journeyArt} alt="" aria-hidden="true" />
            <h2 id="sb-journey-title">{t('Your reading journey')}</h2>
          </div>
          <div className="sb-journey-grid">
            {stats.map(({ label, value, of, Icon, tone }) => (
              <div className={`sb-journey-stat sb-tone-${tone}`} key={label}>
                <span className="sb-journey-icon"><Icon aria-hidden="true" /></span>
                <span className="sb-journey-text">
                  <strong>
                    {value}
                    {of !== undefined && <small> / {of}</small>}
                  </strong>
                  <span>{label}</span>
                </span>
              </div>
            ))}
          </div>
        </aside>
      </section>

      {/* Illustrated activity cards */}
      <section className="sb-activities" aria-label={t('Explore and play')}>
        {activities.map(({ title, detail, art, tone, action }) => (
          <button type="button" key={title} className={`sb-activity sb-card-${tone}`} onClick={action}>
            <img src={art} alt="" aria-hidden="true" className="sb-activity-art" />
            <span className="sb-activity-text">
              <strong>{title}</strong>
              <span className="sb-activity-foot">
                <small>{detail}</small>
                <ArrowRight className="sb-activity-arrow" aria-hidden="true" />
              </span>
            </span>
          </button>
        ))}
      </section>

      {/* Bookshelf */}
      <section className="sb-library" aria-labelledby="sb-library-title">
        <div className="sb-library-header">
          <h2 id="sb-library-title">
            <img src={shelfArt} alt="" aria-hidden="true" /> {t('My Bible bookshelf')}
          </h2>
          <div role="group" aria-label={t('Filter stories by Testament')} className="sb-filters">
            {(['All', 'Old Testament', 'New Testament'] as FilterOption[]).map((tab) => (
              <button
                type="button"
                key={tab}
                aria-pressed={filter === tab}
                className={filter === tab ? 'is-active' : ''}
                onClick={() => setFilter(tab)}
              >
                {tab === 'All' ? t('All stories') : t(tab)}
              </button>
            ))}
          </div>
        </div>

        <div className="sb-shelf">
          {visibleStories.map((story) => {
            const prog = family.storyProgress[story.id];
            const isCompleted = Boolean(prog?.completed);
            const best = prog?.bestQuizScore ?? 0;
            return (
              <article className="sb-shelf-book" key={story.id} style={{ '--sb-spine': SPINE[story.themeColor] } as CSSProperties}>
                <button type="button" className="sb-shelf-cover" aria-label={t('Read {title}', { title: story.title })} onClick={() => onOpenStory(story)}>
                  <span className="sb-shelf-spine" aria-hidden="true" />
                  <StoryArtwork key={story.id} story={story} className="sb-shelf-art" />
                  {isCompleted && (
                    <span className="sb-completed"><CheckCircle2 aria-hidden="true" /> {t('Read')}</span>
                  )}
                </button>
                <div className="sb-shelf-label">
                  <h3>{story.title}</h3>
                  <p className="sb-shelf-meta">
                    <span><Clock aria-hidden="true" /> {t('{n} min', { n: story.readMinutes })}</span>
                    <span className="sb-quiz-score" aria-label={t('Best quiz score {n} of {total}', { n: best, total: story.quiz.length })}>
                      <Star aria-hidden="true" /> {best}/{story.quiz.length}
                    </span>
                  </p>
                  <div className="sb-shelf-actions">
                    <button type="button" className="sb-btn sb-btn-primary" onClick={() => onOpenStory(story)}>
                      {isCompleted ? t('Read again') : t('Read')} <ArrowRight aria-hidden="true" />
                    </button>
                    <button type="button" className="sb-btn sb-btn-quiz" onClick={() => onOpenQuiz(story)}>{t('Quiz')}</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
