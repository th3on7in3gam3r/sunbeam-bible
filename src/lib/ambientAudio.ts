export type AmbientSoundscape = 'off' | 'rain' | 'lullaby';

interface ActiveAmbientNodes {
  ctx: AudioContext;
  masterGain: GainNode;
  cleanup: () => void;
}

let activeAmbient: ActiveAmbientNodes | null = null;

function createCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  return new Ctx();
}

export function stopAmbientSound(): void {
  if (!activeAmbient) return;
  const nodes = activeAmbient;
  activeAmbient = null;
  try {
    const now = nodes.ctx.currentTime;
    nodes.masterGain.gain.cancelScheduledValues(now);
    nodes.masterGain.gain.setValueAtTime(nodes.masterGain.gain.value, now);
    nodes.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.6);
    window.setTimeout(() => {
      try {
        nodes.cleanup();
        void nodes.ctx.close();
      } catch {
        // Ignore teardown issues
      }
    }, 680);
  } catch {
    try {
      nodes.cleanup();
    } catch {
      // Ignore
    }
  }
}

/**
 * Plays a super gentle, looping synthesized rain or warm lullaby pad for bedtime listening.
 */
export function startAmbientSound(mode: AmbientSoundscape, volume = 0.25): void {
  stopAmbientSound();
  if (mode === 'off') return;

  try {
    const ctx = createCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(Math.min(0.45, Math.max(0.05, volume)), ctx.currentTime + 1.4);
    masterGain.connect(ctx.destination);

    if (mode === 'rain') {
      // Warm soft pink-ish rain loop (2 seconds buffer)
      const len = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 920;

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 180;

      noise.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(masterGain);
      noise.start();

      activeAmbient = {
        ctx,
        masterGain,
        cleanup: () => {
          noise.stop();
          noise.disconnect();
        },
      };
      return;
    }

    // Soft warm lullaby music-box/pad chord cycle (Fmaj7 -> Cmaj7 -> Dm7 -> Gsus4)
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
      [146.83, 220.0, 261.63, 329.63],
      [196.0, 261.63, 293.66, 392.0],
    ];
    let chordIdx = 0;
    let disposed = false;

    const triggerChord = () => {
      if (disposed) return;
      const now = ctx.currentTime;
      const notes = chords[chordIdx % chords.length];
      chordIdx += 1;
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.18);
        noteGain.gain.setValueAtTime(0.0001, now + i * 0.18);
        noteGain.gain.linearRampToValueAtTime(0.06, now + i * 0.18 + 0.9);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);
        osc.connect(noteGain);
        noteGain.connect(masterGain);
        osc.start(now + i * 0.18);
        osc.stop(now + 5.0);
      });
    };

    triggerChord();
    const interval = window.setInterval(triggerChord, 4400);

    activeAmbient = {
      ctx,
      masterGain,
      cleanup: () => {
        disposed = true;
        window.clearInterval(interval);
      },
    };
  } catch {
    // Gracefully skip if browser restricts audio context
  }
}

export function setAmbientVolume(volume: number): void {
  if (!activeAmbient) return;
  try {
    const now = activeAmbient.ctx.currentTime;
    activeAmbient.masterGain.gain.cancelScheduledValues(now);
    activeAmbient.masterGain.gain.setValueAtTime(activeAmbient.masterGain.gain.value, now);
    activeAmbient.masterGain.gain.linearRampToValueAtTime(
      Math.min(0.45, Math.max(0.03, volume)),
      now + 0.25
    );
  } catch {
    // Ignore
  }
}
