import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  CloudRain,
  Eye,
  EyeOff,
  Headphones,
  ListMusic,
  ListOrdered,
  Loader2,
  Moon,
  Music2,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  Sparkles,
  Timer,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BIBLE_STORIES } from '../data/stories';
import {
  AmbientSoundscape,
  setAmbientVolume,
  startAmbientSound,
  stopAmbientSound,
} from '../lib/ambientAudio';
import { BibleStory, NarrationVoice, StoryProgress } from '../types/bible';
import { StoryArtwork } from './StoryArtwork';
import { canReadAloud, getLang, pickDeviceVoice, speechTag, t, useLang } from '../i18n';
import { getAudioPlayer, stopIfMine, unlockAudio } from '../lib/audioUnlock';

type SleepTimerMode = 'off' | '5' | '10' | '15' | '30' | 'story';
type PodcastSpeed = 0.8 | 0.95 | 1.1;

interface PodcastChapter {
  index: number;
  label: string;
  title: string;
  text: string;
}

const podcastAudioCache = new Map<string, string>();

const BEDTIME_QUEUE_STORAGE_KEY = 'sunbeam_bedtime_queue_v1';
const MAX_QUEUE_SIZE = 3;
const COZY_TRIO_IDS = ['baby-jesus', 'lost-sheep', 'jesus-calms-storm'];
const KIND_HEARTS_TRIO_IDS = ['good-samaritan', 'loaves-and-fish', 'jesus-loves-children'];

function normalizeQueueIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const validIds = new Set(BIBLE_STORIES.map((s) => s.id));
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && validIds.has(item) && !out.includes(item)) {
      out.push(item);
      if (out.length >= MAX_QUEUE_SIZE) break;
    }
  }
  return out;
}

function loadSavedQueueIds(): string[] {
  if (typeof window === 'undefined') return normalizeQueueIds(COZY_TRIO_IDS);
  try {
    const saved = window.localStorage.getItem(BEDTIME_QUEUE_STORAGE_KEY);
    if (saved === null) return normalizeQueueIds(COZY_TRIO_IDS);
    return normalizeQueueIds(JSON.parse(saved));
  } catch {
    return normalizeQueueIds(COZY_TRIO_IDS);
  }
}

function saveQueueIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BEDTIME_QUEUE_STORAGE_KEY, JSON.stringify(ids.slice(0, MAX_QUEUE_SIZE)));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function base64ToBlobUrl(base64: string, mimeType = 'audio/wav'): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

function buildStoryChapters(story: BibleStory): PodcastChapter[] {
  const chapters: PodcastChapter[] = [
    {
      index: 0,
      label: t('Intro'),
      title: story.title,
      text: `${story.title}. ${t('From {ref}.', { ref: story.reference })} ${story.summary}`,
    },
  ];

  story.pages.forEach((pg, idx) => {
    chapters.push({
      index: idx + 1,
      label: t('Part {n}', { n: idx + 1 }),
      title: pg.heading,
      text: `${pg.heading}. ${pg.text}`,
    });
  });

  chapters.push({
    index: story.pages.length + 1,
    label: t('Goodnight'),
    title: t('Memory Verse & Blessing'),
    text: `${t('Here is our memory verse from {ref}:', { ref: story.memoryReference })} ${story.memoryVerse}. ${story.bigIdea} ${t('Rest peacefully, and remember that God loves you.')}`,
  });

  return chapters;
}

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function estimateDuration(text: string, speed: PodcastSpeed): number {
  const wordCount = Math.max(1, text.split(/\s+/).length);
  const wordsPerSec = 2.45 * speed;
  return wordCount / wordsPerSec;
}

interface UseStoryPodcastOptions {
  voice: NarrationVoice;
  forceStop: boolean;
  onCompleteStory: (story: BibleStory) => void;
}

interface StoryPodcastController {
  activeStory: BibleStory;
  activeStoryId: string;
  chapters: PodcastChapter[];
  chapterIndex: number;
  currentChapter: PodcastChapter;
  status: 'idle' | 'loading' | 'playing' | 'paused';
  sourceLabel: 'Studio Voice' | 'Device Voice';
  speed: PodcastSpeed;
  autoPlayNext: boolean;
  sleepTimerMode: SleepTimerMode;
  sleepSecondsLeft: number | null;
  ambientMode: AmbientSoundscape;
  ambientVolume: number;
  isVisible: boolean;
  progress: number;
  currentTime: number;
  duration: number;
  canSeek: boolean;
  queueIds: string[];
  queueStories: BibleStory[];
  queueModeActive: boolean;
  queuePosition: number;
  queueFinishedNotice: string | null;
  playStory: (story: BibleStory, startChapter?: number) => void;
  togglePlay: () => void;
  stopAndDismiss: () => void;
  prevChapter: () => void;
  nextChapter: () => void;
  jumpToChapter: (idx: number) => void;
  prevStory: () => void;
  nextStory: () => void;
  seek: (ratio: number) => void;
  setSpeed: (speed: PodcastSpeed) => void;
  setAutoPlayNext: (enabled: boolean) => void;
  setSleepTimer: (mode: SleepTimerMode) => void;
  setAmbientMode: (mode: AmbientSoundscape) => void;
  setAmbientVolumeLevel: (vol: number) => void;
  toggleInQueue: (storyId: string) => void;
  removeFromQueue: (storyId: string) => void;
  moveQueueItem: (index: number, direction: -1 | 1) => void;
  applyQueuePreset: (ids: string[]) => void;
  clearQueue: () => void;
  playQueue: (startIndex?: number) => void;
  dismissQueueNotice: () => void;
}

export function useStoryPodcast({
  voice,
  forceStop,
  onCompleteStory,
}: UseStoryPodcastOptions): StoryPodcastController {
  const [activeStoryId, setActiveStoryId] = useState<string>(BIBLE_STORIES[0].id);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'paused'>('idle');
  const [sourceLabel, setSourceLabel] = useState<'Studio Voice' | 'Device Voice'>('Studio Voice');
  const [speed, setSpeedState] = useState<PodcastSpeed>(0.95);
  const [autoPlayNext, setAutoPlayNext] = useState(true);
  const [sleepTimerMode, setSleepTimerMode] = useState<SleepTimerMode>('off');
  const [sleepSecondsLeft, setSleepSecondsLeft] = useState<number | null>(null);
  const [ambientMode, setAmbientModeState] = useState<AmbientSoundscape>('off');
  const [ambientVolume, setAmbientVolumeState] = useState(0.22);
  const [isVisible, setIsVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [usingSpeech, setUsingSpeech] = useState(false);
  const [queueIds, setQueueIds] = useState<string[]>(() => loadSavedQueueIds());
  const [queueModeActive, setQueueModeActive] = useState(false);
  const [queueFinishedNotice, setQueueFinishedNotice] = useState<string | null>(null);

  const activeStory = useMemo(
    () => BIBLE_STORIES.find((s) => s.id === activeStoryId) ?? BIBLE_STORIES[0],
    [activeStoryId]
  );
  const queueStories = useMemo(
    () =>
      queueIds
        .map((id) => BIBLE_STORIES.find((s) => s.id === id))
        .filter((s): s is BibleStory => Boolean(s)),
    [queueIds]
  );
  const queuePosition = queueModeActive ? queueIds.indexOf(activeStoryId) : -1;
  const chapters = useMemo(() => buildStoryChapters(activeStory), [activeStory]);
  const currentChapter = chapters[Math.min(chapterIndex, chapters.length - 1)] ?? chapters[0];

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioSrcRef = useRef<string | null>(null);
  const usingSpeechRef = useRef(false);
  const requestIdRef = useRef(0);
  const advanceTimerRef = useRef<number | null>(null);
  const speechProgressTimerRef = useRef<number | null>(null);

  const voiceRef = useRef(voice);
  voiceRef.current = voice;
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const autoPlayNextRef = useRef(autoPlayNext);
  autoPlayNextRef.current = autoPlayNext;
  const sleepTimerModeRef = useRef(sleepTimerMode);
  sleepTimerModeRef.current = sleepTimerMode;
  const ambientModeRef = useRef(ambientMode);
  ambientModeRef.current = ambientMode;
  const ambientVolRef = useRef(ambientVolume);
  ambientVolRef.current = ambientVolume;
  const onCompleteStoryRef = useRef(onCompleteStory);
  onCompleteStoryRef.current = onCompleteStory;
  const queueIdsRef = useRef(queueIds);
  queueIdsRef.current = queueIds;
  const queueModeActiveRef = useRef(queueModeActive);
  queueModeActiveRef.current = queueModeActive;

  useEffect(() => {
    saveQueueIds(queueIds);
  }, [queueIds]);

  const clearTimers = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (speechProgressTimerRef.current !== null) {
      window.clearInterval(speechProgressTimerRef.current);
      speechProgressTimerRef.current = null;
    }
  }, []);

  const haltVoiceOnly = useCallback(() => {
    requestIdRef.current += 1;
    clearTimers();
    if (audioRef.current) {
      stopIfMine(audioRef.current, audioSrcRef.current);
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    usingSpeechRef.current = false;
    setUsingSpeech(false);
  }, [clearTimers]);

  const stopAllPlayback = useCallback(
    (hideBar = false) => {
      haltVoiceOnly();
      stopAmbientSound();
      setStatus('idle');
      setProgress(0);
      setCurrentTime(0);
      if (hideBar) {
        setIsVisible(false);
      }
    },
    [haltVoiceOnly]
  );

  // Stop playback immediately if parental controls lock the app
  useEffect(() => {
    if (forceStop && (status !== 'idle' || isVisible || ambientMode !== 'off')) {
      stopAllPlayback(true);
      setSleepSecondsLeft(null);
      setSleepTimerMode('off');
      setQueueModeActive(false);
      setQueueFinishedNotice(null);
    }
  }, [forceStop, status, isVisible, ambientMode, stopAllPlayback]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      haltVoiceOnly();
      stopAmbientSound();
    };
  }, [haltVoiceOnly]);

  // Keep ambient soundscape in sync with play/pause state
  useEffect(() => {
    if (status === 'playing' || status === 'loading') {
      if (ambientMode !== 'off') {
        startAmbientSound(ambientMode, ambientVolume);
      } else {
        stopAmbientSound();
      }
    } else if (status === 'paused' || status === 'idle') {
      stopAmbientSound();
    }
  }, [status, ambientMode]);

  // Adjust live ambient volume smoothly
  useEffect(() => {
    setAmbientVolume(ambientVolume);
  }, [ambientVolume]);

  // Live playback speed adjustment
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  // Update estimated duration whenever chapter/speed changes while idle
  useEffect(() => {
    if (status === 'idle') {
      setDuration(estimateDuration(currentChapter.text, speed));
      setCurrentTime(0);
      setProgress(0);
    }
  }, [currentChapter.text, speed, status]);

  // Sleep timer countdown
  useEffect(() => {
    if (sleepSecondsLeft === null) return;
    if (status !== 'playing' && status !== 'loading') return;

    const timer = window.setInterval(() => {
      setSleepSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          window.setTimeout(() => {
            stopAllPlayback(false);
            setSleepTimerMode('off');
          }, 0);
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [sleepSecondsLeft, status, stopAllPlayback]);

  const startChapterPlaybackRef = useRef<(story: BibleStory, chIdx: number) => void>(() => {});

  const handleChapterFinished = useCallback(
    (story: BibleStory, finishedIdx: number) => {
      const storyChapters = buildStoryChapters(story);
      const isLastChapter = finishedIdx >= storyChapters.length - 1;

      if (!isLastChapter) {
        setProgress(1);
        advanceTimerRef.current = window.setTimeout(() => {
          startChapterPlaybackRef.current(story, finishedIdx + 1);
        }, 750);
        return;
      }

      // Finished full story episode
      onCompleteStoryRef.current(story);

      if (sleepTimerModeRef.current === 'story') {
        stopAllPlayback(false);
        setSleepTimerMode('off');
        setSleepSecondsLeft(null);
        setQueueModeActive(false);
        return;
      }

      if (queueModeActiveRef.current) {
        const qIds = queueIdsRef.current;
        const qPos = qIds.indexOf(story.id);
        if (qPos >= 0 && qPos + 1 < qIds.length) {
          const nextQueued = BIBLE_STORIES.find((s) => s.id === qIds[qPos + 1]);
          if (nextQueued) {
            advanceTimerRef.current = window.setTimeout(() => {
              startChapterPlaybackRef.current(nextQueued, 0);
            }, 1200);
            return;
          }
        }
        stopAllPlayback(false);
        setQueueModeActive(false);
        const count = qIds.length;
        setQueueFinishedNotice(
          count === 1
            ? t('Your bedtime story finished — sweet dreams!')
            : t('All {n} bedtime stories finished — sweet dreams!', { n: count })
        );
        return;
      }

      if (autoPlayNextRef.current) {
        const curPos = BIBLE_STORIES.findIndex((s) => s.id === story.id);
        const nextIdx = (curPos + 1) % BIBLE_STORIES.length;
        const nextStory = BIBLE_STORIES[nextIdx];
        advanceTimerRef.current = window.setTimeout(() => {
          startChapterPlaybackRef.current(nextStory, 0);
        }, 1200);
      } else {
        stopAllPlayback(false);
      }
    },
    [stopAllPlayback]
  );

  const speakChapterWithDevice = useCallback(
    (story: BibleStory, chIdx: number, text: string, myRequest: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setStatus('idle');
        return;
      }

      usingSpeechRef.current = true;
      setUsingSpeech(true);
      setSourceLabel('Device Voice');
      const est = estimateDuration(text, speedRef.current);
      setDuration(est);
      setCurrentTime(0);
      setProgress(0);

      window.speechSynthesis.cancel();
      clearTimers();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = Math.max(0.72, Math.min(1.18, speedRef.current * 0.96));
      utterance.pitch =
        voiceRef.current === 'Puck' ? 1.05 : voiceRef.current === 'Zephyr' ? 0.99 : 1.02;

      utterance.lang = speechTag(getLang());
      const friendly = pickDeviceVoice(window.speechSynthesis.getVoices(), getLang());
      if (friendly) utterance.voice = friendly;

      const startedAt = Date.now();
      let boundaryHit = false;

      utterance.onboundary = (event) => {
        if (myRequest !== requestIdRef.current) return;
        if (event.name === 'word') {
          boundaryHit = true;
          const ratio = Math.min(0.99, event.charIndex / Math.max(1, text.length));
          setProgress(ratio);
          setCurrentTime(ratio * est);
        }
      };

      speechProgressTimerRef.current = window.setInterval(() => {
        if (myRequest !== requestIdRef.current || !usingSpeechRef.current) return;
        if (!boundaryHit) {
          const elapsed = (Date.now() - startedAt) / 1000;
          const ratio = Math.min(0.98, elapsed / Math.max(1, est));
          setProgress(ratio);
          setCurrentTime(Math.min(est, elapsed));
        }
      }, 220);

      utterance.onend = () => {
        clearTimers();
        if (myRequest !== requestIdRef.current) return;
        usingSpeechRef.current = false;
        setUsingSpeech(false);
        handleChapterFinished(story, chIdx);
      };

      utterance.onerror = () => {
        clearTimers();
        if (myRequest !== requestIdRef.current) return;
        usingSpeechRef.current = false;
        setUsingSpeech(false);
        setStatus('idle');
      };

      setStatus('playing');
      window.speechSynthesis.speak(utterance);
    },
    [clearTimers, handleChapterFinished]
  );

  const playChapterUrl = useCallback(
    (story: BibleStory, chIdx: number, url: string, text: string, myRequest: number) => {
      usingSpeechRef.current = false;
      setUsingSpeech(false);
      clearTimers();

      const audio = getAudioPlayer(url);
      audio.playbackRate = speedRef.current;
      audioRef.current = audio;
      audioSrcRef.current = audio.src;
      const est = estimateDuration(text, speedRef.current);

      audio.onloadedmetadata = () => {
        if (myRequest !== requestIdRef.current) return;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setDuration(audio.duration);
        }
      };
      audio.ontimeupdate = () => {
        if (myRequest !== requestIdRef.current) return;
        const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : est;
        setCurrentTime(audio.currentTime);
        setDuration(dur);
        setProgress(Math.min(1, audio.currentTime / Math.max(0.1, dur)));
      };
      audio.onended = () => {
        if (myRequest !== requestIdRef.current) return;
        handleChapterFinished(story, chIdx);
      };
      audio.onerror = () => {
        if (myRequest !== requestIdRef.current) return;
        speakChapterWithDevice(story, chIdx, text, myRequest);
      };

      setSourceLabel('Studio Voice');
      setStatus('playing');
      audio.play().catch(() => {
        if (myRequest !== requestIdRef.current) return;
        speakChapterWithDevice(story, chIdx, text, myRequest);
      });
    },
    [clearTimers, handleChapterFinished, speakChapterWithDevice]
  );

  const startChapterPlayback = useCallback(
    async (story: BibleStory, chIdx: number) => {
      // Wake sound while still inside the tap (iPhone); harmless when a chapter auto-advances.
      unlockAudio();
      const storyChapters = buildStoryChapters(story);
      const safeIdx = Math.max(0, Math.min(storyChapters.length - 1, chIdx));
      const chapter = storyChapters[safeIdx];

      haltVoiceOnly();
      const myRequest = requestIdRef.current;

      setActiveStoryId(story.id);
      setChapterIndex(safeIdx);
      setIsVisible(true);
      setProgress(0);
      setCurrentTime(0);
      setDuration(estimateDuration(chapter.text, speedRef.current));

      if (ambientModeRef.current !== 'off') {
        startAmbientSound(ambientModeRef.current, ambientVolRef.current);
      }

      const cacheKey = `${getLang()}:${voiceRef.current}:${chapter.text}`;
      const cached = podcastAudioCache.get(cacheKey);
      if (cached) {
        playChapterUrl(story, safeIdx, cached, chapter.text, myRequest);
        return;
      }

      setStatus('loading');
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: chapter.text, voice: voiceRef.current, lang: getLang() }),
        });

        if (myRequest !== requestIdRef.current) return;
        if (!res.ok) {
          speakChapterWithDevice(story, safeIdx, chapter.text, myRequest);
          return;
        }
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (myRequest !== requestIdRef.current) return;
        if (!data.audioBase64) {
          speakChapterWithDevice(story, safeIdx, chapter.text, myRequest);
          return;
        }
        const blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
        podcastAudioCache.set(cacheKey, blobUrl);
        playChapterUrl(story, safeIdx, blobUrl, chapter.text, myRequest);
      } catch {
        if (myRequest !== requestIdRef.current) return;
        speakChapterWithDevice(story, safeIdx, chapter.text, myRequest);
      }
    },
    [haltVoiceOnly, playChapterUrl, speakChapterWithDevice]
  );

  startChapterPlaybackRef.current = (story, chIdx) => {
    void startChapterPlayback(story, chIdx);
  };

  const playStory = useCallback(
    (story: BibleStory, startChapter = 0) => {
      setQueueModeActive(false);
      setQueueFinishedNotice(null);
      void startChapterPlayback(story, startChapter);
    },
    [startChapterPlayback]
  );

  const togglePlay = useCallback(() => {
    if (status === 'playing' || status === 'loading') {
      if (status === 'loading') {
        haltVoiceOnly();
        setStatus('paused');
        return;
      }
      if (usingSpeechRef.current && 'speechSynthesis' in window) {
        window.speechSynthesis.pause();
      } else if (audioRef.current) {
        audioRef.current.pause();
      }
      setStatus('paused');
      return;
    }

    if (status === 'paused') {
      if (usingSpeechRef.current && 'speechSynthesis' in window) {
        window.speechSynthesis.resume();
        setStatus('playing');
        return;
      }
      if (audioRef.current && audioRef.current.src) {
        setStatus('playing');
        audioRef.current.play().catch(() => {
          void startChapterPlayback(activeStory, chapterIndex);
        });
        return;
      }
    }

    setQueueFinishedNotice(null);
    void startChapterPlayback(activeStory, chapterIndex);
  }, [activeStory, chapterIndex, haltVoiceOnly, startChapterPlayback, status]);

  const prevChapter = useCallback(() => {
    if (chapterIndex > 0) {
      void startChapterPlayback(activeStory, chapterIndex - 1);
    } else {
      void startChapterPlayback(activeStory, 0);
    }
  }, [activeStory, chapterIndex, startChapterPlayback]);

  const nextChapter = useCallback(() => {
    if (chapterIndex + 1 < chapters.length) {
      void startChapterPlayback(activeStory, chapterIndex + 1);
      return;
    }
    if (queueModeActiveRef.current && queueIdsRef.current.length > 0) {
      const qIds = queueIdsRef.current;
      const qPos = qIds.indexOf(activeStory.id);
      if (qPos >= 0 && qPos + 1 < qIds.length) {
        const nextQueued = BIBLE_STORIES.find((s) => s.id === qIds[qPos + 1]);
        if (nextQueued) {
          void startChapterPlayback(nextQueued, 0);
          return;
        }
      }
      stopAllPlayback(false);
      setQueueModeActive(false);
      const count = qIds.length;
      setQueueFinishedNotice(
        count === 1
          ? t('Your bedtime story finished — sweet dreams!')
          : t('All {n} bedtime stories finished — sweet dreams!', { n: count })
      );
      return;
    }
    const idx = BIBLE_STORIES.findIndex((s) => s.id === activeStory.id);
    const next = BIBLE_STORIES[(idx + 1) % BIBLE_STORIES.length];
    void startChapterPlayback(next, 0);
  }, [activeStory, chapterIndex, chapters.length, startChapterPlayback, stopAllPlayback]);

  const jumpToChapter = useCallback(
    (idx: number) => {
      void startChapterPlayback(activeStory, idx);
    },
    [activeStory, startChapterPlayback]
  );

  const prevStory = useCallback(() => {
    if (queueModeActiveRef.current && queueIdsRef.current.length > 0) {
      const qIds = queueIdsRef.current;
      const qPos = qIds.indexOf(activeStory.id);
      const targetIdx = qPos > 0 ? qPos - 1 : 0;
      const target = BIBLE_STORIES.find((s) => s.id === qIds[targetIdx]);
      if (target) {
        void startChapterPlayback(target, 0);
        return;
      }
    }
    const idx = BIBLE_STORIES.findIndex((s) => s.id === activeStory.id);
    const prev = BIBLE_STORIES[(idx - 1 + BIBLE_STORIES.length) % BIBLE_STORIES.length];
    void startChapterPlayback(prev, 0);
  }, [activeStory.id, startChapterPlayback]);

  const nextStory = useCallback(() => {
    if (queueModeActiveRef.current && queueIdsRef.current.length > 0) {
      const qIds = queueIdsRef.current;
      const qPos = qIds.indexOf(activeStory.id);
      const nextIdx = qPos >= 0 ? (qPos + 1) % qIds.length : 0;
      const target = BIBLE_STORIES.find((s) => s.id === qIds[nextIdx]);
      if (target) {
        void startChapterPlayback(target, 0);
        return;
      }
    }
    const idx = BIBLE_STORIES.findIndex((s) => s.id === activeStory.id);
    const next = BIBLE_STORIES[(idx + 1) % BIBLE_STORIES.length];
    void startChapterPlayback(next, 0);
  }, [activeStory.id, startChapterPlayback]);

  const seek = useCallback((ratio: number) => {
    const clamped = Math.max(0, Math.min(1, ratio));
    if (!usingSpeechRef.current && audioRef.current && Number.isFinite(audioRef.current.duration)) {
      audioRef.current.currentTime = clamped * audioRef.current.duration;
      setCurrentTime(audioRef.current.currentTime);
      setProgress(clamped);
    }
  }, []);

  const setSleepTimer = useCallback((mode: SleepTimerMode) => {
    setSleepTimerMode(mode);
    if (mode === 'off' || mode === 'story') {
      setSleepSecondsLeft(null);
    } else {
      setSleepSecondsLeft(Number(mode) * 60);
    }
  }, []);

  const setAmbientMode = useCallback((mode: AmbientSoundscape) => {
    setAmbientModeState(mode);
    if (mode === 'off') {
      stopAmbientSound();
    }
  }, []);

  const setAmbientVolumeLevel = useCallback((vol: number) => {
    setAmbientVolumeState(Math.max(0.05, Math.min(0.45, vol)));
  }, []);

  const removeFromQueue = useCallback(
    (storyId: string) => {
      setQueueFinishedNotice(null);
      const next = queueIdsRef.current.filter((id) => id !== storyId);
      setQueueIds(next);
      if (next.length === 0 || (queueModeActiveRef.current && storyId === activeStoryId)) {
        setQueueModeActive(false);
      }
    },
    [activeStoryId]
  );

  const toggleInQueue = useCallback(
    (storyId: string) => {
      setQueueFinishedNotice(null);
      const current = queueIdsRef.current;
      if (current.includes(storyId)) {
        const next = current.filter((id) => id !== storyId);
        setQueueIds(next);
        if (next.length === 0 || (queueModeActiveRef.current && storyId === activeStoryId)) {
          setQueueModeActive(false);
        }
        return;
      }
      if (current.length >= MAX_QUEUE_SIZE) return;
      setQueueIds([...current, storyId]);
    },
    [activeStoryId]
  );

  const moveQueueItem = useCallback((index: number, direction: -1 | 1) => {
    setQueueIds((prev) => {
      const target = index + direction;
      if (index < 0 || index >= prev.length || target < 0 || target >= prev.length) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  }, []);

  const applyQueuePreset = useCallback((ids: string[]) => {
    const clean = normalizeQueueIds(ids);
    setQueueIds(clean);
    setQueueFinishedNotice(null);
    setQueueModeActive(false);
  }, []);

  const clearQueue = useCallback(() => {
    setQueueIds([]);
    setQueueModeActive(false);
    setQueueFinishedNotice(null);
  }, []);

  const playQueue = useCallback(
    (startIndex = 0) => {
      const qIds = queueIdsRef.current;
      if (qIds.length === 0) return;
      const safeIdx = Math.max(0, Math.min(qIds.length - 1, startIndex));
      const target = BIBLE_STORIES.find((s) => s.id === qIds[safeIdx]);
      if (!target) return;
      setQueueFinishedNotice(null);
      setQueueModeActive(true);
      void startChapterPlayback(target, 0);
    },
    [startChapterPlayback]
  );

  const dismissQueueNotice = useCallback(() => {
    setQueueFinishedNotice(null);
  }, []);

  const stopAndDismiss = useCallback(() => {
    stopAllPlayback(true);
    setSleepTimerMode('off');
    setSleepSecondsLeft(null);
    setQueueModeActive(false);
    setQueueFinishedNotice(null);
  }, [stopAllPlayback]);

  return {
    activeStory,
    activeStoryId,
    chapters,
    chapterIndex,
    currentChapter,
    status,
    sourceLabel,
    speed,
    autoPlayNext,
    sleepTimerMode,
    sleepSecondsLeft,
    ambientMode,
    ambientVolume,
    isVisible,
    progress,
    currentTime,
    duration,
    canSeek: !usingSpeech && Boolean(audioRef.current),
    queueIds,
    queueStories,
    queueModeActive,
    queuePosition,
    queueFinishedNotice,
    playStory,
    togglePlay,
    stopAndDismiss,
    prevChapter,
    nextChapter,
    jumpToChapter,
    prevStory,
    nextStory,
    seek,
    setSpeed: setSpeedState,
    setAutoPlayNext,
    setSleepTimer,
    setAmbientMode,
    setAmbientVolumeLevel,
    toggleInQueue,
    removeFromQueue,
    moveQueueItem,
    applyQueuePreset,
    clearQueue,
    playQueue,
    dismissQueueNotice,
  };
}

const NIGHT_STARS = [
  { top: '8%', left: '10%', size: 3, delay: '0s' },
  { top: '14%', left: '28%', size: 2, delay: '0.7s' },
  { top: '9%', left: '54%', size: 3, delay: '1.2s' },
  { top: '18%', left: '76%', size: 2.5, delay: '0.4s' },
  { top: '11%', left: '89%', size: 3, delay: '1.7s' },
  { top: '29%', left: '6%', size: 2, delay: '0.9s' },
  { top: '34%', left: '93%', size: 2.5, delay: '0.2s' },
  { top: '52%', left: '4%', size: 2, delay: '1.4s' },
  { top: '61%', left: '95%', size: 3, delay: '0.6s' },
  { top: '79%', left: '14%', size: 2, delay: '1.1s' },
  { top: '84%', left: '82%', size: 2.5, delay: '0.3s' },
];

interface AudioPodcastViewProps {
  podcast: StoryPodcastController;
  storyProgress: Record<string, StoryProgress>;
  bedtimeMode: boolean;
  onToggleBedtime: () => void;
  onOpenReader: (story: BibleStory) => void;
  onOpenPrayer?: () => void;
  onBackHome: () => void;
}

export function AudioPodcastView({
  podcast,
  storyProgress,
  bedtimeMode,
  onToggleBedtime,
  onOpenReader,
  onOpenPrayer,
  onBackHome,
}: AudioPodcastViewProps) {
  const lang = useLang();
  const [dimmed, setDimmed] = useState(false);

  const sleepCountdownLabel =
    podcast.sleepSecondsLeft !== null
      ? formatClock(podcast.sleepSecondsLeft)
      : podcast.sleepTimerMode === 'story'
        ? t('End of story')
        : null;

  const isPlaying = podcast.status === 'playing';
  const isLoading = podcast.status === 'loading';

  const cardBg = bedtimeMode
    ? 'bg-[#2C2117]/90 border-[#57412B]'
    : 'bg-[#212842]/90 border-[#364166]';
  const panelSoft = bedtimeMode
    ? 'bg-[#382B1E] border-[#5E4730]'
    : 'bg-[#2B3454] border-[#3F4B73]';
  const textMuted = bedtimeMode ? 'text-[#D6BE99]' : 'text-slate-300';
  const accentBtn = bedtimeMode
    ? 'bg-amber-500 text-[#211A13] hover:bg-amber-400'
    : 'bg-amber-400 text-slate-950 hover:bg-amber-300';

  // No voice speaks Luganda yet, so the listening room explains that instead.
  if (!canReadAloud(lang)) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className={`rounded-3xl border p-8 text-center space-y-4 ${cardBg} text-amber-50`}>
          <Headphones className="w-10 h-10 mx-auto text-amber-300" aria-hidden="true" />
          <h1 className="font-display text-2xl sm:text-3xl font-bold">{t('Bedtime Story Podcast')}</h1>
          <p className="text-base leading-relaxed text-amber-100/90">
            {t('Read-aloud is not available in Luganda yet. Read the page together, or switch to English or Kiswahili to listen.')}
          </p>
          <button type="button" onClick={onBackHome} className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold min-h-[44px] ${accentBtn}`}>
            {t('Back to Stories')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative min-h-[calc(100vh-4rem)] overflow-hidden transition-colors duration-500 ${
        bedtimeMode
          ? 'bg-gradient-to-b from-[#1E160F] via-[#241B12] to-[#1A130D] text-[#FAF0DA]'
          : 'bg-gradient-to-b from-[#131829] via-[#171C2E] to-[#101423] text-slate-100'
      }`}
    >
      {/* Gentle twinkling night sky */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {NIGHT_STARS.map((star, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-amber-200/70 animate-twinkle"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: star.delay,
            }}
          />
        ))}
      </div>

      {/* Eyes-Closed Dimmer Curtain */}
      {dimmed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('Eyes-Closed Listening Screen')}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center transition-colors duration-500 ${
            bedtimeMode ? 'bg-[#0F0A06]/[0.97]' : 'bg-[#080B14]/[0.96]'
          }`}
        >
          <div className="max-w-sm w-full space-y-8 flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              <div
                className={`w-28 h-28 rounded-full flex items-center justify-center border ${
                  bedtimeMode
                    ? 'bg-amber-900/25 border-amber-500/30 shadow-[0_0_55px_rgba(245,158,11,0.2)]'
                    : 'bg-indigo-900/25 border-amber-200/25 shadow-[0_0_55px_rgba(253,230,138,0.18)]'
                }`}
              >
                <Moon className="w-12 h-12 text-amber-300/90 fill-amber-200/70 animate-float-gentle" />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-200/70">
                {t('Eyes-Closed Mode')}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-amber-50/95">
                {podcast.activeStory.title}
              </h2>
              <p className="text-sm text-amber-100/65">
                {podcast.currentChapter.label} · {podcast.currentChapter.title}
              </p>
              {sleepCountdownLabel && (
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300/85 pt-1 tabular-nums">
                  <Timer className="w-3.5 h-3.5" />
                  {t('Sleep timer:')} {sleepCountdownLabel}
                </p>
              )}
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={podcast.togglePlay}
                aria-label={isPlaying ? t('Pause story') : t('Play story')}
                className="w-16 h-16 rounded-full bg-amber-400/90 text-slate-950 flex items-center justify-center hover:bg-amber-300 active:scale-95 transition-all cursor-pointer shadow-lg"
              >
                {isLoading ? (
                  <Loader2 className="w-7 h-7 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-7 h-7" />
                ) : (
                  <Play className="w-7 h-7 fill-current ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setDimmed(false)}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl border border-amber-200/25 bg-white/5 text-amber-100 text-sm font-semibold hover:bg-white/10 transition-colors cursor-pointer min-h-[52px]"
              >
                <Eye className="w-4 h-4" />
                {t('Wake Screen')}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
        {/* Top controls bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className={`inline-flex items-center gap-2 text-sm font-semibold transition-colors cursor-pointer min-h-[40px] ${
              bedtimeMode
                ? 'text-[#E8D5B5] hover:text-amber-300'
                : 'text-slate-300 hover:text-amber-300'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            {t('Back to Stories')}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleBedtime}
              aria-pressed={bedtimeMode}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-h-[38px] ${
                bedtimeMode
                  ? 'bg-amber-500 border-amber-400 text-[#211A13]'
                  : 'bg-white/10 border-white/15 text-amber-100 hover:bg-white/15'
              }`}
            >
              <Moon className={`w-3.5 h-3.5 ${bedtimeMode ? 'fill-current' : ''}`} />
              {bedtimeMode ? t('Warm Night: On') : t('Warm Night Tint')}
            </button>

            <button
              type="button"
              onClick={() => setDimmed(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-h-[38px] ${
                bedtimeMode
                  ? 'bg-[#3B2D1E] border-[#75583B] text-amber-200 hover:bg-[#4A3826]'
                  : 'bg-indigo-500/25 border-indigo-400/35 text-indigo-100 hover:bg-indigo-500/35'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              {t('Eyes-Closed Mode')}
            </button>

            <button
              type="button"
              onClick={() => onOpenReader(podcast.activeStory)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-h-[38px] ${
                bedtimeMode
                  ? 'bg-[#3B2D1E] border-[#5E4730] text-[#F3E2C1] hover:bg-[#4A3826]'
                  : 'bg-white/10 border-white/15 text-slate-100 hover:bg-white/15'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              {t('Open Picture Book')}
            </button>

            {onOpenPrayer && (
              <button
                type="button"
                onClick={onOpenPrayer}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-300/50 bg-amber-400/20 text-amber-200 text-xs font-semibold hover:bg-amber-400/30 transition-colors cursor-pointer min-h-[38px]"
              >
                <Moon className="w-3.5 h-3.5 fill-amber-300/70" />
                {t('Bedtime Prayer')}
              </button>
            )}
          </div>
        </div>

        {/* Hero Heading */}
        <header className="space-y-1.5">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-amber-300">
            <Headphones className="w-4 h-4" />
            {t('Sunbeam Story Radio · Audio-Only Listening')}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
            {t('Cozy Bible Story Podcast')}
          </h1>
          <p className={`text-sm sm:text-base max-w-2xl ${textMuted}`}>
            {t('Snuggle up, close your eyes, and listen to gentle Bible stories with soft bedtime sounds and a sleep timer.')}
          </p>
        </header>

        {/* Main 2-column Podcast Studio Layout */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Player Card */}
          <section
            aria-label={t('Audio podcast player')}
            className={`lg:col-span-7 rounded-3xl border p-5 sm:p-7 space-y-6 shadow-xl ${cardBg}`}
          >
            {/* Episode Artwork + Title */}
            <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-stretch">
              <div className="relative w-full sm:w-44 h-44 rounded-2xl overflow-hidden shrink-0 border border-white/15 shadow-md">
                <StoryArtwork
                  story={podcast.activeStory}
                  className={`w-full h-full ${bedtimeMode ? 'bedtime-art-filter' : 'brightness-90'}`}
                />
                {isPlaying && (
                  <div
                    className="absolute bottom-2.5 right-2.5 px-2.5 py-1.5 rounded-xl bg-slate-950/70 backdrop-blur-xs flex items-end gap-1 h-7"
                    aria-label={t('Playing audio')}
                  >
                    <span className="w-1 h-4 bg-amber-300 rounded-full animate-wave-1" />
                    <span className="w-1 h-4 bg-amber-400 rounded-full animate-wave-2" />
                    <span className="w-1 h-4 bg-sky-300 rounded-full animate-wave-3" />
                    <span className="w-1 h-4 bg-amber-200 rounded-full animate-wave-4" />
                  </div>
                )}
              </div>

              <div className="flex-1 flex flex-col justify-between text-center sm:text-left space-y-3 min-w-0">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-amber-300">
                    {podcast.activeStory.reference} · {podcast.currentChapter.label} of{' '}
                    {podcast.chapters.length}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                    {podcast.activeStory.title}
                  </h2>
                  <p className={`text-sm font-medium ${textMuted}`}>
                    {podcast.currentChapter.title}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs">
                  <span className={`px-2.5 py-1 rounded-lg border ${panelSoft} text-amber-100`}>
                    {t(podcast.sourceLabel)}
                  </span>
                  {podcast.queueModeActive && podcast.queuePosition >= 0 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400/20 border border-amber-300/45 text-amber-200 font-semibold tabular-nums">
                      <ListOrdered className="w-3.5 h-3.5" />
                      Queue {podcast.queuePosition + 1}/{podcast.queueIds.length}
                    </span>
                  )}
                  {sleepCountdownLabel && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200 tabular-nums">
                      <Timer className="w-3.5 h-3.5" />
                      {sleepCountdownLabel}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {podcast.queueFinishedNotice && (
              <div
                role="status"
                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
                  bedtimeMode
                    ? 'bg-amber-500/15 border-amber-400/40 text-amber-100'
                    : 'bg-indigo-500/20 border-indigo-300/40 text-amber-100'
                }`}
              >
                <span className="inline-flex items-center gap-2 font-medium">
                  <Moon className="w-4 h-4 text-amber-300 fill-amber-200/70 shrink-0" />
                  {podcast.queueFinishedNotice}
                </span>
                <button
                  type="button"
                  onClick={podcast.dismissQueueNotice}
                  aria-label={t('Dismiss bedtime notice')}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-amber-200 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className={`text-xs font-semibold tabular-nums w-10 ${textMuted}`}>
                  {formatClock(podcast.currentTime)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(podcast.progress * 100)}
                  onChange={(e) => podcast.seek(Number(e.target.value) / 100)}
                  disabled={!podcast.canSeek}
                  aria-label={t('Episode chapter progress')}
                  className="flex-1 h-2 rounded-full accent-amber-400 cursor-pointer disabled:cursor-default"
                />
                <span className={`text-xs font-semibold tabular-nums w-10 text-right ${textMuted}`}>
                  {formatClock(podcast.duration)}
                </span>
              </div>

              {/* Chapter jump pills */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1" aria-label={t('Story chapters')}>
                {podcast.chapters.map((ch) => {
                  const active = ch.index === podcast.chapterIndex;
                  const done = ch.index < podcast.chapterIndex;
                  return (
                    <button
                      key={ch.index}
                      type="button"
                      onClick={() => podcast.jumpToChapter(ch.index)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer min-h-[30px] ${
                        active
                          ? accentBtn
                          : done
                            ? 'bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                            : `${panelSoft} ${textMuted} hover:text-white`
                      }`}
                    >
                      {ch.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Transport Controls */}
            <div className="flex items-center justify-center gap-3 sm:gap-5 py-1">
              <button
                type="button"
                onClick={podcast.prevStory}
                aria-label={t('Previous story episode')}
                title={t('Previous Story')}
                className={`w-11 h-11 rounded-2xl border flex items-center justify-center transition-colors cursor-pointer ${panelSoft} text-slate-100 hover:border-amber-300`}
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={podcast.prevChapter}
                className={`px-3.5 h-11 rounded-2xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${panelSoft} text-slate-100 hover:border-amber-300`}
              >
                {t('Prev Part')}
              </button>

              <button
                type="button"
                onClick={podcast.togglePlay}
                aria-label={isPlaying ? t('Pause story') : t('Play story')}
                className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-all cursor-pointer ${accentBtn}`}
              >
                {isLoading ? (
                  <Loader2 className="w-7 h-7 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-7 h-7" />
                ) : (
                  <Play className="w-7 h-7 fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={podcast.nextChapter}
                className={`px-3.5 h-11 rounded-2xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${panelSoft} text-slate-100 hover:border-amber-300`}
              >
                {t('Next Part')}
              </button>

              <button
                type="button"
                onClick={podcast.nextStory}
                aria-label={t('Next story episode')}
                title={t('Next Story')}
                className={`w-11 h-11 rounded-2xl border flex items-center justify-center transition-colors cursor-pointer ${panelSoft} text-slate-100 hover:border-amber-300`}
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            {/* Playback Options: Speed + Auto-Play Next */}
            <div className={`rounded-2xl border p-4 space-y-4 ${panelSoft}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-amber-200">{t('Reading Speed')}</span>
                <div className="flex items-center gap-1.5" role="group" aria-label={t('Narration speed')}>
                  {(
                    [
                      { value: 0.8 as PodcastSpeed, label: '0.8× Cozy' },
                      { value: 0.95 as PodcastSpeed, label: '0.95× Normal' },
                      { value: 1.1 as PodcastSpeed, label: '1.1× Lively' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => podcast.setSpeed(opt.value)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
                        podcast.speed === opt.value
                          ? accentBtn
                          : 'bg-black/20 text-slate-200 hover:bg-black/35'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                <div>
                  <p className="text-xs font-semibold text-amber-200">{t('Auto-Play Next Story')}</p>
                  <p className={`text-[11px] ${textMuted}`}>
                    {t('Keep listening seamlessly to the next Bible episode')}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={podcast.autoPlayNext}
                  onClick={() => podcast.setAutoPlayNext(!podcast.autoPlayNext)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
                    podcast.autoPlayNext
                      ? 'bg-emerald-500/85 text-slate-950'
                      : 'bg-black/25 text-slate-200 hover:bg-black/40'
                  }`}
                >
                  {podcast.autoPlayNext ? t('On') : t('Off')}
                </button>
              </div>
            </div>

            {/* Sleep Timer & Ambient Bedtime Soundscapes */}
            <div className="grid sm:grid-cols-2 gap-4">
              {/* Sleep Timer */}
              <div className={`rounded-2xl border p-4 space-y-3 ${panelSoft}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                    <Timer className="w-4 h-4" />
                    {t('Sleep Timer')}
                  </span>
                  {sleepCountdownLabel && (
                    <span className="text-xs font-bold text-amber-300 tabular-nums">
                      {sleepCountdownLabel}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'off' as SleepTimerMode, label: t('Off') },
                      { id: '5' as SleepTimerMode, label: '5m' },
                      { id: '10' as SleepTimerMode, label: '10m' },
                      { id: '15' as SleepTimerMode, label: '15m' },
                      { id: '30' as SleepTimerMode, label: '30m' },
                      { id: 'story' as SleepTimerMode, label: t('End of Story') },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => podcast.setSleepTimer(opt.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
                        podcast.sleepTimerMode === opt.id
                          ? accentBtn
                          : 'bg-black/20 text-slate-200 hover:bg-black/35'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ambient Bedtime Sound */}
              <div className={`rounded-2xl border p-4 space-y-3 ${panelSoft}`}>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                  <Sparkles className="w-4 h-4" />
                  {t('Background Sound')}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => podcast.setAmbientMode('off')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
                      podcast.ambientMode === 'off'
                        ? accentBtn
                        : 'bg-black/20 text-slate-200 hover:bg-black/35'
                    }`}
                  >
                    <VolumeX className="w-3.5 h-3.5" />
                    {t('Off')}
                  </button>
                  <button
                    type="button"
                    onClick={() => podcast.setAmbientMode('rain')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
                      podcast.ambientMode === 'rain'
                        ? accentBtn
                        : 'bg-black/20 text-slate-200 hover:bg-black/35'
                    }`}
                  >
                    <CloudRain className="w-3.5 h-3.5" />
                    {t('Gentle Rain')}
                  </button>
                  <button
                    type="button"
                    onClick={() => podcast.setAmbientMode('lullaby')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
                      podcast.ambientMode === 'lullaby'
                        ? accentBtn
                        : 'bg-black/20 text-slate-200 hover:bg-black/35'
                    }`}
                  >
                    <Music2 className="w-3.5 h-3.5" />
                    {t('Soft Lullaby')}
                  </button>
                </div>
                {podcast.ambientMode !== 'off' && (
                  <div className="flex items-center gap-2 pt-1">
                    <Volume2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <input
                      type="range"
                      min={5}
                      max={45}
                      value={Math.round(podcast.ambientVolume * 100)}
                      onChange={(e) => podcast.setAmbientVolumeLevel(Number(e.target.value) / 100)}
                      aria-label={t('Background sound volume')}
                      className="flex-1 h-1.5 rounded-full accent-amber-400 cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Bedtime Queue & Story Episodes */}
          <aside
            aria-label={t('Story podcast episodes and bedtime queue')}
            className="lg:col-span-5 space-y-5"
          >
            {/* 3-Story Bedtime Queue Card */}
            <section
              aria-label={t('Tonight\'s bedtime queue')}
              className={`rounded-3xl border p-5 sm:p-6 space-y-4 shadow-xl ${cardBg}`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg sm:text-xl font-bold text-white inline-flex items-center gap-2">
                  <ListOrdered className="w-5 h-5 text-amber-300" />
                  {t('Bedtime Queue')}
                </h2>
                <span className="text-xs font-bold text-amber-200 tabular-nums px-2.5 py-1 rounded-lg bg-black/25">
                  {podcast.queueStories.length}/{MAX_QUEUE_SIZE}
                </span>
              </div>

              <p className={`text-xs leading-relaxed ${textMuted}`}>
                {t('Line up to 3 soothing stories to play automatically back-to-back, then drift off softly.')}
              </p>

              {/* Quick preset pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => podcast.applyQueuePreset(COZY_TRIO_IDS)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
                    COZY_TRIO_IDS.every((id, i) => podcast.queueIds[i] === id) &&
                    podcast.queueIds.length === COZY_TRIO_IDS.length
                      ? 'bg-amber-400/25 border-amber-300/60 text-amber-100'
                      : `${panelSoft} text-slate-200 hover:border-amber-300/50`
                  }`}
                >
                  {t('Cozy Bedtime Trio')}
                </button>
                <button
                  type="button"
                  onClick={() => podcast.applyQueuePreset(KIND_HEARTS_TRIO_IDS)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
                    KIND_HEARTS_TRIO_IDS.every((id, i) => podcast.queueIds[i] === id) &&
                    podcast.queueIds.length === KIND_HEARTS_TRIO_IDS.length
                      ? 'bg-amber-400/25 border-amber-300/60 text-amber-100'
                      : `${panelSoft} text-slate-200 hover:border-amber-300/50`
                  }`}
                >
                  {t('Kind Hearts Trio')}
                </button>
                {podcast.queueStories.length > 0 && (
                  <button
                    type="button"
                    onClick={podcast.clearQueue}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-black/20 text-slate-300 hover:text-white hover:bg-black/35 text-xs font-semibold transition-colors cursor-pointer min-h-[34px]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t('Clear')}
                  </button>
                )}
              </div>

              {/* Ordered queue slots */}
              {podcast.queueStories.length === 0 ? (
                <div className={`rounded-2xl border border-dashed p-4 text-center text-xs ${panelSoft} ${textMuted}`}>
                  {t('Tap')} <span className="font-semibold text-amber-200">{t('+ Queue')}</span> {t('on any story below or pick a trio preset above.')}
                </div>
              ) : (
                <ol className="space-y-2" aria-label={t('Queued bedtime stories')}>
                  {podcast.queueStories.map((story, idx) => {
                    const isCurrentQueued =
                      podcast.queueModeActive && podcast.activeStoryId === story.id;
                    return (
                      <li
                        key={story.id}
                        className={`flex items-center gap-2.5 p-2 rounded-2xl border transition-colors ${
                          isCurrentQueued
                            ? bedtimeMode
                              ? 'bg-amber-500/20 border-amber-400/60'
                              : 'bg-amber-400/15 border-amber-300/60'
                            : panelSoft
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => podcast.playQueue(idx)}
                          className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
                          aria-label={t('Play queued story {n}: {title}', { n: idx + 1, title: story.title })}
                        >
                          <span
                            className={`w-6 h-6 rounded-lg text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                              isCurrentQueued
                                ? accentBtn
                                : 'bg-black/25 text-amber-200'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="w-10 h-9 rounded-lg overflow-hidden shrink-0 border border-white/10">
                            <StoryArtwork
                              story={story}
                              className={`w-full h-full ${bedtimeMode ? 'bedtime-art-filter' : 'brightness-90'}`}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-display text-xs sm:text-sm font-bold text-white truncate">
                              {story.shortTitle}
                            </p>
                            <p className="text-[10px] font-semibold text-amber-200/80">
                              {isCurrentQueued && isPlaying
                                ? t('Playing now')
                                : isCurrentQueued
                                  ? t('Up next in queue')
                                  : `~${t('{n} min', { n: story.readMinutes + 1 })}`}
                            </p>
                          </div>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => podcast.moveQueueItem(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Move ${story.shortTitle} earlier`}
                            className="w-8 h-8 rounded-lg bg-black/20 text-slate-200 hover:bg-black/35 disabled:opacity-30 disabled:cursor-default flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => podcast.moveQueueItem(idx, 1)}
                            disabled={idx === podcast.queueStories.length - 1}
                            aria-label={`Move ${story.shortTitle} later`}
                            className="w-8 h-8 rounded-lg bg-black/20 text-slate-200 hover:bg-black/35 disabled:opacity-30 disabled:cursor-default flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => podcast.removeFromQueue(story.id)}
                            aria-label={t('Remove {title} from queue', { title: story.shortTitle })}
                            className="w-8 h-8 rounded-lg bg-black/20 text-slate-300 hover:text-white hover:bg-rose-500/35 flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              {/* Primary Play Queue button */}
              <button
                type="button"
                onClick={() => {
                  if (podcast.queueModeActive && podcast.queuePosition >= 0) {
                    podcast.togglePlay();
                  } else {
                    podcast.playQueue(0);
                  }
                }}
                disabled={podcast.queueStories.length === 0}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition-all cursor-pointer min-h-[46px] disabled:opacity-40 disabled:cursor-default ${accentBtn}`}
              >
                {podcast.queueModeActive && podcast.queuePosition >= 0 && isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    Pause Queue ({podcast.queuePosition + 1}/{podcast.queueStories.length})
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    {podcast.queueStories.length === 3
                      ? t('Play All 3 Stories')
                      : podcast.queueStories.length === 1
                        ? t('Play Bedtime Story')
                        : t('Play Queue ({n})', { n: podcast.queueStories.length })}
                  </>
                )}
              </button>
            </section>

            {/* Full Story Episodes List */}
            <section
              aria-label={t('Story podcast episodes')}
              className={`rounded-3xl border p-5 sm:p-6 space-y-4 shadow-xl ${cardBg}`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-white inline-flex items-center gap-2">
                  <ListMusic className="w-5 h-5 text-amber-300" />
                  {t('Story Episodes')}
                </h2>
                <span className={`text-xs font-semibold ${textMuted}`}>
                  {t('{n} episodes', { n: BIBLE_STORIES.length })}
                </span>
              </div>

              <div className="space-y-2.5">
                {BIBLE_STORIES.map((story, idx) => {
                  const isActive = story.id === podcast.activeStoryId;
                  const done = Boolean(storyProgress[story.id]?.completed);
                  const queueIdx = podcast.queueIds.indexOf(story.id);
                  const isQueued = queueIdx >= 0;
                  const queueFull = podcast.queueIds.length >= MAX_QUEUE_SIZE && !isQueued;

                  return (
                    <div
                      key={story.id}
                      className={`w-full flex items-center gap-2 p-2.5 rounded-2xl border transition-all min-h-[68px] ${
                        isActive
                          ? bedtimeMode
                            ? 'bg-amber-500/20 border-amber-400/60'
                            : 'bg-amber-400/15 border-amber-300/60'
                          : `${panelSoft} hover:border-amber-300/40`
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (isActive && podcast.status === 'playing') {
                            podcast.togglePlay();
                          } else {
                            podcast.playStory(story, 0);
                          }
                        }}
                        className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer"
                      >
                        <div className="relative w-14 h-12 rounded-xl overflow-hidden shrink-0 border border-white/10">
                          <StoryArtwork
                            story={story}
                            className={`w-full h-full ${bedtimeMode ? 'bedtime-art-filter' : 'brightness-90'}`}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300/90">
                            <span>Ep {idx + 1}</span>
                            <span aria-hidden="true">·</span>
                            <span>~{t('{n} min', { n: story.readMinutes + 1 })}</span>
                            {done && (
                              <>
                                <span aria-hidden="true">·</span>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 inline" />
                              </>
                            )}
                          </div>
                          <p className="font-display text-sm sm:text-base font-bold text-white truncate">
                            {story.title}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => podcast.toggleInQueue(story.id)}
                        disabled={queueFull}
                        title={
                          isQueued
                            ? t('Remove from bedtime queue (#{n})', { n: queueIdx + 1 })
                            : queueFull
                              ? t('Queue is full (3/3)')
                              : t('Add to bedtime queue')
                        }
                        aria-label={
                          isQueued
                            ? t('Remove {title} from bedtime queue', { title: story.title })
                            : t('Add {title} to bedtime queue', { title: story.title })
                        }
                        className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer min-h-[34px] disabled:opacity-35 disabled:cursor-default ${
                          isQueued
                            ? 'bg-amber-400/25 border border-amber-300/60 text-amber-100 hover:bg-amber-400/35'
                            : 'bg-black/20 border border-white/10 text-slate-200 hover:bg-black/35 hover:text-white'
                        }`}
                      >
                        {isQueued ? (
                          <span className="tabular-nums">#{queueIdx + 1}</span>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>{t('Queue')}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (isActive && podcast.status === 'playing') {
                            podcast.togglePlay();
                          } else {
                            podcast.playStory(story, 0);
                          }
                        }}
                        aria-label={isActive && isPlaying ? `Pause ${story.title}` : `Play ${story.title}`}
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                          isActive && isPlaying
                            ? accentBtn
                            : 'bg-white/10 text-amber-200 hover:bg-white/20'
                        }`}
                      >
                        {isActive && isLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : isActive && isPlaying ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

interface PodcastMiniBarProps {
  podcast: StoryPodcastController;
  bedtimeMode: boolean;
  onExpand: () => void;
}

export function PodcastMiniBar({ podcast, bedtimeMode, onExpand }: PodcastMiniBarProps) {
  const isPlaying = podcast.status === 'playing';
  const isLoading = podcast.status === 'loading';
  const sleepLabel =
    podcast.sleepSecondsLeft !== null
      ? formatClock(podcast.sleepSecondsLeft)
      : podcast.sleepTimerMode === 'story'
        ? t('End')
        : null;

  return (
    <div
      aria-label={t('Story podcast mini player')}
      className="no-print fixed bottom-4 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none"
    >
      <div
        className={`pointer-events-auto max-w-2xl mx-auto rounded-2xl border shadow-2xl px-3 py-2.5 flex items-center gap-3 backdrop-blur-md transition-colors ${
          bedtimeMode
            ? 'bg-[#2B2016]/95 border-[#694F35] text-[#FAF0DA]'
            : 'bg-[#171C2E]/95 border-[#333F63] text-white'
        }`}
      >
        <button
          type="button"
          onClick={onExpand}
          className="relative w-12 h-11 rounded-xl overflow-hidden shrink-0 border border-white/15 cursor-pointer"
          aria-label={t('Open full Story Podcast player')}
        >
          <StoryArtwork
            story={podcast.activeStory}
            className={`w-full h-full ${bedtimeMode ? 'bedtime-art-filter' : ''}`}
          />
        </button>

        <button
          type="button"
          onClick={onExpand}
          className="flex-1 min-w-0 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-bold truncate">
              {podcast.activeStory.shortTitle}
            </span>
            {isPlaying && (
              <span className="flex items-end gap-0.5 h-3.5 shrink-0" aria-hidden="true">
                <span className="w-0.5 h-3 bg-amber-300 rounded-full animate-wave-1" />
                <span className="w-0.5 h-3 bg-amber-400 rounded-full animate-wave-2" />
                <span className="w-0.5 h-3 bg-sky-300 rounded-full animate-wave-3" />
              </span>
            )}
            {podcast.queueModeActive && podcast.queuePosition >= 0 && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/40 text-[10px] font-bold text-amber-200 tabular-nums shrink-0">
                Queue {podcast.queuePosition + 1}/{podcast.queueIds.length}
              </span>
            )}
            {sleepLabel && (
              <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-300 tabular-nums shrink-0">
                <Timer className="w-3 h-3" />
                {sleepLabel}
              </span>
            )}
          </div>
          <p className="text-[11px] text-amber-100/75 truncate">
            {podcast.currentChapter.label} · {podcast.currentChapter.title}
          </p>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={podcast.togglePlay}
            aria-label={isPlaying ? t('Pause podcast') : t('Play podcast')}
            className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center hover:bg-amber-300 active:scale-95 transition-all cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={podcast.nextStory}
            aria-label={t('Next story')}
            className="hidden sm:flex w-10 h-10 rounded-xl bg-white/10 text-slate-100 items-center justify-center hover:bg-white/20 transition-colors cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={podcast.stopAndDismiss}
            aria-label={t('Close podcast mini player')}
            className="w-9 h-9 rounded-xl bg-white/5 text-slate-300 flex items-center justify-center hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
