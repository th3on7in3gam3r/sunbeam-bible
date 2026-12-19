import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Loader2,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BIBLE_STORIES } from '../data/stories';
import { playChimeSound } from '../lib/pageSound';
import { speakTextOnce, SpeechController } from '../lib/speak';
import { BibleStory, FamilyState } from '../types/bible';
import { StickerArt } from './StickerArt';
import { StoryArtwork } from './StoryArtwork';
import { canReadAloud, t, useLang } from '../i18n';

interface QuizArenaProps {
  family: FamilyState;
  activeStory: BibleStory | null;
  onSelectStory: (story: BibleStory) => void;
  onClearStory: () => void;
  onCompleteQuiz: (storyId: string, score: number, total: number) => void;
  onReadStory: (story: BibleStory) => void;
  onOpenStickers?: () => void;
}

export function QuizArena({
  family,
  activeStory,
  onSelectStory,
  onClearStory,
  onCompleteQuiz,
  onReadStory,
  onOpenStickers,
}: QuizArenaProps) {
  const lang = useLang();
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredRightOnFirst, setAnsweredRightOnFirst] = useState(false);
  const [finished, setFinished] = useState(false);

  const [audioTarget, setAudioTarget] = useState<'none' | 'question' | 'hint'>('none');
  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const speechRef = useRef<SpeechController | null>(null);

  const stopSpeech = () => {
    speechRef.current?.stop();
    speechRef.current = null;
    setAudioTarget('none');
    setAudioState('idle');
  };

  useEffect(() => {
    stopSpeech();
    setQuestionIdx(0);
    setSelectedIdx(null);
    setShowHint(false);
    setCorrectCount(0);
    setAnsweredRightOnFirst(false);
    setFinished(false);
    return () => stopSpeech();
  }, [activeStory?.id]);

  useEffect(() => {
    stopSpeech();
  }, [questionIdx, finished]);

  const handleSpeak = (target: 'question' | 'hint', text: string) => {
    if (audioTarget === target && audioState !== 'idle') {
      stopSpeech();
      return;
    }
    stopSpeech();
    setAudioTarget(target);
    speechRef.current = speakTextOnce(text, family.controls.narrationVoice, (st) => {
      setAudioState(st);
      if (st === 'idle') {
        setAudioTarget('none');
      }
    });
  };

  if (!activeStory) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            {t('Fun Bible Quizzes')}
          </h1>
          <p className="text-slate-600 text-base mt-2 max-w-2xl">
            {t('Pick a story below to play a friendly read-aloud quiz for {name}. Hints and audio are always ready if you want a clue!', { name: family.controls.childName })}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {BIBLE_STORIES.map((story) => {
            const best = family.storyProgress[story.id]?.bestQuizScore ?? 0;
            const total = story.quiz.length;
            const mastered = best === total && total > 0;
            return (
              <div
                key={story.id}
                className="storybook-card bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/9]">
                  <StoryArtwork story={story} className="w-full h-full" />
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <p className="text-xs font-medium text-slate-500 mb-1">
                    {t('{n} questions · Best {best}/{total}', { n: story.quiz.length, best, total })}
                  </p>
                  <h2 className="font-display text-lg font-bold text-slate-900 mb-4 flex-1">
                    {story.shortTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={() => onSelectStory(story)}
                    className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-colors cursor-pointer min-h-[42px] ${
                      mastered
                        ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'bg-sky-600 text-white hover:bg-sky-700'
                    }`}
                  >
                    {mastered ? t('Play Again') : t('Start Quiz')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const question = activeStory.quiz[questionIdx];
  const isCorrect = selectedIdx === question.correctIndex;

  const fullQuestionReadout = `${question.question}. ${t('Choices are:')} ${question.options.join(', ')}.`;

  const soundEnabled = family.readerPrefs.soundEnabled;

  const handleChooseOption = (index: number) => {
    if (isCorrect) return;
    stopSpeech();
    setSelectedIdx(index);
    if (index === question.correctIndex) {
      setCorrectCount((prev) => prev + 1);
      setAnsweredRightOnFirst(true);
      if (soundEnabled) playChimeSound('correct');
      confetti({
        particleCount: 45,
        spread: 55,
        origin: { y: 0.7 },
        colors: ['#FBBF24', '#10B981', '#0EA5E9'],
      });
    } else {
      setShowHint(true);
      if (soundEnabled) playChimeSound('oops');
    }
  };

  const handleNext = () => {
    stopSpeech();
    if (questionIdx + 1 < activeStory.quiz.length) {
      setQuestionIdx((prev) => prev + 1);
      setSelectedIdx(null);
      setShowHint(false);
      setAnsweredRightOnFirst(false);
      if (soundEnabled) playChimeSound('pop');
    } else {
      setFinished(true);
      onCompleteQuiz(activeStory.id, correctCount, activeStory.quiz.length);
      if (soundEnabled) playChimeSound('win');
      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#FBBF24', '#0EA5E9', '#10B981', '#F97316'],
      });
    }
  };

  const restartQuiz = () => {
    stopSpeech();
    setQuestionIdx(0);
    setSelectedIdx(null);
    setShowHint(false);
    setCorrectCount(0);
    setAnsweredRightOnFirst(false);
    setFinished(false);
    if (soundEnabled) playChimeSound('harp');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            onClearStory();
          }}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-sky-700 transition-colors cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('All Quizzes')}
        </button>

        <span className="text-sm font-medium text-slate-500 tabular-nums">
          {activeStory.shortTitle} · {t('Question {n} of {total}', { n: Math.min(questionIdx + 1, activeStory.quiz.length), total: activeStory.quiz.length })}
        </span>
      </div>

      {!finished ? (
        <div
          key={question.id}
          className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm space-y-6 animate-pop-in"
        >
          {/* Progress bar */}
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-400 rounded-full transition-all duration-300"
              style={{
                width: `${((questionIdx + (isCorrect ? 1 : 0)) / activeStory.quiz.length) * 100}%`,
              }}
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-snug text-balance flex-1">
              {question.question}
            </h1>

            {canReadAloud(lang) && <button
              type="button"
              onClick={() => handleSpeak('question', fullQuestionReadout)}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[44px] ${
                audioTarget === 'question' && audioState !== 'idle'
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : 'bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100'
              }`}
            >
              {audioTarget === 'question' && audioState === 'loading' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : audioTarget === 'question' && audioState === 'playing' ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              {audioTarget === 'question' && audioState === 'playing'
                ? t('Stop Reading')
                : t('Read Question')}
            </button>}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {question.options.map((opt, idx) => {
              const picked = selectedIdx === idx;
              const rightOpt = idx === question.correctIndex;
              let btnStyle =
                'bg-slate-50 border-slate-200 text-slate-900 hover:bg-sky-50 hover:border-sky-300';

              if (isCorrect && rightOpt) {
                btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 animate-bounce-celebrate';
              } else if (picked && !rightOpt) {
                btnStyle = 'bg-orange-50 border-orange-400 text-orange-950';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChooseOption(idx)}
                  disabled={isCorrect && !rightOpt}
                  className={`p-4 sm:p-5 rounded-2xl border-2 text-left font-semibold text-base transition-all cursor-pointer min-h-[64px] flex items-center justify-between gap-3 ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {isCorrect && rightOpt && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {showHint && !isCorrect && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pop-in">
              <div className="flex items-start gap-3">
                <HelpCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-sm text-amber-950 leading-relaxed">
                  <span className="font-semibold">{t('Good try! Here is a clue:')} </span>
                  {question.hint}
                </p>
              </div>
              {canReadAloud(lang) && <button
                type="button"
                onClick={() => handleSpeak('hint', `${t('Here is a clue:')} ${question.hint}`)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-semibold hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[38px]"
              >
                {audioTarget === 'hint' && audioState === 'playing' ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
                {audioTarget === 'hint' && audioState === 'playing' ? t('Stop Hint') : t('Read Hint')}
              </button>}
            </div>
          )}

          {answeredRightOnFirst && isCorrect && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop-in">
              <div className="flex items-start gap-3">
                <Star className="w-5 h-5 text-amber-500 fill-amber-400 shrink-0 mt-0.5" />
                <p className="text-sm font-medium text-emerald-950 leading-relaxed">
                  {question.encouragement}
                </p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
              >
                {questionIdx + 1 === activeStory.quiz.length ? t('See My Stars') : t('Next Question')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 text-center shadow-sm space-y-6 animate-pop-in">
          <div className="flex items-center justify-center gap-2">
            {activeStory.quiz.map((q, idx) => (
              <Star
                key={q.id}
                className={`w-10 h-10 transition-transform ${
                  idx < correctCount
                    ? 'text-amber-500 fill-amber-400 animate-float-gentle'
                    : 'text-slate-200'
                }`}
              />
            ))}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            {t('Way to go, {name}!', { name: family.controls.childName })}
          </h1>

          <p className="text-slate-600 text-lg max-w-md mx-auto leading-relaxed">
            {t('You answered {n} out of {total} questions about {story}!', { n: correctCount, total: activeStory.quiz.length, story: activeStory.shortTitle })}
          </p>

          <div className="bg-sky-50 border border-sky-200 rounded-2xl p-5 max-w-lg mx-auto text-left">
            <p className="text-xs font-semibold text-sky-700 mb-1">
              {t('Remember This Verse')} · {activeStory.memoryReference}
            </p>
            <p className="font-display text-lg font-bold text-slate-900">
              “{activeStory.memoryVerse}”
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 max-w-lg mx-auto flex items-center justify-center gap-4 text-left">
            <StickerArt
              stickerId={correctCount >= activeStory.quiz.length ? 'quiz-perfect' : 'quiz-starter'}
              className="w-14 h-14 shrink-0"
            />
            <div>
              <p className="font-display font-bold text-slate-900">
                {correctCount >= activeStory.quiz.length
                  ? t('Gold Star Sticker Unlocked!')
                  : t('Bright Idea Sticker Unlocked!')}
              </p>
              <p className="text-xs text-slate-600">
                {t('Visit your Sticker Album to place it on a colorful scene.')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={restartQuiz}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 text-slate-800 font-semibold text-sm hover:bg-slate-200 transition-colors cursor-pointer min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              {t('Play Again')}
            </button>
            {onOpenStickers && (
              <button
                type="button"
                onClick={onOpenStickers}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition-colors cursor-pointer min-h-[44px]"
              >
                {t('Open Sticker Album')}
              </button>
            )}
            <button
              type="button"
              onClick={() => onReadStory(activeStory)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-600 text-white font-semibold text-sm hover:bg-sky-700 transition-colors cursor-pointer min-h-[44px]"
            >
              {t('Read Story Again')}
            </button>
            <button
              type="button"
              onClick={onClearStory}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors cursor-pointer min-h-[44px]"
            >
              {t('Pick Another Quiz')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
