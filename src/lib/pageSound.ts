let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  return audioCtx;
}

function withAudio(fn: (ctx: AudioContext, now: number) => void): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    fn(ctx, ctx.currentTime);
  } catch {
    // Gracefully skip sound when browser blocks autoplay audio
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  type: OscillatorType = 'triangle',
  peak = 0.14
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.linearRampToValueAtTime(peak, startTime + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.03);
}

/**
 * Plays a gentle, cozy paper page-turn sound cue using synthesized filtered noise.
 */
export function playPageTurnSound(): void {
  withAudio((ctx, now) => {
    const duration = 0.22;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const channel = buffer.getChannelData(0);

    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      const envelope = Math.sin(t * Math.PI) * Math.pow(1 - t, 0.7);
      channel[i] = (Math.random() * 2 - 1) * envelope * 0.28;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + duration * 0.55);
    filter.frequency.exponentialRampToValueAtTime(700, now + duration);
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  });
}

export type ChimeKind =
  | 'pop'
  | 'correct'
  | 'oops'
  | 'win'
  | 'sticker'
  | 'harp'
  | 'sparkle'
  | 'chime'
  | 'bird'
  | 'splash'
  | 'wind'
  | 'roar'
  | 'heart';

/**
 * Plays warm, kid-friendly synthesized Web Audio sound effects (gentle harp chords,
 * star sparkles, cheerful chimes, birds, splashes, soft lion rumble, and more).
 */
export function playChimeSound(kind: ChimeKind): void {
  withAudio((ctx, now) => {
    if (kind === 'pop') {
      playTone(ctx, 520, now, 0.08, 'sine', 0.11);
      playTone(ctx, 740, now + 0.02, 0.06, 'triangle', 0.05);
      return;
    }

    if (kind === 'oops') {
      playTone(ctx, 310, now, 0.14, 'sine', 0.09);
      playTone(ctx, 260, now + 0.09, 0.18, 'sine', 0.08);
      return;
    }

    if (kind === 'sticker') {
      // Tactile pop + shimmering two-note star sparkle
      playTone(ctx, 420, now, 0.07, 'sine', 0.12);
      playTone(ctx, 783.99, now + 0.04, 0.22, 'triangle', 0.12);
      playTone(ctx, 1046.5, now + 0.09, 0.28, 'sine', 0.1);
      playTone(ctx, 1567.98, now + 0.14, 0.34, 'sine', 0.07);
      return;
    }

    if (kind === 'correct') {
      // Cheerful chime + gentle sparkle tail
      playTone(ctx, 523.25, now, 0.22, 'triangle', 0.13);
      playTone(ctx, 659.25, now + 0.07, 0.26, 'triangle', 0.13);
      playTone(ctx, 783.99, now + 0.14, 0.34, 'sine', 0.11);
      playTone(ctx, 1318.51, now + 0.2, 0.36, 'sine', 0.06);
      return;
    }

    if (kind === 'chime') {
      // Bright music-box bell chord
      [587.33, 880, 1174.66].forEach((freq, i) => {
        playTone(ctx, freq, now + i * 0.06, 0.42, 'sine', 0.1);
      });
      return;
    }

    if (kind === 'harp') {
      // Gentle ascending Cmaj9 harp chord arpeggio
      const notes = [261.63, 329.63, 392.0, 493.88, 587.33, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const t = now + i * 0.055;
        playTone(ctx, freq, t, 0.72, 'triangle', 0.095);
        playTone(ctx, freq * 2, t, 0.38, 'sine', 0.032);
      });
      return;
    }

    if (kind === 'sparkle') {
      // Twinkling high pentatonic star sparkles
      const notes = [1046.5, 1318.51, 1567.98, 1760.0, 2093.0, 1567.98];
      notes.forEach((freq, i) => {
        playTone(ctx, freq, now + i * 0.048, 0.26, 'sine', 0.065);
      });
      return;
    }

    if (kind === 'heart') {
      // Warm cozy harmonic swell
      [392.0, 493.88, 587.33, 783.99].forEach((freq, i) => {
        const t = now + i * 0.04;
        playTone(ctx, freq, t, 0.6, 'sine', 0.075);
      });
      return;
    }

    if (kind === 'bird') {
      // Friendly twin songbird chirp
      [0, 0.16].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1180, now + offset);
        osc.frequency.exponentialRampToValueAtTime(1920, now + offset + 0.055);
        osc.frequency.exponentialRampToValueAtTime(1420, now + offset + 0.11);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.085, now + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.14);
      });
      return;
    }

    if (kind === 'splash') {
      // Playful bubbly water droplet splash
      const duration = 0.28;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const channel = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const env = Math.pow(1 - i / sampleCount, 1.4);
        channel[i] = (Math.random() * 2 - 1) * env * 0.24;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.exponentialRampToValueAtTime(1750, now + duration);
      filter.Q.value = 1.6;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);

      // Cute bubble plop
      const drop = ctx.createOscillator();
      const dGain = ctx.createGain();
      drop.type = 'sine';
      drop.frequency.setValueAtTime(340, now + 0.05);
      drop.frequency.exponentialRampToValueAtTime(760, now + 0.16);
      dGain.gain.setValueAtTime(0.001, now + 0.05);
      dGain.gain.linearRampToValueAtTime(0.09, now + 0.07);
      dGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      drop.connect(dGain);
      dGain.connect(ctx.destination);
      drop.start(now + 0.05);
      drop.stop(now + 0.22);
      return;
    }

    if (kind === 'wind') {
      // Soft breeze whoosh
      const duration = 0.45;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const channel = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const t = i / sampleCount;
        channel[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.2;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.exponentialRampToValueAtTime(920, now + duration * 0.5);
      filter.frequency.exponentialRampToValueAtTime(280, now + duration);
      filter.Q.value = 0.9;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      return;
    }

    if (kind === 'roar') {
      // Gentle, silly sleepy-lion purr/hum (cozy, never scary!)
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.42);
      lfo.type = 'sine';
      lfo.frequency.value = 18;
      lfoGain.gain.value = 12;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 340;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.48);
      lfo.stop(now + 0.48);
      return;
    }

    if (kind === 'win') {
      // Grand joyful harp chord cascade + star sparkles
      const harp = [392.0, 493.88, 587.33, 659.25, 783.99, 1046.5];
      harp.forEach((freq, i) => {
        const t = now + i * 0.07;
        playTone(ctx, freq, t, 0.72, 'triangle', 0.11);
        playTone(ctx, freq * 2, t + 0.02, 0.4, 'sine', 0.04);
      });
      const sparkles = [1318.51, 1567.98, 2093.0];
      sparkles.forEach((freq, i) => {
        playTone(ctx, freq, now + 0.42 + i * 0.06, 0.34, 'sine', 0.07);
      });
    }
  });
}

/**
 * Bright woody tap + cheerful bell pluck when picking a crayon color or tool.
 */
export function playCrayonPickSound(pitchOffset = 0): void {
  withAudio((ctx, now) => {
    const base = 523.25 * Math.pow(1.06, pitchOffset % 12);
    // Soft wooden crayon-box tap
    playTone(ctx, 210 + (pitchOffset % 5) * 18, now, 0.055, 'triangle', 0.09);
    // Bright joyful chime pluck
    playTone(ctx, base, now + 0.015, 0.22, 'sine', 0.11);
    playTone(ctx, base * 1.5, now + 0.045, 0.24, 'triangle', 0.055);
  });
}

/**
 * Happy bubbly chime flourish when filling a section with the Paint Bucket.
 */
export function playFillChimeSound(): void {
  withAudio((ctx, now) => {
    // Gentle bubbly pop
    const drop = ctx.createOscillator();
    const dGain = ctx.createGain();
    drop.type = 'sine';
    drop.frequency.setValueAtTime(360, now);
    drop.frequency.exponentialRampToValueAtTime(780, now + 0.085);
    dGain.gain.setValueAtTime(0.001, now);
    dGain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    dGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    drop.connect(dGain);
    dGain.connect(ctx.destination);
    drop.start(now);
    drop.stop(now + 0.13);

    // Ascending pentatonic sparkle flourish
    const flourish = [587.33, 739.99, 880.0, 1174.66];
    flourish.forEach((freq, i) => {
      playTone(ctx, freq, now + 0.03 + i * 0.042, 0.34, 'triangle', 0.085);
    });
  });
}

/**
 * Cheerful rubber-stamp thump + celebratory double sparkle chime.
 */
export function playStampSound(): void {
  withAudio((ctx, now) => {
    // Cozy stamp pop
    const thump = ctx.createOscillator();
    const tGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(190, now);
    thump.frequency.exponentialRampToValueAtTime(78, now + 0.09);
    tGain.gain.setValueAtTime(0.001, now);
    tGain.gain.linearRampToValueAtTime(0.16, now + 0.012);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    thump.connect(tGain);
    tGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.13);

    // Celebratory sticker sparkle chord
    [659.25, 783.99, 1046.5, 1318.51].forEach((freq, i) => {
      playTone(ctx, freq, now + 0.04 + i * 0.048, 0.38, 'sine', 0.095);
    });
  });
}

/**
 * Soft, realistic wax-crayon scratching burst played softly as kids draw.
 */
export function playCrayonScratchTick(intensity = 0.65): void {
  withAudio((ctx, now) => {
    const duration = 0.068;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const channel = buffer.getChannelData(0);

    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      // Subtle paper grain modulation
      const grain = 0.55 + 0.45 * Math.sin(t * Math.PI * 10);
      const env = Math.sin(t * Math.PI) * grain;
      channel[i] = (Math.random() * 2 - 1) * env * 0.32;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const center = 1750 + Math.random() * 1400;
    filter.frequency.setValueAtTime(center, now);
    filter.frequency.exponentialRampToValueAtTime(center * (0.88 + Math.random() * 0.25), now + duration);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    const vol = Math.min(0.085, Math.max(0.025, 0.065 * intensity));
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  });
}

