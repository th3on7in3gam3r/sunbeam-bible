/**
 * Phones (iPhones especially) only allow sound that starts from a tap. Read-aloud first downloads
 * the voice (a few seconds) and plays it afterwards, which the phone treats as "not from a tap" and
 * silently blocks — the same happens to the phone's own speech voice used as a backup.
 *
 * Fix: call unlockAudio() at the very start of the tap handler (before any await). It starts the
 * shared player with a silent clip and wakes speech, so the real audio may play when it arrives.
 * Always play through getAudioPlayer() so the woken-up player is the one that's used.
 */

// 0.05 s of silence.
const SILENT_WAV =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

let player: HTMLAudioElement | null = null;

function makePlayer(): HTMLAudioElement {
  const a = new Audio();
  a.preload = 'auto';
  a.setAttribute('playsinline', '');
  return a;
}

/** Call synchronously inside a tap/click handler, before anything async. */
export function unlockAudio(): void {
  if (typeof window === 'undefined') return;
  try {
    // iPhone: play read-aloud even when the ring/silent switch is on (Safari 16.4+).
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = 'playback';
  } catch {
    /* ignore */
  }
  if (!player) player = makePlayer();
  const a = player;
  if (a.paused) {
    try {
      a.muted = false;
      a.src = SILENT_WAV;
      const p = a.play();
      if (p) p.catch(() => undefined);
    } catch {
      /* ignore */
    }
  }
  try {
    if ('speechSynthesis' in window && !window.speechSynthesis.speaking) {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      window.speechSynthesis.speak(u);
    }
  } catch {
    /* ignore */
  }
}

/** The shared player, with the previous user's event handlers cleared. */
export function getAudioPlayer(src: string): HTMLAudioElement {
  if (!player) player = makePlayer();
  const a = player;
  a.pause();
  a.onended = null;
  a.onerror = null;
  a.ontimeupdate = null;
  a.onloadedmetadata = null;
  a.onplay = null;
  a.onpause = null;
  a.playbackRate = 1;
  a.src = src;
  return a;
}

/** Pause the shared player only if it is still playing this caller's clip. */
export function stopIfMine(a: HTMLAudioElement | null, src: string | null): void {
  if (!a || !src) return;
  if (a.src === src || a.currentSrc === src) {
    a.pause();
  }
}
