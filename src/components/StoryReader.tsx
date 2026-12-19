import { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { PageFlip } from 'page-flip';
import {
  ArrowLeft,
  ArrowRight,
  BookA,
  BookOpen,
  CheckCircle2,
  Feather,
  Headphones,
  Loader2,
  MessageCircleHeart,
  Moon,
  Palette,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getFamilyTalkPrompts } from '../data/familyTalk';
import {
  BIBLE_GLOSSARY,
  extractPageGlossaryWords,
  GlossaryEntry,
  lookupGlossaryWord,
} from '../data/bibleGlossary';
import { STORY_TO_STICKER_MAP } from '../data/stickers';
import { playChimeSound, playPageTurnSound } from '../lib/pageSound';
import { speakTextOnce, SpeechController } from '../lib/speak';
import {
  BibleStory,
  NarrationVoice,
  ReaderPreferences,
  TextSizeMode,
} from '../types/bible';
import { AudioNarrator } from './AudioNarrator';
import { InteractiveSceneExplorer } from './InteractiveSceneExplorer';
import {
  NightlightGlow,
  StarryNightlightBackdrop,
  StarryNightlightBar,
  StarryProjectorModal,
} from './StarryNightlight';
import { StickerArt } from './StickerArt';
import { StoryArtwork } from './StoryArtwork';
import { StorySceneArt } from './StorySceneArt';
import { canReadAloud, t, useLang } from '../i18n';

interface StoryReaderProps {
  story: BibleStory;
  initialPage: number;
  voice: NarrationVoice;
  readerPrefs: ReaderPreferences;
  isAutoBedtimeActive?: boolean;
  alreadyCompleted: boolean;
  onUpdateReaderPrefs: (patch: Partial<ReaderPreferences>) => void;
  onPageChange: (pageIndex: number) => void;
  onCompleteStory: () => void;
  onStartQuiz: () => void;
  onOpenStickers?: () => void;
  onOpenColoring?: (story: BibleStory) => void;
  onOpenListen?: (story: BibleStory) => void;
  onOpenPrayer?: () => void;
  onBackHome: () => void;
}

/**
 * Turn back one page. The library's flipPrev aims at a fixed point near the book's left edge,
 * which misses the page in the single-page (phone) layout, so there we go to the previous page directly.
 */
function turnBack(pf: PageFlip) {
  if (pf.getOrientation() !== 'portrait') {
    pf.flipPrev('bottom');
    return;
  }
  if (pf.getCurrentPageIndex() <= 0) return;
  // Internals: the visible page spans [left + pageWidth, left + 2 * pageWidth]; aim at its bottom-left corner.
  const lib = pf as unknown as {
    getSettings(): { disableFlipByClick: boolean };
    getRender(): { getRect(): { left: number; pageWidth: number; height: number } };
    flipController: { flip(pos: { x: number; y: number }): void };
  };
  const settings = lib.getSettings();
  const rect = lib.getRender().getRect();
  const keep = settings.disableFlipByClick;
  settings.disableFlipByClick = false;
  try {
    lib.flipController.flip({ x: rect.left + rect.pageWidth + 10, y: rect.height - 2 });
  } finally {
    settings.disableFlipByClick = keep;
  }
}

export function StoryReader({
  story,
  initialPage,
  voice,
  readerPrefs,
  isAutoBedtimeActive = false,
  alreadyCompleted,
  onUpdateReaderPrefs,
  onPageChange,
  onCompleteStory,
  onStartQuiz,
  onOpenStickers,
  onOpenColoring,
  onOpenListen,
  onOpenPrayer,
  onBackHome,
}: StoryReaderProps) {
  const lang = useLang();
  const totalBookPages = story.pages.length + 1; // 4 scenes + 1 finish memory-verse page
  const clampedStart = Math.min(story.pages.length - 1, Math.max(0, initialPage));

  const [pageIndex, setPageIndex] = useState(clampedStart);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [activeWordIdx, setActiveWordIdx] = useState<number | null>(null);
  const [isDraggingHintVisible, setIsDraggingHintVisible] = useState(true);
  const [exploreMode, setExploreMode] = useState(false);
  const [selectedGlossary, setSelectedGlossary] = useState<GlossaryEntry | null>(null);
  const [glossaryAudioState, setGlossaryAudioState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const glossarySpeechRef = useRef<SpeechController | null>(null);
  const [nightlightEnabled, setNightlightEnabled] = useState(true);
  const [nightlightGlow, setNightlightGlow] = useState<NightlightGlow>('cozy');
  const [nightlightChime, setNightlightChime] = useState(false);
  const [projectorOpen, setProjectorOpen] = useState(false);

  const isBedtime = Boolean(readerPrefs.bedtimeMode);
  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );
  // A fresh read opens on the hard cover; resuming mid-story skips straight to the page.
  const [coverState, setCoverState] = useState<'closed' | 'opening' | 'open'>(() =>
    clampedStart === 0 ? 'closed' : 'open'
  );
  const effectiveSoundEnabled = readerPrefs.soundEnabled && !isBedtime;

  const bookOuterRef = useRef<HTMLDivElement | null>(null);
  const artTemplateRef = useRef<HTMLDivElement | null>(null);
  const flipRef = useRef<PageFlip | null>(null);
  const hasCelebratedRef = useRef(false);
  const soundEnabledRef = useRef(effectiveSoundEnabled);
  soundEnabledRef.current = effectiveSoundEnabled;
  const onPageChangeRef = useRef(onPageChange);
  onPageChangeRef.current = onPageChange;
  const onCompleteStoryRef = useRef(onCompleteStory);
  onCompleteStoryRef.current = onCompleteStory;

  const isFinishPage = pageIndex >= story.pages.length;
  const currentStoryPage = story.pages[Math.min(pageIndex, story.pages.length - 1)];

  const pageWords = useMemo(
    () => currentStoryPage.text.split(/\s+/).filter(Boolean),
    [currentStoryPage.text]
  );

  const pageGlossaryWords = useMemo(
    // The tricky-word helper explains English words, so it only shows in English.
    () => (isFinishPage || lang !== 'en' ? [] : extractPageGlossaryWords(currentStoryPage.text)),
    [currentStoryPage.text, isFinishPage, lang]
  );

  const stopGlossarySpeech = () => {
    glossarySpeechRef.current?.stop();
    glossarySpeechRef.current = null;
    setGlossaryAudioState('idle');
  };

  useEffect(() => {
    stopGlossarySpeech();
    setSelectedGlossary(null);
    return () => stopGlossarySpeech();
  }, [story.id, pageIndex]);

  // Picture hotspots are English-only for now, so leave them when the language changes.
  useEffect(() => {
    if (lang !== 'en') setExploreMode(false);
  }, [lang]);

  const handleOpenGlossary = (entry: GlossaryEntry) => {
    stopGlossarySpeech();
    setSelectedGlossary(entry);
    if (effectiveSoundEnabled) {
      playChimeSound('pop');
    }
  };

  const handleSpeakGlossary = (entry: GlossaryEntry) => {
    if (glossaryAudioState !== 'idle') {
      stopGlossarySpeech();
      return;
    }
    glossarySpeechRef.current = speakTextOnce(
      `${entry.displayWord}. ${entry.meaning}`,
      voice,
      setGlossaryAudioState
    );
  };

  const handleBookClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    const wordEl = target?.closest('[data-glossary-word]') as HTMLElement | null;
    if (!wordEl) return;
    const key = wordEl.getAttribute('data-glossary-word');
    if (key && BIBLE_GLOSSARY[key]) {
      e.stopPropagation();
      handleOpenGlossary(BIBLE_GLOSSARY[key]);
    }
  };

  // Build isolated StPageFlip hardcover book whenever story, text size, or calm mode changes
  useEffect(() => {
    const outer = bookOuterRef.current;
    const artSource = artTemplateRef.current;
    if (!outer || !artSource) return;

    // Tear down any previous instance cleanly
    if (flipRef.current) {
      try {
        flipRef.current.destroy();
      } catch {
        // Ignore teardown issues on strict re-mount
      }
      flipRef.current = null;
    }
    outer.innerHTML = '';

    const bookMount = document.createElement('div');
    bookMount.className = 'w-full mx-auto';
    outer.appendChild(bookMount);

    const paperBg = isBedtime
      ? '#F3E2C1'
      : readerPrefs.calmMode
        ? '#F6F3EB'
        : '#FFFDF7';
    const borderCol = isBedtime
      ? '#D4BC94'
      : readerPrefs.calmMode
        ? '#DDD6C7'
        : '#E3D6BA';
    const textClass =
      readerPrefs.textSize === 'xlarge'
        ? 'text-[20px] sm:text-[22px] leading-[1.82]'
        : readerPrefs.textSize === 'large'
          ? 'text-[18px] sm:text-[19px] leading-[1.76]'
          : 'text-[15.5px] sm:text-[16.5px] leading-[1.7]';
    const calmLeading = readerPrefs.calmMode ? 'tracking-[0.012em]' : '';

    // Paper colors live in CSS variables on the outer frame: the flip library rewrites each
    // page's inline style while it animates, so colors set on the page itself would vanish.
    outer.style.setProperty('--sb-paper', paperBg);
    outer.style.setProperty('--sb-paper-border', borderCol);
    outer.style.setProperty(
      '--sb-paper-finish',
      isBedtime ? '#F3E2C1' : readerPrefs.calmMode ? '#F2EFE6' : '#FFFBEB'
    );

    const pageNodes: HTMLElement[] = [];

    // Pages 0..3: Story scenes with cloned artwork + word spans for read-along highlighting
    story.pages.forEach((pg, idx) => {
      const pageEl = document.createElement('div');
      pageEl.className = 'sb-book-page overflow-hidden select-none';
      // Even pages sit on the left of a two-page spread, odd pages on the right.
      pageEl.dataset.side = idx % 2 === 0 ? 'left' : 'right';

      const inner = document.createElement('div');
      inner.className = 'flex flex-col h-full min-h-0';

      // Artwork frame (top 42%)
      const artWrap = document.createElement('div');
      artWrap.className = `relative w-full h-[42%] min-h-[150px] overflow-hidden shrink-0 ${
        isBedtime ? 'bg-[#3B2D1E] bedtime-art-filter' : 'bg-sky-50'
      }`;
      const templateSlot = artSource.querySelector(`[data-scene-slot="${idx}"]`);
      if (templateSlot) {
        artWrap.appendChild(templateSlot.cloneNode(true));
      }
      const cornerBadge = document.createElement('div');
      cornerBadge.className =
        'absolute bottom-2 left-3 text-[11px] font-semibold text-white bg-slate-900/55 backdrop-blur-xs px-2.5 py-0.5 rounded-full pointer-events-none';
      cornerBadge.textContent = t('Scene {n} of {total}', { n: idx + 1, total: story.pages.length });
      artWrap.appendChild(cornerBadge);
      inner.appendChild(artWrap);

      // Text body (bottom 54%)
      const content = document.createElement('div');
      content.className = 'flex-1 min-h-0 p-4 sm:p-5 flex flex-col justify-between gap-2 overflow-y-auto';

      const topText = document.createElement('div');
      topText.className = 'space-y-2';

      const titleEl = document.createElement('h2');
      titleEl.className = 'font-display text-xl sm:text-2xl font-bold leading-tight';
      titleEl.style.color = isBedtime ? '#3B2A18' : '#0F172A';
      titleEl.textContent = pg.heading;
      topText.appendChild(titleEl);

      const proseEl = document.createElement('p');
      proseEl.className = `${textClass} ${calmLeading} text-left`;
      proseEl.style.color = isBedtime ? '#3B2A18' : '#334155';
      proseEl.setAttribute('data-page-prose', String(idx));

      pg.text.split(/\s+/).filter(Boolean).forEach((word, wIdx) => {
        const span = document.createElement('span');
        span.setAttribute('data-word-idx', String(wIdx));
        const gloss = lang === 'en' ? lookupGlossaryWord(word) : null;
        if (gloss) {
          span.setAttribute('data-glossary-word', gloss.word);
          span.setAttribute('title', t('Tap to learn "{word}"', { word: gloss.displayWord }));
          span.className = isBedtime
            ? 'inline transition-colors duration-150 rounded px-0.5 cursor-pointer underline decoration-dotted underline-offset-4 decoration-amber-600/80 hover:bg-amber-200/60'
            : 'inline transition-colors duration-150 rounded px-0.5 cursor-pointer underline decoration-dotted underline-offset-4 decoration-sky-500/80 hover:bg-sky-100';
        } else {
          span.className = 'inline transition-colors duration-150 rounded';
        }
        span.textContent = word;
        proseEl.appendChild(span);
        proseEl.appendChild(document.createTextNode(' '));
      });
      topText.appendChild(proseEl);
      content.appendChild(topText);

      const wonder = document.createElement('div');
      if (isBedtime) {
        wonder.className = 'rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed border';
        wonder.style.backgroundColor = '#EBD3AA';
        wonder.style.borderColor = '#D4BC94';
        wonder.style.color = '#3B2A18';
      } else {
        wonder.className = readerPrefs.calmMode
          ? 'rounded-xl bg-[#EAE5D7] px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 leading-relaxed'
          : 'rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs sm:text-sm text-amber-950 leading-relaxed';
      }
      wonder.textContent = pg.wonderNote;
      content.appendChild(wonder);

      // Soft visual curl affordance at bottom-right
      const curlHint = document.createElement('div');
      curlHint.className = 'flex items-center justify-between text-[11px] font-medium pt-1';
      curlHint.style.color = isBedtime ? '#7D6040' : '#94A3B8';
      curlHint.innerHTML = `<span>${story.shortTitle}</span><span>${t('Drag corner to flip')} &rarr;</span>`;
      content.appendChild(curlHint);

      inner.appendChild(content);
      pageEl.appendChild(inner);
      pageNodes.push(pageEl);
    });

    // Final Page: Memory Verse & Completion Celebration
    const doneEl = document.createElement('div');
    doneEl.className = 'sb-book-page is-finish overflow-hidden select-none';
    doneEl.dataset.side = story.pages.length % 2 === 0 ? 'left' : 'right';
    const doneTitleColor = isBedtime ? '#3B2A18' : '#0F172A';
    const doneCardBg = isBedtime ? '#FAF0DA' : '#FFFFFF';
    const doneCardBorder = isBedtime ? '#D4BC94' : '#BAE6FD';
    const doneRefColor = isBedtime ? '#8A5A2B' : '#0369A1';
    const doneLessonBg = isBedtime ? '#EBD3AA' : '#ECFDF5';
    const doneLessonBorder = isBedtime ? '#D4BC94' : '#A7F3D0';
    doneEl.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center p-6 sm:p-8 text-center space-y-5">
        <div class="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-3xl font-bold shadow-xs">
          &#10003;
        </div>
        <div class="space-y-1.5">
          <p class="text-xs font-semibold" style="color: ${isBedtime ? '#5E4325' : '#047857'}">
            ${alreadyCompleted ? t('Story Complete!') : t('You earned a Reading Star!')}
          </p>
          <h2 class="font-display text-2xl sm:text-3xl font-bold" style="color: ${doneTitleColor}">
            ${isBedtime ? t('Sweet dreams, Explorer!') : t('Great job, Explorer!')}
          </h2>
        </div>
        <div class="w-full max-w-sm rounded-2xl border p-5 text-left space-y-1.5" style="background:${doneCardBg};border-color:${doneCardBorder}">
          <p class="text-xs font-semibold" style="color:${doneRefColor}">${t('Memory Verse')} · ${story.memoryReference}</p>
          <p class="font-display text-lg font-bold leading-snug" style="color:${doneTitleColor}">&ldquo;${story.memoryVerse}&rdquo;</p>
        </div>
        <div class="w-full max-w-sm rounded-2xl border p-4 text-left text-sm leading-relaxed" style="background:${doneLessonBg};border-color:${doneLessonBorder};color:${doneTitleColor}">
          <span class="font-semibold">${t('What we learned:')} </span>${story.bigIdea}
        </div>
      </div>
    `;
    pageNodes.push(doneEl);

    // A two-page spread needs an even page count. With an odd count the library turns
    // the last page into a stiff board, so add a plain endpaper to keep every turn a soft curl.
    if (pageNodes.length % 2 === 1) {
      const endEl = document.createElement('div');
      endEl.className = 'sb-book-page is-endpaper overflow-hidden select-none';
      endEl.dataset.side = 'right';
      endEl.setAttribute('aria-hidden', 'true');
      endEl.innerHTML = `<div class="h-full flex items-center justify-center"><span class="sb-book-endmark">${t('The End')}</span></div>`;
      pageNodes.push(endEl);
    }

    const startIdx = Math.min(pageNodes.length - 1, Math.max(0, pageIndex));

    const pf = new PageFlip(bookMount, {
      width: 520,
      height: 640,
      size: 'stretch',
      minWidth: 290,
      maxWidth: 680,
      minHeight: 440,
      maxHeight: 740,
      // With "reduce motion" on, pages change almost instantly instead of curling.
      drawShadow: !reducedMotion,
      maxShadowOpacity: isBedtime ? 0.14 : readerPrefs.calmMode ? 0.16 : 0.27,
      flippingTime: reducedMotion ? 1 : isBedtime ? 820 : readerPrefs.calmMode ? 520 : 740,
      usePortrait: true,
      showCover: false,
      startPage: startIdx,
      autoSize: true,
      mobileScrollSupport: true,
      swipeDistance: 22,
      clickEventForward: true,
      useMouseEvents: true,
      disableFlipByClick: true, // keep clicks safe; dragging corners or using big buttons flips cleanly!
    });

    pf.on('flip', (e) => {
      // The endpaper after the finish page counts as the finish page.
      const nextIdx = Math.min(Number(e.data), story.pages.length);
      setIsDraggingHintVisible(false);
      setActiveWordIdx(null);
      if (soundEnabledRef.current) {
        playPageTurnSound();
      }
      setPageIndex(nextIdx);
      if (nextIdx < story.pages.length) {
        onPageChangeRef.current(nextIdx);
      } else {
        onCompleteStoryRef.current();
        if (soundEnabledRef.current) {
          playChimeSound('win');
        }
        if (!hasCelebratedRef.current) {
          hasCelebratedRef.current = true;
          confetti({
            disableForReducedMotion: true,
            particleCount: 80,
            spread: 72,
            origin: { y: 0.65 },
            colors: ['#0EA5E9', '#FBBF24', '#10B981', '#F97316'],
          });
        }
      }
    });

    pf.loadFromHTML(pageNodes);
    flipRef.current = pf;

    // Phones: a slow sideways finger drag should turn the page. The library springs a drag back
    // unless it travels past the book's left edge, and the browser may claim it as a scroll first.
    // So once a drag is clearly sideways we keep it, and on release we turn the page ourselves.
    // Up-and-down still scrolls; quick flicks are still handled by the library.
    let touchStartPt: { x: number; y: number; at: number; page: number } | null = null;
    let claimed = false;
    const onTouchStart = (e: TouchEvent) => {
      const t0 = e.touches[0];
      touchStartPt = t0 ? { x: t0.clientX, y: t0.clientY, at: Date.now(), page: pf.getCurrentPageIndex() } : null;
      claimed = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      const t0 = e.touches[0];
      if (!touchStartPt || !t0) return;
      const dx = Math.abs(t0.clientX - touchStartPt.x);
      const dy = Math.abs(t0.clientY - touchStartPt.y);
      if (!claimed && dx > 8 && dx > dy) claimed = true;
      if (claimed) {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation(); // the library doesn't half-fold the page; we turn it on release
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      const start = touchStartPt;
      const t0 = e.changedTouches[0];
      touchStartPt = null;
      if (!claimed || !start || !t0) return;
      claimed = false;
      const dx = t0.clientX - start.x;
      window.setTimeout(() => {
        // Skip if the library already turned it (quick flick).
        if (flipRef.current !== pf || (pf as unknown as { getState(): string }).getState() !== 'read' || pf.getCurrentPageIndex() !== start.page) return;
        if (dx < -36) pf.flipNext('bottom');
        else if (dx > 36) turnBack(pf);
      }, 30);
    };
    bookMount.addEventListener('touchstart', onTouchStart, { passive: true });
    bookMount.addEventListener('touchmove', onTouchMove, { passive: false });
    bookMount.addEventListener('touchend', onTouchEnd, { passive: true });
    // The spine shadow sits in the middle of a two-page spread, or on the left of a single page.
    outer.dataset.orientation = pf.getOrientation();
    pf.on('changeOrientation', (e) => {
      outer.dataset.orientation = String(e.data);
    });

    return () => {
      bookMount.removeEventListener('touchstart', onTouchStart);
      bookMount.removeEventListener('touchmove', onTouchMove);
      bookMount.removeEventListener('touchend', onTouchEnd);
      try {
        pf.destroy();
      } catch {
        // Ignore teardown issues
      }
      flipRef.current = null;
    };
  }, [story.id, readerPrefs.textSize, readerPrefs.calmMode, readerPrefs.bedtimeMode, lang]);

  // Synchronize read-along word highlighting directly inside PageFlip DOM nodes without re-mounting
  useEffect(() => {
    const outer = bookOuterRef.current;
    if (!outer) return;

    const highlighted = outer.querySelectorAll('[data-word-active="true"]');
    highlighted.forEach((node) => {
      node.removeAttribute('data-word-active');
      node.classList.remove('bg-amber-200', 'text-slate-950', 'font-semibold');
    });

    if (activeWordIdx === null || isFinishPage) return;

    const activeSpans = outer.querySelectorAll(
      `[data-page-prose="${pageIndex}"] [data-word-idx="${activeWordIdx}"]`
    );
    activeSpans.forEach((node) => {
      node.setAttribute('data-word-active', 'true');
      node.classList.add('bg-amber-200', 'text-slate-950', 'font-semibold');
    });
  }, [activeWordIdx, pageIndex, isFinishPage]);

  // Paper edges on each side of the book show how far through the story the child is.
  useEffect(() => {
    const outer = bookOuterRef.current;
    if (!outer) return;
    const read = Math.min(4, Math.ceil(pageIndex / 2));
    const left = Math.min(4, Math.ceil((totalBookPages - 1 - pageIndex) / 2));
    const paper = isBedtime ? '#E6D0A8' : '#FBF6EA';
    const line = isBedtime ? '#B89A6E' : '#D9CBAE';
    const layers: string[] = [];
    for (let n = 1; n <= read; n += 1) {
      layers.push(`${-3 * n}px ${n}px 0 -1px ${paper}`, `${-3 * n}px ${n}px 0 0 ${line}`);
    }
    for (let n = 1; n <= left; n += 1) {
      layers.push(`${3 * n}px ${n}px 0 -1px ${paper}`, `${3 * n}px ${n}px 0 0 ${line}`);
    }
    outer.style.setProperty('--sb-page-edges', layers.join(', ') || 'none');
  }, [pageIndex, totalBookPages, isBedtime, story.id]);

  useEffect(() => {
    setCoverState(clampedStart === 0 ? 'closed' : 'open');
    // Only a new story brings the cover back.
  }, [story.id]);

  const handleOpenCover = () => {
    if (coverState !== 'closed') return;
    if (effectiveSoundEnabled) playPageTurnSound();
    setCoverState('opening');
    window.setTimeout(() => setCoverState('open'), reducedMotion ? 220 : 950);
  };

  const handleFlipPrev = () => {
    if (flipRef.current) {
      turnBack(flipRef.current);
    } else if (pageIndex > 0) {
      setPageIndex(pageIndex - 1);
    }
  };

  const handleFlipNext = () => {
    if (flipRef.current) {
      flipRef.current.flipNext('bottom');
    } else if (pageIndex + 1 < totalBookPages) {
      setPageIndex(pageIndex + 1);
    }
  };

  const handleJumpTo = (idx: number) => {
    const safe = Math.min(totalBookPages - 1, Math.max(0, idx));
    if (flipRef.current) {
      flipRef.current.flip(safe, 'bottom');
    } else {
      setPageIndex(safe);
    }
  };

  const handleAudioEnded = () => {
    if (!autoAdvance) return;
    if (pageIndex + 1 < totalBookPages) {
      handleFlipNext();
    }
  };

  const readerBody = (
    <div
      className={`min-h-[calc(100vh-4rem)] transition-colors duration-300 ${
        isBedtime
          ? nightlightEnabled
            ? 'bg-transparent'
            : 'bg-[#241B12]'
          : readerPrefs.calmMode
            ? 'bg-[#F2EFE6]'
            : 'sb-reader-day'
      }`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5">
        {/* Top toolbar: back, reading comfort controls, and scene count */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className={`inline-flex items-center gap-2 text-sm font-semibold transition-colors cursor-pointer min-h-[40px] ${
              isBedtime
                ? 'text-[#E8D5B5] hover:text-amber-300'
                : 'text-slate-600 hover:text-sky-700'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            {t('Back to Stories')}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {/* Text size switcher */}
            <div
              role="group"
              aria-label={t('Story text size')}
              className={`inline-flex items-center p-1 border rounded-xl ${
                isBedtime
                  ? 'bg-[#33261A] border-[#59432B]'
                  : 'bg-white border-slate-200'
              }`}
            >
              {(['normal', 'large', 'xlarge'] as TextSizeMode[]).map((sz, i) => {
                const active = readerPrefs.textSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => onUpdateReaderPrefs({ textSize: sz })}
                    aria-label={t(sz === 'normal' ? 'Normal text size' : sz === 'large' ? 'Large text size' : 'Extra large text size')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer min-w-[34px] ${
                      i === 0 ? 'text-xs' : i === 1 ? 'text-sm' : 'text-base'
                    } ${
                      isBedtime
                        ? active
                          ? 'bg-amber-700 text-[#FFF8EA]'
                          : 'text-[#C8B292] hover:text-[#F5E6CC]'
                        : active
                          ? 'bg-sky-100 text-sky-800'
                          : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    A
                  </button>
                );
              })}
            </div>

            {/* Bedtime Story Mode toggle */}
            <button
              type="button"
              onClick={() => onUpdateReaderPrefs({ bedtimeMode: !isBedtime })}
              aria-pressed={isBedtime}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                isBedtime
                  ? 'bg-amber-500 border-amber-400 text-[#241B12] shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-amber-50 hover:border-amber-300'
              }`}
            >
              <Moon className={`w-3.5 h-3.5 ${isBedtime ? 'fill-current' : ''}`} />
              {isBedtime ? (isAutoBedtimeActive ? t('Bedtime (Auto)') : t('Bedtime: On')) : t('Bedtime Mode')}
            </button>

            {/* Calmer reading mode toggle */}
            <button
              type="button"
              onClick={() => onUpdateReaderPrefs({ calmMode: !readerPrefs.calmMode })}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                isBedtime
                  ? readerPrefs.calmMode
                    ? 'bg-[#59432B] border-[#826340] text-[#FAF0DA]'
                    : 'bg-[#33261A] border-[#59432B] text-[#E8D5B5] hover:bg-[#423222]'
                  : readerPrefs.calmMode
                    ? 'bg-[#E5DEC9] border-[#C9BEA0] text-slate-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Feather className="w-3.5 h-3.5" />
              {readerPrefs.calmMode ? t('Calm Mode: On') : t('Calm Mode')}
            </button>

            {/* Interactive Picture Hotspot Explorer toggle */}
            {/* Picture hotspots are English-only for now. */}
            {!isFinishPage && lang === 'en' && (
              <button
                type="button"
                onClick={() => {
                  setExploreMode((prev) => !prev);
                  if (effectiveSoundEnabled) playChimeSound('sparkle');
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                  isBedtime
                    ? exploreMode
                      ? 'bg-amber-500 border-amber-400 text-[#241B12]'
                      : 'bg-[#3B2D1E] border-[#75583B] text-amber-200 hover:bg-[#4C3A27]'
                    : exploreMode
                      ? 'bg-amber-400 border-amber-500 text-slate-950 shadow-xs'
                      : 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {exploreMode ? t('Back to Book') : t('Explore Picture')}
              </button>
            )}

            {/* Page sound toggle */}
            <button
              type="button"
              onClick={() => {
                if (isBedtime) return;
                onUpdateReaderPrefs({ soundEnabled: !readerPrefs.soundEnabled });
              }}
              disabled={isBedtime}
              aria-label={
                isBedtime
                  ? t('Sound effects muted in Bedtime Mode')
                  : readerPrefs.soundEnabled
                    ? t('Mute page turn sound')
                    : t('Enable page turn sound')
              }
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap min-h-[38px] ${
                isBedtime
                  ? 'bg-[#33261A] border-[#4D3B28] text-[#C8B292] cursor-not-allowed opacity-90'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer'
              }`}
            >
              {effectiveSoundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-sky-600" />
              ) : (
                <VolumeX className={`w-3.5 h-3.5 ${isBedtime ? 'text-amber-400' : 'text-slate-400'}`} />
              )}
              {isBedtime ? t('Quiet (Bedtime)') : readerPrefs.soundEnabled ? t('Sound On') : t('Muted')}
            </button>

            {onOpenListen && canReadAloud(lang) && (
              <button
                type="button"
                onClick={() => onOpenListen(story)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                  isBedtime
                    ? 'bg-[#3B2D1E] border-[#75583B] text-amber-200 hover:bg-[#4C3A27]'
                    : 'bg-[#171C2E] border-[#171C2E] text-amber-200 hover:bg-[#232B45]'
                }`}
              >
                <Headphones className="w-3.5 h-3.5 text-amber-300" />
                {t('Listen')}
              </button>
            )}
          </div>
        </div>

        {/* Hidden React SVG/Image template bank cloned cleanly into PageFlip DOM */}
        <div ref={artTemplateRef} className="hidden" aria-hidden="true">
          {story.pages.map((pg, idx) => (
            <div key={pg.heading} data-scene-slot={idx} className="w-full h-full">
              <StorySceneArt story={story} pageIndex={idx} className="w-full h-full" />
            </div>
          ))}
        </div>

        {/* Story title line */}
        <div className={coverState !== 'open' && !exploreMode ? 'sr-only' : 'flex flex-wrap items-baseline justify-between gap-2'}>
          <h1
            className={`font-display text-2xl sm:text-3xl font-bold ${
              isBedtime ? 'text-[#FAF0DA]' : 'text-slate-900'
            }`}
          >
            {story.title}
          </h1>
          <span
            className={`text-xs sm:text-sm font-medium tabular-nums ${
              isBedtime ? 'text-[#D6BE99]' : 'text-slate-500'
            }`}
          >
            {story.reference} · {isFinishPage ? t('Story Complete') : t('Scene {n} of {total}', { n: pageIndex + 1, total: story.pages.length })}
            {isBedtime ? ` · ${t('Warm Amber Bedtime Mode')}` : ''}
          </span>
        </div>

        {/* Bedtime Starry Sky Nightlight controls */}
        {isBedtime && (
          <StarryNightlightBar
            enabled={nightlightEnabled}
            glow={nightlightGlow}
            whisperChime={nightlightChime}
            onToggleEnabled={() => setNightlightEnabled((prev) => !prev)}
            onChangeGlow={setNightlightGlow}
            onToggleWhisperChime={() => setNightlightChime((prev) => !prev)}
            onOpenProjector={() => setProjectorOpen(true)}
          />
        )}

        {/* Interactive Explore Picture Mode (when toggled) */}
        {exploreMode && !isFinishPage && (
          <InteractiveSceneExplorer
            story={story}
            pageIndex={pageIndex}
            voice={voice}
            soundEnabled={effectiveSoundEnabled}
            calmMode={readerPrefs.calmMode}
            bedtimeMode={isBedtime}
            onClose={() => setExploreMode(false)}
          />
        )}

        {/* Interactive Real Corner-Curl PageFlip Storybook */}
        <div
          className={`rounded-3xl p-2 sm:p-4 border transition-colors ${
            exploreMode && !isFinishPage ? 'hidden' : ''
          } ${
            isBedtime
              ? 'bg-[#2F2419] border-[#59432B]'
              : readerPrefs.calmMode
                ? 'bg-[#E9E3D3] border-[#D7CEB6]'
                : 'sb-reader-frame'
          }`}
        >
          <div className="relative sb-book-stage" data-cover={coverState}>
            <div
              inert={coverState !== 'open'}
              ref={bookOuterRef}
              onClick={handleBookClick}
              className="sb-book w-full min-h-[450px] flex items-center justify-center"
            />
            {coverState !== 'open' && (
              <div
                className={`sb-book-cover ${coverState === 'opening' ? 'is-opening' : ''} ${
                  reducedMotion ? 'is-reduced' : ''
                } ${isBedtime ? 'is-bedtime' : ''}`}
              >
                <button
                  type="button"
                  onClick={handleOpenCover}
                  disabled={coverState === 'opening'}
                  aria-label={t('Open the book: {title}', { title: story.title })}
                  data-story={story.id}
                  className="sb-book-cover-face"
                >
                  <span className="sb-book-cover-art">
                    <StoryArtwork story={story} className="w-full h-full" />
                  </span>
                  <span aria-hidden="true" className="sb-binding" />
                  <span aria-hidden="true" className="sb-bookmark" />
                  <span className="sb-cover-copy">
                    <span className="sb-book-cover-ref">{story.reference}</span>
                    <span className="sb-book-cover-title">{story.title}</span>
                    <span className="sb-book-cover-cta">
                      <BookOpen aria-hidden="true" size={18} /> {t('Open book')}
                      <ArrowRight aria-hidden="true" size={16} />
                    </span>
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tricky Bible Word Helper Panel */}
        {!exploreMode && !isFinishPage && pageGlossaryWords.length > 0 && (
          <div
            className={`rounded-2xl border p-4 space-y-3 transition-colors ${
              isBedtime
                ? 'bg-[#2F2419] border-[#59432B]'
                : 'bg-white border-sky-200/80 shadow-xs'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  isBedtime ? 'text-amber-300' : 'text-sky-800'
                }`}
              >
                <BookA className="w-4 h-4" />
                <span>Tap a tricky word on the page (or below) to hear how to say it:</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {pageGlossaryWords.map((entry) => {
                  const active = selectedGlossary?.word === entry.word;
                  return (
                    <button
                      key={entry.word}
                      type="button"
                      onClick={() => handleOpenGlossary(entry)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
                        isBedtime
                          ? active
                            ? 'bg-amber-500 border-amber-400 text-[#241B12]'
                            : 'bg-[#3B2D1E] border-[#664C32] text-[#F3E2C1] hover:bg-[#4C3A27]'
                          : active
                            ? 'bg-sky-600 border-sky-600 text-white'
                            : 'bg-sky-50 border-sky-200 text-sky-900 hover:bg-sky-100'
                      }`}
                    >
                      {entry.displayWord}
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedGlossary && (
              <div
                className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop-in ${
                  isBedtime
                    ? 'bg-[#3B2D1E] border-[#75583B]'
                    : 'bg-amber-50 border-amber-200'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h3
                      className={`font-display text-xl font-bold ${
                        isBedtime ? 'text-[#FAF0DA]' : 'text-slate-900'
                      }`}
                    >
                      {selectedGlossary.displayWord}
                    </h3>
                    <span
                      className={`text-xs sm:text-sm font-semibold ${
                        isBedtime ? 'text-amber-300' : 'text-amber-800'
                      }`}
                    >
                      Say it: {selectedGlossary.pronunciation}
                    </span>
                  </div>
                  <p
                    className={`text-sm leading-relaxed ${
                      isBedtime ? 'text-[#E8D5B5]' : 'text-slate-700'
                    }`}
                  >
                    {selectedGlossary.meaning}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSpeakGlossary(selectedGlossary)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                      isBedtime
                        ? 'bg-amber-700 text-[#FFF8EA] hover:bg-amber-600'
                        : 'bg-sky-600 text-white hover:bg-sky-700'
                    }`}
                  >
                    {glossaryAudioState === 'loading' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : glossaryAudioState === 'playing' ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                    {glossaryAudioState === 'playing' ? 'Stop' : 'Say Word'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopGlossarySpeech();
                      setSelectedGlossary(null);
                    }}
                    aria-label="Close word helper"
                    className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-colors cursor-pointer ${
                      isBedtime
                        ? 'bg-[#4C3A27] border-[#75583B] text-[#F3E2C1] hover:bg-[#5B452F]'
                        : 'bg-white border-amber-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {isDraggingHintVisible && !exploreMode && (
          <p className={`text-center text-xs font-medium ${isBedtime ? 'text-[#C8B292]' : 'text-slate-500'}`}>
            {isBedtime
              ? t('Bedtime Story Mode is on: gentle amber tones and quiet pages for peaceful evening reading.')
              : lang === 'en'
                ? 'Tip: Drag a page corner to flip, tap dotted words for help, or tap Explore Picture for surprises!'
                : t('Tip: Drag a page corner to flip, or use the big buttons below.')}
          </p>
        )}

        {/* Controls Panel safely outside PageFlip drag capture */}
        <div
          className={`rounded-3xl border p-4 sm:p-5 space-y-4 transition-colors ${
            isBedtime
              ? 'bg-[#2F2419] border-[#59432B]'
              : readerPrefs.calmMode
                ? 'bg-[#F8F6F0] border-[#DDD6C7]'
                : 'bg-white border-slate-200 shadow-xs'
          }`}
        >
          {!isFinishPage ? (
            <AudioNarrator
              heading={currentStoryPage.heading}
              bodyText={currentStoryPage.text}
              voice={voice}
              autoAdvance={autoAdvance}
              bedtimeMode={isBedtime}
              onToggleAutoAdvance={() => setAutoAdvance((prev) => !prev)}
              onWordIndexChange={setActiveWordIdx}
              onComplete={handleAudioEnded}
            />
          ) : (
            <div className="space-y-4">
              <div
                className={`border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 ${
                  isBedtime
                    ? 'bg-[#3B2D1E] border-[#664C32]'
                    : 'bg-emerald-50 border-emerald-200'
                }`}
              >
                <div
                  className={`flex items-center gap-3 text-sm font-semibold ${
                    isBedtime ? 'text-[#F5E6CC]' : 'text-emerald-900'
                  }`}
                >
                  {STORY_TO_STICKER_MAP[story.id] ? (
                    <StickerArt stickerId={STORY_TO_STICKER_MAP[story.id]} className="w-12 h-12 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  )}
                  <span>{t('You unlocked the {story} sticker! Ready for what’s next?', { story: story.shortTitle })}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {onOpenColoring && (
                    <button
                      type="button"
                      onClick={() => onOpenColoring(story)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer min-h-[44px] ${
                        isBedtime
                          ? 'bg-[#4C3A27] border-[#75583B] text-[#F5E6CC] hover:bg-[#5B452F]'
                          : 'bg-white border-sky-300 text-sky-900 hover:bg-sky-50'
                      }`}
                    >
                      <Palette className="w-4 h-4" />
                      {t('Coloring Page')}
                    </button>
                  )}
                  {onOpenStickers && (
                    <button
                      type="button"
                      onClick={onOpenStickers}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer min-h-[44px] ${
                        isBedtime
                          ? 'bg-[#4C3A27] border-[#75583B] text-[#F5E6CC] hover:bg-[#5B452F]'
                          : 'bg-white border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                      }`}
                    >
                      {t('Place Sticker')}
                    </button>
                  )}
                  {onOpenPrayer && (
                    <button
                      type="button"
                      onClick={onOpenPrayer}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#171C2E] text-amber-200 text-sm font-semibold hover:bg-[#232B45] transition-colors cursor-pointer min-h-[44px]"
                    >
                      <Moon className="w-4 h-4 text-amber-300" />
                      {t('Bedtime Prayer')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onStartQuiz}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-sm font-bold hover:bg-amber-400 active:scale-95 transition-all cursor-pointer min-h-[44px]"
                  >
                    <Star className="w-4 h-4 fill-current" />
                    {t('Play Story Quiz')}
                  </button>
                </div>
              </div>

              {(() => {
                const talk = getFamilyTalkPrompts(story.id);
                if (!talk) return null;
                return (
                  <div
                    className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
                      isBedtime
                        ? 'bg-[#36291D] border-[#614930] text-[#F3E2C1]'
                        : 'bg-amber-50/70 border-amber-200 text-slate-800'
                    }`}
                  >
                    <p
                      className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] ${
                        isBedtime ? 'text-amber-300' : 'text-amber-800'
                      }`}
                    >
                      <MessageCircleHeart className="w-4 h-4" />
                      {t('Family Talk Time')}
                    </p>
                    <ul className="space-y-1.5 text-sm leading-relaxed list-disc pl-5">
                      {talk.tableQuestions.map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                    <p
                      className={`text-xs font-semibold pt-2 border-t ${
                        isBedtime
                          ? 'border-[#57412B] text-amber-200'
                          : 'border-amber-200/80 text-amber-900'
                      }`}
                    >
                      {t('Try this together:')} {talk.tinyAction}
                    </p>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Large tactile page-turn buttons & scene indicator dots */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleFlipPrev}
              disabled={pageIndex === 0}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer min-h-[44px] ${
                isBedtime
                  ? 'bg-[#423222] text-[#F3E2C1] hover:bg-[#523F2B]'
                  : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              {t('Turn Back')}
            </button>

            <div className="flex items-center gap-2" aria-label={t('Jump to scene')}>
              {Array.from({ length: totalBookPages }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleJumpTo(idx)}
                  aria-label={idx < story.pages.length ? t('Go to scene {n}', { n: idx + 1 }) : t('Go to finish page')}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === pageIndex
                      ? isBedtime
                        ? 'w-7 bg-amber-400'
                        : 'w-7 bg-sky-600'
                      : idx < pageIndex
                        ? isBedtime
                          ? 'w-2.5 bg-amber-600'
                          : 'w-2.5 bg-amber-400'
                        : isBedtime
                          ? 'w-2.5 bg-[#59432B] hover:bg-[#75583B]'
                          : 'w-2.5 bg-slate-200 hover:bg-slate-300'
                  }`}
                />
              ))}
            </div>

            {isFinishPage ? (
              <button
                type="button"
                onClick={onStartQuiz}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-slate-950 text-sm font-bold hover:bg-amber-400 transition-colors cursor-pointer min-h-[44px]"
              >
                <Star className="w-4 h-4 fill-current" />
                {t('Start Quiz')}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFlipNext}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold active:scale-95 transition-all cursor-pointer min-h-[44px] ${
                  isBedtime
                    ? 'bg-amber-700 text-[#FFF8EA] hover:bg-amber-600'
                    : 'bg-sky-600 text-white hover:bg-sky-700'
                }`}
              >
                {pageIndex === story.pages.length - 1 ? t('Finish Book') : t('Turn Page')}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Hidden accessibility summary of current page words count for screen readers */}
        <p className="sr-only" aria-live="polite">
          {currentStoryPage.heading}. {t('{n} words on this page.', { n: pageWords.length })}
          {isBedtime ? ` ${t('Bedtime Story Mode is enabled.')}` : ''}
        </p>
      </div>
    </div>
  );

  return (
    <>
      {isBedtime && nightlightEnabled ? (
        <StarryNightlightBackdrop glow={nightlightGlow} whisperChime={nightlightChime}>
          {readerBody}
        </StarryNightlightBackdrop>
      ) : (
        readerBody
      )}

      {isBedtime && projectorOpen && (
        <StarryProjectorModal
          glow={nightlightGlow}
          whisperChime={nightlightChime}
          storyTitle={story.shortTitle}
          onChangeGlow={setNightlightGlow}
          onToggleWhisperChime={() => setNightlightChime((prev) => !prev)}
          onClose={() => setProjectorOpen(false)}
        />
      )}
    </>
  );
}
