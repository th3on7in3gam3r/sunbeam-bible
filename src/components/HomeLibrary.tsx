import { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Flame, Headphones, Heart, Moon, Palette, Play, Sparkles, Star } from 'lucide-react';
import { getWeeklyVerseInfo } from '../data/memoryVerses';
import { computeUnlockedStickerIds, STICKER_CATALOG } from '../data/stickers';
import { BIBLE_STORIES, TOTAL_POSSIBLE_STARS } from '../data/stories';
import { BibleStory, FamilyState, Testament } from '../types/bible';
import { ChildAvatar } from './ChildAvatar';
import { StoryArtwork } from './StoryArtwork';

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

export function HomeLibrary({
  family, onOpenStory, onOpenQuiz, onOpenVerses, onOpenStickers,
  onOpenColoring, onOpenListen, onOpenPrayer, onSwitchChild, remainingMinutes,
}: HomeLibraryProps) {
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
    { label: 'Stories read', value: completedCount, detail: `of ${BIBLE_STORIES.length} stories`, Icon: BookOpen, color: 'sage' },
    { label: 'Stars earned', value: family.totalStars, detail: `of ${TOTAL_POSSIBLE_STARS} stars`, Icon: Star, color: 'gold' },
    { label: 'Reading streak', value: family.streakDays, detail: family.streakDays === 1 ? 'day of reading' : 'days of reading', Icon: Flame, color: 'peach' },
    { label: 'Time left today', value: timeLeft, detail: 'minutes to explore', Icon: Clock, color: 'blue' },
  ];
  const activities = [
    { title: 'Memory verses', detail: weeklySolved ? 'Play again' : weeklyVerse.verse.reference, Icon: Heart, color: 'lavender', action: onOpenVerses },
    { title: 'Sticker album', detail: `${unlockedStickerCount} of ${STICKER_CATALOG.length} collected`, Icon: Star, color: 'gold', action: onOpenStickers },
    { title: 'Coloring studio', detail: `${BIBLE_STORIES.length} pictures to color`, Icon: Palette, color: 'sage', action: () => onOpenColoring(featuredStory.id) },
    ...(onOpenPrayer ? [{ title: 'Bedtime prayer', detail: 'End the day with God', Icon: Moon, color: 'night', action: onOpenPrayer }] : []),
  ];

  return (
    <div className="sb-home">
      <div className="sb-welcome-row">
        <div className="sb-greeting">
          <h1>Hello, {family.controls.childName}! <span aria-hidden="true">☀️</span></h1>
          <p>A new adventure in God's Word awaits.</p>
        </div>
        {family.children.length > 1 && (
          <div className="sb-profile-switch" aria-label="Switch reader profile">
            <span>Reading as</span>
            {family.children.map(child => (
              <button key={child.id} type="button" className={`sb-profile ${child.id === family.activeChildId ? 'is-active' : ''}`}
                aria-pressed={child.id === family.activeChildId} onClick={() => onSwitchChild(child.id)}>
                <ChildAvatar color={child.avatarColor} icon={child.avatarIcon} size="sm" />{child.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <section className="sb-hero" aria-label="Your next Bible adventure">
        <div className="sb-hero-copy">
          <span className="sb-eyebrow"><BookOpen aria-hidden="true" /> Your storybook adventure</span>
          <h2>Little hearts.<br/> <em>Big Bible stories.</em></h2>
          <p>Discover God's love, one beautiful story at a time. Turn the pages, listen along, and collect stars as you grow.</p>
          <div className="sb-hero-actions">
            <button className="sb-btn sb-btn-primary" type="button" onClick={() => onOpenStory(featuredStory)}><BookOpen aria-hidden="true" />{hasStarted ? 'Continue reading' : 'Read a story'}<ArrowRight aria-hidden="true" /></button>
            {onOpenListen && <button className="sb-btn sb-btn-light" type="button" onClick={() => onOpenListen(featuredStory)}><Headphones aria-hidden="true" /> Listen along</button>}
          </div>
          <button type="button" className="sb-quiz-link" onClick={() => onOpenQuiz(featuredStory)}><Sparkles aria-hidden="true"/> Try a Bible quiz <ArrowRight aria-hidden="true"/></button>
        </div>
        <button type="button" className="sb-hero-art" onClick={() => onOpenStory(featuredStory)} aria-label={`Read ${featuredStory.title}`}>
          <StoryArtwork key={featuredStory.id} story={featuredStory} className="sb-hero-image" />
          <span className="sb-next-story">
            <span className="sb-next-icon"><Play aria-hidden="true" fill="currentColor" /></span>
            <span><small>Up next · {featuredStory.reference}</small><strong>{featuredStory.title}</strong></span>
            <ArrowRight className="sb-next-arrow" aria-hidden="true" />
          </span>
        </button>
      </section>

      <section className="sb-progress" aria-label="Your reading progress">
        {stats.map(({ label, value, detail, Icon, color }) => (
          <div className="sb-stat" key={label}>
            <div className={`sb-stat-icon sb-tone-${color}`}><Icon aria-hidden="true" /></div>
            <div><span className="sb-stat-label">{label}</span><div className="sb-stat-value">{value} <small>{detail}</small></div></div>
          </div>
        ))}
      </section>

      <section className="sb-activities" aria-labelledby="sb-activities-title">
        <div className="sb-section-heading"><h2 id="sb-activities-title">Explore &amp; play</h2></div>
        <div className="sb-activity-grid">
          {activities.map(({ title, detail, Icon, color, action }) => (
            <button type="button" key={title} className={`sb-activity sb-tone-${color}`} onClick={action}>
              <span className="sb-activity-icon"><Icon aria-hidden="true" /></span>
              <span className="sb-activity-text"><strong>{title}</strong><small>{detail}</small></span>
              <ArrowRight className="sb-activity-arrow" aria-hidden="true"/>
            </button>
          ))}
        </div>
      </section>

      <section className="sb-library" aria-labelledby="sb-library-title">
        <div className="sb-library-header">
          <div className="sb-section-heading"><h2 id="sb-library-title">My Bible story shelf</h2><p>Pick a story and open a world of wonder.</p></div>
          <div role="group" aria-label="Filter stories by Testament" className="sb-filters">
            {(['All', 'Old Testament', 'New Testament'] as FilterOption[]).map(tab => (
              <button type="button" key={tab} aria-pressed={filter === tab} className={filter === tab ? 'is-active' : ''} onClick={() => setFilter(tab)}>{tab === 'All' ? 'All stories' : tab}</button>
            ))}
          </div>
        </div>

        <div className="sb-story-grid">
          {visibleStories.map(story => {
            const prog = family.storyProgress[story.id];
            const isCompleted = Boolean(prog?.completed);
            return (
              <article className="sb-story-card" key={story.id}>
                <button type="button" className="sb-story-cover" aria-label={`Read ${story.title}`} onClick={() => onOpenStory(story)}>
                  <StoryArtwork key={story.id} story={story} className="sb-cover-image" />
                  {isCompleted && <span className="sb-completed"><CheckCircle2 aria-hidden="true"/> Read</span>}
                </button>
                <div className="sb-story-body">
                  <div className="sb-story-meta"><span>{story.testament}</span><span><Clock aria-hidden="true"/> {story.readMinutes} min</span></div>
                  <h3>{story.title}</h3>
                  <p>{story.summary}</p>
                  <div className="sb-story-footer">
                    <span className="sb-quiz-score"><Star aria-hidden="true"/> {prog?.bestQuizScore ?? 0}/{story.quiz.length}</span>
                    <button type="button" className="sb-btn sb-btn-quiz" onClick={() => onOpenQuiz(story)}>Quiz</button>
                    <button type="button" className="sb-btn sb-btn-primary" onClick={() => onOpenStory(story)}>{isCompleted ? 'Read again' : 'Read'} <ArrowRight aria-hidden="true" /></button>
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
