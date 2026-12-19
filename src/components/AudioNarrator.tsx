import { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { NarrationVoice } from '../types/bible';
import { canReadAloud, pickDeviceVoice, speechTag, t, useLang } from '../i18n';
import { getAudioPlayer, stopIfMine, unlockAudio } from '../lib/audioUnlock';

interface AudioNarratorProps {
  heading: string;
  bodyText: string;
  voice: NarrationVoice;
  autoAdvance: boolean;
  bedtimeMode?: boolean;
  onToggleAutoAdvance: () => void;
  onWordIndexChange?: (wordIndex: number | null) => void;
  onComplete?: () => void;
}

const audioUrlCache = new Map<string, string>();

function base64ToWavUrl(base64: string, mimeType = 'audio/wav'): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function AudioNarrator({
  heading,
  bodyText,
  voice,
  autoAdvance,
  bedtimeMode = false,
  onToggleAutoAdvance,
  onWordIndexChange,
  onComplete,
}: AudioNarratorProps) {
  const lang = useLang();
  const fullText = `${heading}. ${bodyText}`;
  const headingOffset = heading.length + 2; // accounts for ". "

  const words = useMemo(() => {
    const tokens: { text: string; start: number; end: number }[] = [];
    const regex = /\S+/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(bodyText)) !== null) {
      tokens.push({
        text: match[0],
        start: match.index,
        end: match.index + match[0].length,
      });
    }
    return tokens;
  }, [bodyText]);

  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'paused'>('idle');
  const [slowMode, setSlowMode] = useState(false);
  const [sourceLabel, setSourceLabel] = useState<'Studio Voice' | 'Device Voice'>('Studio Voice');
  const [notice, setNotice] = useState<string | null>(null);
  const [progress, setProgress] = useState(0); // 0 to 1
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioSrcRef = useRef<string | null>(null);
  const usingSpeechRef = useRef(false);
  const requestIdRef = useRef(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onWordRef = useRef(onWordIndexChange);
  onWordRef.current = onWordIndexChange;
  const fallbackTimerRef = useRef<number | null>(null);

  const estimatedSpeechDuration = useMemo(() => {
    const wordCount = Math.max(1, fullText.split(/\s+/).length);
    const wordsPerSec = slowMode ? 2.1 : 2.55;
    return wordCount / wordsPerSec;
  }, [fullText, slowMode]);

  const clearFallbackTimer = () => {
    if (fallbackTimerRef.current !== null) {
      window.clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  };

  const stopAll = () => {
    requestIdRef.current += 1;
    clearFallbackTimer();
    if (audioRef.current) {
      stopIfMine(audioRef.current, audioSrcRef.current);
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    usingSpeechRef.current = false;
    setStatus('idle');
    setProgress(0);
    setCurrentTime(0);
    onWordRef.current?.(null);
  };

  useEffect(() => {
    stopAll();
    setNotice(null);
    setDuration(estimatedSpeechDuration);
    return () => {
      stopAll();
    };
  }, [fullText, voice]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = slowMode ? 0.85 : 1.0;
    }
  }, [slowMode]);

  const updateWordFromRatio = (ratio: number) => {
    if (words.length === 0) return;
    const headingRatio = Math.min(0.18, headingOffset / Math.max(1, fullText.length));
    if (ratio < headingRatio) {
      onWordRef.current?.(null);
      return;
    }
    const bodyRatio = Math.min(1, Math.max(0, (ratio - headingRatio) / Math.max(0.01, 1 - headingRatio)));
    const idx = Math.min(words.length - 1, Math.floor(bodyRatio * words.length));
    onWordRef.current?.(idx);
  };

  const speakWithDevice = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setNotice('Audio narration is not supported in this browser.');
      setStatus('idle');
      return;
    }

    usingSpeechRef.current = true;
    setSourceLabel('Device Voice');
    setDuration(estimatedSpeechDuration);
    window.speechSynthesis.cancel();
    clearFallbackTimer();

    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.rate = slowMode ? 0.82 : 0.96;
    utterance.pitch = voice === 'Puck' ? 1.08 : voice === 'Zephyr' ? 1.02 : 1.05;

    utterance.lang = speechTag(lang);
    const friendly = pickDeviceVoice(window.speechSynthesis.getVoices(), lang);
    if (friendly) utterance.voice = friendly;

    const startedAt = Date.now();
    let boundaryFired = false;

    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        boundaryFired = true;
        const charIdx = event.charIndex;
        const overallRatio = Math.min(1, charIdx / Math.max(1, fullText.length));
        setProgress(overallRatio);
        setCurrentTime(overallRatio * estimatedSpeechDuration);

        const bodyCharIdx = charIdx - headingOffset;
        if (bodyCharIdx >= 0) {
          const foundIdx = words.findIndex((w) => bodyCharIdx >= w.start && bodyCharIdx <= w.end + 1);
          if (foundIdx >= 0) {
            onWordRef.current?.(foundIdx);
          }
        } else {
          onWordRef.current?.(null);
        }
      }
    };

    fallbackTimerRef.current = window.setInterval(() => {
      if (!usingSpeechRef.current) return;
      if (!boundaryFired) {
        const elapsed = (Date.now() - startedAt) / 1000;
        const ratio = Math.min(0.98, elapsed / Math.max(1, estimatedSpeechDuration));
        setProgress(ratio);
        setCurrentTime(elapsed);
        updateWordFromRatio(ratio);
      }
    }, 140);

    utterance.onend = () => {
      clearFallbackTimer();
      if (usingSpeechRef.current) {
        usingSpeechRef.current = false;
        setProgress(1);
        setCurrentTime(estimatedSpeechDuration);
        onWordRef.current?.(null);
        setStatus('idle');
        onCompleteRef.current?.();
      }
    };
    utterance.onerror = () => {
      clearFallbackTimer();
      usingSpeechRef.current = false;
      onWordRef.current?.(null);
      setStatus('idle');
    };

    setStatus('playing');
    window.speechSynthesis.speak(utterance);
  };

  const playAudioUrl = (url: string) => {
    usingSpeechRef.current = false;
    clearFallbackTimer();
    const audio = getAudioPlayer(url);
    audio.playbackRate = slowMode ? 0.85 : 1.0;
    audioRef.current = audio;
    audioSrcRef.current = audio.src;

    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    audio.ontimeupdate = () => {
      const dur = audio.duration || estimatedSpeechDuration;
      const ratio = dur > 0 ? Math.min(1, audio.currentTime / dur) : 0;
      setCurrentTime(audio.currentTime);
      setDuration(dur);
      setProgress(ratio);
      updateWordFromRatio(ratio);
    };
    audio.onended = () => {
      setProgress(1);
      setStatus('idle');
      onWordRef.current?.(null);
      onCompleteRef.current?.();
    };
    audio.onerror = () => {
      speakWithDevice();
    };

    setStatus('playing');
    audio.play().catch(() => {
      speakWithDevice();
    });
  };

  const handlePlayToggle = async () => {
    if (status === 'playing') {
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
      } else if (audioRef.current) {
        await audioRef.current.play().catch(() => speakWithDevice());
      }
      setStatus('playing');
      return;
    }

    // Wake sound during the tap, so the voice may play after it downloads (iPhone).
    unlockAudio();
    setNotice(null);
    setProgress(0);
    setCurrentTime(0);
    const cacheKey = `${lang}:${voice}:${fullText}`;
    const existingUrl = audioUrlCache.get(cacheKey);
    const myRequest = ++requestIdRef.current;

    if (existingUrl) {
      setSourceLabel('Studio Voice');
      playAudioUrl(existingUrl);
      return;
    }

    setStatus('loading');
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: fullText, voice, lang }),
      });

      if (myRequest !== requestIdRef.current) return;

      if (!response.ok) {
        setNotice('Using instant device reader voice.');
        speakWithDevice();
        return;
      }

      const data = (await response.json()) as { audioBase64?: string; mimeType?: string };
      if (myRequest !== requestIdRef.current) return;

      if (!data.audioBase64) {
        setNotice('Using instant device reader voice.');
        speakWithDevice();
        return;
      }

      const url = base64ToWavUrl(data.audioBase64, data.mimeType || 'audio/wav');
      audioUrlCache.set(cacheKey, url);
      setSourceLabel('Studio Voice');
      playAudioUrl(url);
    } catch {
      if (myRequest !== requestIdRef.current) return;
      setNotice('Using instant device reader voice.');
      speakWithDevice();
    }
  };

  const handleSeek = (value: number) => {
    const ratio = Math.min(1, Math.max(0, value / 100));
    setProgress(ratio);
    updateWordFromRatio(ratio);
    if (!usingSpeechRef.current && audioRef.current && Number.isFinite(audioRef.current.duration)) {
      audioRef.current.currentTime = ratio * audioRef.current.duration;
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  if (!canReadAloud(lang)) {
    return (
      <p
        className={`border rounded-2xl p-4 text-sm leading-relaxed ${
          bedtimeMode ? 'bg-[#3B2D1E] border-[#664C32] text-[#F3E2C1]' : 'bg-sky-50 border-sky-200 text-slate-700'
        }`}
      >
        <Volume2 className="inline w-4 h-4 mr-1.5 -mt-0.5" aria-hidden="true" />
        {t('Read-aloud is not available in Luganda yet. Read the page together, or switch to English or Kiswahili to listen.')}
      </p>
    );
  }

  return (
    <div
      className={`border rounded-2xl p-4 flex flex-col gap-3 transition-colors ${
        bedtimeMode
          ? 'bg-[#3B2D1E] border-[#664C32]'
          : 'bg-sky-50 border-sky-200'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePlayToggle}
            className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0 min-h-[44px] ${
              bedtimeMode
                ? 'bg-amber-700 text-[#FFF8EA] hover:bg-amber-600'
                : 'bg-sky-600 text-white hover:bg-sky-700'
            }`}
          >
            {status === 'loading' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : status === 'playing' ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 fill-current" />
            )}
            {status === 'loading'
              ? t('Warming Up Voice')
              : status === 'playing'
                ? t('Pause Story')
                : status === 'paused'
                  ? t('Keep Listening')
                  : t('Read to Me')}
          </button>

          {(status === 'playing' || status === 'paused') && (
            <button
              type="button"
              onClick={stopAll}
              aria-label={t('Restart narration')}
              className={`inline-flex items-center justify-center w-11 h-11 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                bedtimeMode
                  ? 'bg-[#4C3A27] border-[#75583B] text-[#F5E6CC] hover:bg-[#5B452F]'
                  : 'bg-white border-sky-200 text-sky-700 hover:bg-sky-100'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          {status === 'playing' && (
            <div className="flex items-end gap-1 h-5 px-1" aria-label={t('Audio playing')}>
              <span className={`w-1 h-5 rounded-full animate-wave-1 ${bedtimeMode ? 'bg-amber-400' : 'bg-sky-500'}`} />
              <span className={`w-1 h-5 rounded-full animate-wave-2 ${bedtimeMode ? 'bg-amber-300' : 'bg-amber-400'}`} />
              <span className={`w-1 h-5 rounded-full animate-wave-3 ${bedtimeMode ? 'bg-amber-500' : 'bg-emerald-500'}`} />
              <span className={`w-1 h-5 rounded-full animate-wave-4 ${bedtimeMode ? 'bg-amber-200' : 'bg-sky-400'}`} />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs font-medium">
          <button
            type="button"
            onClick={() => setSlowMode((prev) => !prev)}
            className={`px-3 py-2 rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[38px] ${
              bedtimeMode
                ? slowMode
                  ? 'bg-amber-800 border-amber-500 text-amber-100'
                  : 'bg-[#4C3A27] border-[#6B5339] text-[#F3E2C1] hover:bg-[#5B452F]'
                : slowMode
                  ? 'bg-amber-100 border-amber-300 text-amber-900'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {slowMode ? t('Speed: Slow') : t('Speed: Normal')}
          </button>
          <button
            type="button"
            onClick={onToggleAutoAdvance}
            className={`px-3 py-2 rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[38px] ${
              bedtimeMode
                ? autoAdvance
                  ? 'bg-emerald-900/70 border-emerald-600 text-emerald-100'
                  : 'bg-[#4C3A27] border-[#6B5339] text-[#F3E2C1] hover:bg-[#5B452F]'
                : autoAdvance
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {autoAdvance ? t('Auto-turn: On') : t('Auto-turn: Off')}
          </button>
        </div>
      </div>

      {/* Live read-along progress bar */}
      <div className="flex items-center gap-3">
        <span
          className={`text-[11px] font-semibold tabular-nums w-9 shrink-0 ${
            bedtimeMode ? 'text-[#E8D5B5]' : 'text-slate-600'
          }`}
        >
          {formatSeconds(currentTime)}
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(progress * 100)}
          onChange={(e) => handleSeek(Number(e.target.value))}
          disabled={usingSpeechRef.current}
          aria-label={t('Story narration progress')}
          className={`flex-1 h-2 rounded-full cursor-pointer disabled:cursor-default ${
            bedtimeMode ? 'accent-amber-500' : 'accent-sky-600'
          }`}
        />
        <span
          className={`text-[11px] font-semibold tabular-nums w-9 text-right shrink-0 ${
            bedtimeMode ? 'text-[#E8D5B5]' : 'text-slate-600'
          }`}
        >
          {formatSeconds(duration)}
        </span>
      </div>

      <div
        className={`flex items-center justify-between gap-2 text-xs ${
          bedtimeMode ? 'text-[#DEC8A4]' : 'text-slate-600'
        }`}
      >
        <span className="inline-flex items-center gap-1.5">
          <Volume2 className={`w-3.5 h-3.5 ${bedtimeMode ? 'text-amber-400' : 'text-sky-600'}`} />
          <span>{t(sourceLabel)}</span>
          <span aria-hidden="true">·</span>
          <span>{bedtimeMode ? t('Quiet bedtime voice ready') : t('Read-along highlight ready')}</span>
        </span>
        {notice && <span className={bedtimeMode ? 'text-amber-300' : 'text-amber-700'}>{t(notice)}</span>}
      </div>
    </div>
  );
}
