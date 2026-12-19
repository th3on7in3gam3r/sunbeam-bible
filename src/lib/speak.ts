import { getAudioPlayer, stopIfMine, unlockAudio } from './audioUnlock';
import { canReadAloud, getLang, pickDeviceVoice, speechTag } from '../i18n';
import { NarrationVoice } from '../types/bible';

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

export interface SpeechController {
  stop: () => void;
}

/**
 * Plays short narration text using Studio Voice (/api/tts) with seamless fallback to device SpeechSynthesis.
 */
export function speakTextOnce(
  text: string,
  voice: NarrationVoice,
  onStateChange?: (state: 'loading' | 'playing' | 'idle') => void
): SpeechController {
  let cancelled = false;
  let audio: HTMLAudioElement | null = null;
  let audioSrc: string | null = null;
  const lang = getLang();
  // Called from a tap: wake sound now so it may play after the voice downloads (iPhone).
  unlockAudio();

  const stop = () => {
    cancelled = true;
    if (audio) {
      stopIfMine(audio, audioSrc);
      audio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    onStateChange?.('idle');
  };

  const fallbackSpeak = () => {
    if (cancelled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onStateChange?.('idle');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.94;
    utterance.pitch = voice === 'Puck' ? 1.08 : 1.04;
    utterance.lang = speechTag(lang);
    const friendly = pickDeviceVoice(window.speechSynthesis.getVoices(), lang);
    if (friendly) utterance.voice = friendly;
    utterance.onend = () => {
      if (!cancelled) onStateChange?.('idle');
    };
    utterance.onerror = () => {
      if (!cancelled) onStateChange?.('idle');
    };
    onStateChange?.('playing');
    window.speechSynthesis.speak(utterance);
  };

  if (!canReadAloud(lang)) {
    onStateChange?.('idle');
    return { stop };
  }

  const cacheKey = `${lang}:${voice}:${text}`;
  const cachedUrl = audioUrlCache.get(cacheKey);
  if (cachedUrl) {
    audio = getAudioPlayer(cachedUrl);
    audioSrc = audio.src;
    audio.onended = () => {
      if (!cancelled) onStateChange?.('idle');
    };
    audio.onerror = fallbackSpeak;
    onStateChange?.('playing');
    audio.play().catch(fallbackSpeak);
    return { stop };
  }

  onStateChange?.('loading');
  void fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice, lang }),
  })
    .then(async (res) => {
      if (cancelled) return;
      if (!res.ok) {
        fallbackSpeak();
        return;
      }
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (cancelled) return;
      if (!data.audioBase64) {
        fallbackSpeak();
        return;
      }
      const url = base64ToWavUrl(data.audioBase64, data.mimeType || 'audio/wav');
      audioUrlCache.set(cacheKey, url);
      audio = getAudioPlayer(url);
      audioSrc = audio.src;
      audio.onended = () => {
        if (!cancelled) onStateChange?.('idle');
      };
      audio.onerror = fallbackSpeak;
      onStateChange?.('playing');
      audio.play().catch(fallbackSpeak);
    })
    .catch(() => {
      fallbackSpeak();
    });

  return { stop };
}
