import { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Loader2,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getWeeklyVerseInfo,
  MEMORY_VERSES,
  WeeklyMemoryVerse,
} from '../data/memoryVerses';
import { getStickerById } from '../data/stickers';
import { playChimeSound } from '../lib/pageSound';
import { speakTextOnce, SpeechController } from '../lib/speak';
import { FamilyState } from '../types/bible';
import { StickerArt } from './StickerArt';
import { canReadAloud, t, useLang } from '../i18n';

interface MemoryVerseGameProps {
  family: FamilyState;
  onSolveVerse: (verseId: string, weekKey: string) => void;
  onOpenStickerAlbum: () => void;
}

interface BlankInfo {
  blankIndex: number;
  segmentIndex: number;
  target: string;
  hint: string;
}

function shuffleWords(words: string[], seedStr: string): string[] {
  const arr = [...words];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) | 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) | 0;
    const j = Math.abs(seed) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function MemoryVerseGame({
  family,
  onSolveVerse,
  onOpenStickerAlbum,
}: MemoryVerseGameProps) {
  const lang = useLang();
  // Recomputed per language: the verse text comes from the chosen language.
  const weekly = useMemo(() => getWeeklyVerseInfo(), [lang]);
  const [selectedVerseId, setSelectedVerseId] = useState<string>(weekly.verse.id);
  const activeVerse: WeeklyMemoryVerse = useMemo(
    () => MEMORY_VERSES.find((v) => v.id === selectedVerseId) ?? weekly.verse,
    [selectedVerseId, weekly.verse]
  );

  const blanks: BlankInfo[] = useMemo(() => {
    const out: BlankInfo[] = [];
    activeVerse.segments.forEach((seg, segIdx) => {
      if (seg.type === 'blank') {
        out.push({
          blankIndex: out.length,
          segmentIndex: segIdx,
          target: seg.value,
          hint: seg.hint ?? t('Listen closely and try another word!'),
        });
      }
    });
    return out;
  }, [activeVerse]);

  const wordBank = useMemo(() => {
    const needed = blanks.map((b) => b.target);
    return shuffleWords([...needed, ...activeVerse.distractors], `${activeVerse.id}-bank`);
  }, [activeVerse, blanks]);

  const [answers, setAnswers] = useState<(string | null)[]>(() => blanks.map(() => null));
  const [activeBlankIdx, setActiveBlankIdx] = useState<number>(0);
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'wrong' | 'hint' | 'win'; message: string }>({
    kind: 'idle',
    message: '',
  });
  const [wrongBlankIdx, setWrongBlankIdx] = useState<number | null>(null);
  const [solvedNow, setSolvedNow] = useState(false);

  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const speechRef = useRef<SpeechController | null>(null);

  const soundEnabled = family.readerPrefs.soundEnabled;
  const alreadySolved = family.completedVerseIds.includes(activeVerse.id);
  const rewardSticker = getStickerById(activeVerse.stickerId);

  const stopSpeech = () => {
    speechRef.current?.stop();
    speechRef.current = null;
    setAudioState('idle');
  };

  useEffect(() => {
    stopSpeech();
    setAnswers(blanks.map(() => null));
    setActiveBlankIdx(0);
    setFeedback({ kind: 'idle', message: '' });
    setWrongBlankIdx(null);
    setSolvedNow(false);
    return () => stopSpeech();
  }, [activeVerse.id, blanks]);

  const handleToggleAudio = () => {
    if (audioState !== 'idle') {
      stopSpeech();
      return;
    }
    const textToRead =
      solvedNow || alreadySolved
        ? `${activeVerse.fullText} ${t('From {ref}.', { ref: activeVerse.reference })}`
        : `${activeVerse.segments
            .map((seg) => (seg.type === 'blank' ? t('blank') : seg.value))
            .join(' ')} ${t('From {ref}.', { ref: activeVerse.reference })}`;

    speechRef.current = speakTextOnce(textToRead, family.controls.narrationVoice, setAudioState);
  };

  const handlePlaceWord = (word: string) => {
    if (solvedNow) return;
    const nextBlank =
      answers[activeBlankIdx] === null
        ? activeBlankIdx
        : answers.findIndex((a) => a === null);

    if (nextBlank === -1) return;

    const updated = [...answers];
    updated[nextBlank] = word;
    setAnswers(updated);
    setWrongBlankIdx(null);
    setFeedback({ kind: 'idle', message: '' });
    if (soundEnabled) playChimeSound('pop');

    const followingEmpty = updated.findIndex((a) => a === null);
    if (followingEmpty !== -1) {
      setActiveBlankIdx(followingEmpty);
    } else {
      // All blanks filled — automatically check gently!
      checkAnswers(updated);
    }
  };

  const handleClearBlank = (blankIdx: number) => {
    if (solvedNow) return;
    if (answers[blankIdx] === null) {
      setActiveBlankIdx(blankIdx);
      return;
    }
    const updated = [...answers];
    updated[blankIdx] = null;
    setAnswers(updated);
    setActiveBlankIdx(blankIdx);
    setWrongBlankIdx(null);
    setFeedback({ kind: 'idle', message: '' });
    if (soundEnabled) playChimeSound('pop');
  };

  const checkAnswers = (currentAnswers: (string | null)[]) => {
    const firstWrong = blanks.findIndex(
      (b, idx) => (currentAnswers[idx] ?? '').toLowerCase() !== b.target.toLowerCase()
    );

    if (firstWrong === -1) {
      setSolvedNow(true);
      setWrongBlankIdx(null);
      setFeedback({
        kind: 'win',
        message: activeVerse.encouragement,
      });
      if (soundEnabled) playChimeSound('win');
      onSolveVerse(activeVerse.id, weekly.weekKey);
      confetti({
        particleCount: 95,
        spread: 76,
        origin: { y: 0.6 },
        colors: ['#0EA5E9', '#FBBF24', '#10B981', '#EC4899'],
      });
    } else {
      setWrongBlankIdx(firstWrong);
      setActiveBlankIdx(firstWrong);
      setFeedback({
        kind: 'wrong',
        message: `${t('Almost there! Tap the wiggle word and try a clue:')} ${blanks[firstWrong].hint}`,
      });
      if (soundEnabled) playChimeSound('oops');
    }
  };

  const handleHint = () => {
    if (solvedNow) return;
    const targetIdx =
      answers[activeBlankIdx] === null || answers[activeBlankIdx] !== blanks[activeBlankIdx]?.target
        ? activeBlankIdx
        : blanks.findIndex((b, idx) => answers[idx] !== b.target);
    if (targetIdx === -1) return;

    setActiveBlankIdx(targetIdx);
    setFeedback({
      kind: 'hint',
      message: `${t('Clue for blank #{n}:', { n: targetIdx + 1 })} ${blanks[targetIdx].hint}`,
    });
    if (soundEnabled) playChimeSound('pop');
  };

  const handleReset = () => {
    setAnswers(blanks.map(() => null));
    setActiveBlankIdx(0);
    setWrongBlankIdx(null);
    setSolvedNow(false);
    setFeedback({ kind: 'idle', message: '' });
  };

  // Track word bank usage counts accurately so duplicate words still work
  const usedCounts: Record<string, number> = {};
  answers.forEach((word) => {
    if (word) usedCounts[word] = (usedCounts[word] ?? 0) + 1;
  });
  const seenCounts: Record<string, number> = {};

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Header & Weekly Banner */}
      <div className="bg-gradient-to-br from-sky-50 via-white to-amber-50 border border-sky-100 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-sm font-semibold text-sky-700">
            {t('Week {n} Memory Verse', { n: weekly.weekNumber })} · {activeVerse.reference}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 text-balance">
            {t('Fill in the Missing Words!')}
          </h1>
          <p className="text-slate-600 text-base leading-relaxed">
            {t('Tap the cheerful word tiles below to complete this week’s Bible verse and unlock a shiny sticker for {name}’s album.', { name: family.controls.childName })}
          </p>
        </div>

        <div className="flex items-center gap-4 bg-white border border-slate-200 rounded-2xl p-4 shrink-0">
          {rewardSticker && (
            <StickerArt stickerId={rewardSticker.id} className="w-16 h-16 shrink-0" />
          )}
          <div>
            <p className="text-xs font-medium text-slate-500">{t('Verse Sticker Reward')}</p>
            <p className="font-display text-lg font-bold text-slate-900">
              {t(rewardSticker?.name ?? 'Verse Star')}
            </p>
            <p className="text-xs font-semibold text-emerald-700">
              {alreadySolved || solvedNow ? t('Unlocked!') : t('Finish to unlock')}
            </p>
          </div>
        </div>
      </div>

      {/* Main Fill-in-the-Blank Card */}
      <section className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-10 space-y-8">
        {/* Controls strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <BookOpen className="w-4 h-4 text-sky-600" />
            <span>{activeVerse.themeLabel}</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-slate-500 font-medium">{activeVerse.reference}</span>
            {(alreadySolved || solvedNow) && (
              <>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  {t('Completed')}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canReadAloud(lang) && <button
              type="button"
              onClick={handleToggleAudio}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-50 text-sky-800 text-xs sm:text-sm font-semibold hover:bg-sky-100 transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              {audioState === 'loading' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : audioState === 'playing' ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              {audioState === 'playing' ? t('Stop Audio') : t('Read Verse')}
            </button>}

            <button
              type="button"
              onClick={handleHint}
              disabled={solvedNow}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-50 text-amber-900 text-xs sm:text-sm font-semibold hover:bg-amber-100 disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              <HelpCircle className="w-4 h-4 text-amber-600" />
              {t('Hint')}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              <RotateCcw className="w-4 h-4" />
              {t('Start Over')}
            </button>
          </div>
        </div>

        {/* Interactive Verse Sentence with Large Blank Slots */}
        <div
          aria-live="polite"
          className="bg-amber-50/55 rounded-2xl border border-amber-200/80 p-6 sm:p-9 text-center"
        >
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-[2] sm:leading-[2.1] flex flex-wrap items-center justify-center gap-x-2.5 gap-y-3">
            {activeVerse.segments.map((seg, sIdx) => {
              if (seg.type === 'text') {
                return (
                  <span key={`t-${sIdx}`} className="inline">
                    {seg.value}
                  </span>
                );
              }
              const blankIdx = blanks.findIndex((b) => b.segmentIndex === sIdx);
              const placed = answers[blankIdx];
              const isSelected = !solvedNow && activeBlankIdx === blankIdx;
              const isWrong = wrongBlankIdx === blankIdx;
              const isCorrect =
                solvedNow ||
                (placed !== null &&
                  placed.toLowerCase() === blanks[blankIdx].target.toLowerCase() &&
                  wrongBlankIdx !== blankIdx &&
                  answers.every((a) => a !== null));

              return (
                <button
                  key={`b-${sIdx}`}
                  type="button"
                  onClick={() => handleClearBlank(blankIdx)}
                  aria-label={
                    placed
                      ? t('Remove word {word} from blank {n}', { word: placed, n: blankIdx + 1 })
                      : t('Blank word {n}', { n: blankIdx + 1 })
                  }
                  className={`inline-flex items-center justify-center min-w-[116px] sm:min-w-[132px] min-h-[48px] px-4 py-1.5 rounded-2xl border-2 font-display text-xl sm:text-2xl font-bold transition-all cursor-pointer ${
                    isCorrect
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                      : isWrong
                        ? 'bg-rose-100 border-rose-500 text-rose-900 animate-wiggle-soft'
                        : placed
                          ? 'bg-sky-100 border-sky-500 text-sky-900 hover:bg-sky-200'
                          : isSelected
                            ? 'bg-white border-amber-500 text-amber-600 shadow-sm border-dashed scale-[1.03]'
                            : 'bg-white border-slate-300 text-slate-400 border-dashed hover:border-sky-400'
                  }`}
                >
                  {placed ?? '______'}
                </button>
              );
            })}
          </p>
        </div>

        {/* Feedback Banner */}
        {feedback.kind !== 'idle' && (
          <div
            className={`rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              feedback.kind === 'win'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-950'
                : feedback.kind === 'wrong'
                  ? 'bg-rose-50 border border-rose-200 text-rose-950'
                  : 'bg-amber-50 border border-amber-200 text-amber-950'
            }`}
          >
            <div className="flex items-start gap-3">
              {feedback.kind === 'win' ? (
                <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <HelpCircle
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    feedback.kind === 'wrong' ? 'text-rose-600' : 'text-amber-600'
                  }`}
                />
              )}
              <div>
                <p className="font-display font-bold text-base sm:text-lg">
                  {feedback.kind === 'win' ? t('Wonderful Job!') : feedback.kind === 'hint' ? t('Helpful Hint') : t('Try Again!')}
                </p>
                <p className="text-sm leading-relaxed">{feedback.message}</p>
              </div>
            </div>

            {feedback.kind === 'win' && (
              <button
                type="button"
                onClick={onOpenStickerAlbum}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm hover:bg-amber-400 active:scale-95 transition-all cursor-pointer whitespace-nowrap min-h-[44px]"
              >
                {t('Place Sticker in Album')}
              </button>
            )}
          </div>
        )}

        {/* Word Bank */}
        {!solvedNow && (
          <div className="space-y-3">
            <p className="text-center text-sm font-semibold text-slate-600">
              {t('Tap a word to fill blank #{n}:', { n: activeBlankIdx + 1 })}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {wordBank.map((word, wIdx) => {
                seenCounts[word] = (seenCounts[word] ?? 0) + 1;
                const isUsed = seenCounts[word] <= (usedCounts[word] ?? 0);
                return (
                  <button
                    key={`${word}-${wIdx}`}
                    type="button"
                    disabled={isUsed}
                    onClick={() => handlePlaceWord(word)}
                    className={`px-6 py-3.5 rounded-2xl border-2 font-display text-lg sm:text-xl font-bold transition-all cursor-pointer min-h-[52px] ${
                      isUsed
                        ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed scale-95'
                        : 'bg-white border-sky-200 text-slate-900 hover:border-sky-500 hover:bg-sky-50 active:scale-95 shadow-xs'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Weekly Verse Shelf (pick another week to practice!) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            {t('All Weekly Verses')}
          </h2>
          <span className="text-sm font-medium text-slate-500 tabular-nums">
            {t('{n} of {total} solved', { n: family.completedVerseIds.length, total: MEMORY_VERSES.length })}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MEMORY_VERSES.map((verse, idx) => {
            const isThisWeek = verse.id === weekly.verse.id;
            const isActive = verse.id === activeVerse.id;
            const isDone = family.completedVerseIds.includes(verse.id);
            return (
              <button
                key={verse.id}
                type="button"
                onClick={() => setSelectedVerseId(verse.id)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-2 ${
                  isActive
                    ? 'bg-white border-sky-500 shadow-sm'
                    : isDone
                      ? 'bg-emerald-50/40 border-emerald-200 hover:border-emerald-400'
                      : 'bg-white border-slate-200 hover:border-sky-300'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>{isThisWeek ? t('This Week') : t('Verse {n}', { n: idx + 1 })}</span>
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t('Done')}
                    </span>
                  ) : (
                    <span>{verse.reference}</span>
                  )}
                </div>
                <p className="font-display text-base font-bold text-slate-900 leading-snug">
                  {verse.themeLabel}
                </p>
                <p className="text-xs text-slate-500">{verse.reference}</p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
