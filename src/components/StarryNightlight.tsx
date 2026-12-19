import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Moon, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { t } from '../i18n';

export type NightlightGlow = 'dim' | 'cozy' | 'bright';

interface AmbientStar {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  kind: 'dot' | 'spark';
}

interface BurstStar {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  driftX: number;
  rotate: number;
  duration: number;
  hasRipple: boolean;
}

const STAR_COLORS = ['#FDE68A', '#FEF3C7', '#FCD34D', '#FDBA74', '#FFFBEB'];

function playWhisperStarNote(pitchIndex: number): void {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    if (ctx.state === 'suspended') void ctx.resume();

    // Soft pentatonic music-box notes (C5, D5, E5, G5, A5, C6)
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = scale[pitchIndex % scale.length];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.032, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.35);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.45);
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1600);
  } catch {
    // Keep silent gracefully if browser blocks AudioContext
  }
}

function FourPointStar({
  color,
  size,
  className = '',
}: {
  color: string;
  size: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 1.5L14.2 9.4L22.5 12L14.2 14.6L12 22.5L9.8 14.6L1.5 12L9.8 9.4L12 1.5Z"
        fill={color}
      />
    </svg>
  );
}

interface StarryNightlightBackdropProps {
  glow: NightlightGlow;
  whisperChime: boolean;
  children?: React.ReactNode;
}

/**
 * Ambient interactive starry sky layer behind the Bedtime Story Mode reader.
 * Tapping anywhere on the open backdrop spawns gently twinkling amber stars that fade away.
 */
export function StarryNightlightBackdrop({
  glow,
  whisperChime,
  children,
}: StarryNightlightBackdropProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const idRef = useRef(0);
  const [burstStars, setBurstStars] = useState<BurstStar[]>([]);
  const timersRef = useRef<number[]>([]);

  const ambientStars = useMemo<AmbientStar[]>(
    () =>
      Array.from({ length: 28 }).map((_, i) => ({
        id: i,
        x: ((i * 37 + 11) % 92) + 4,
        y: ((i * 23 + 7) % 88) + 4,
        size: i % 5 === 0 ? 15 : i % 3 === 0 ? 10 : 4,
        delay: (i * 0.43) % 4.5,
        duration: 3.4 + (i % 4) * 0.9,
        kind: i % 4 === 0 ? 'spark' : 'dot',
      })),
    []
  );

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
  }, []);

  const opacityClass =
    glow === 'bright' ? 'opacity-100' : glow === 'cozy' ? 'opacity-75' : 'opacity-45';

  const spawnStarsAt = useCallback(
    (clientX: number, clientY: number) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const baseX = clientX - rect.left;
      const baseY = clientY - rect.top;

      const count = 4;
      const created: BurstStar[] = [];
      for (let i = 0; i < count; i++) {
        const spreadAngle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
        const spreadDist = i === 0 ? 0 : 18 + Math.random() * 26;
        const id = ++idRef.current;
        created.push({
          id,
          x: baseX + Math.cos(spreadAngle) * spreadDist,
          y: baseY + Math.sin(spreadAngle) * spreadDist,
          size: i === 0 ? 28 + Math.random() * 8 : 12 + Math.random() * 10,
          color: STAR_COLORS[(id + i) % STAR_COLORS.length],
          driftX: (Math.random() - 0.5) * 28,
          rotate: (Math.random() - 0.5) * 50,
          duration: 2100 + Math.random() * 900,
          hasRipple: i === 0,
        });
      }

      setBurstStars((prev) => [...prev.slice(-32), ...created]);
      if (whisperChime) {
        playWhisperStarNote(idRef.current);
      }

      const removeTimer = window.setTimeout(() => {
        const ids = new Set(created.map((s) => s.id));
        setBurstStars((prev) => prev.filter((s) => !ids.has(s.id)));
      }, 3200);
      timersRef.current.push(removeTimer);
    },
    [whisperChime]
  );

  const handleBackdropPointer = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        'button, a, input, select, textarea, [data-word-idx], [data-glossary-word], [role="group"], [role="dialog"]'
      )
    ) {
      return;
    }
    spawnStarsAt(e.clientX, e.clientY);
  };

  return (
    <div
      ref={containerRef}
      onClick={handleBackdropPointer}
      className="relative overflow-hidden"
    >
      {/* Ambient twinkling warm starry sky behind reader */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-500 ${opacityClass}`}
      >
        <div
          className="absolute -top-24 right-8 w-72 h-72 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.16) 0%, rgba(251,191,36,0) 72%)' }}
        />
        <div
          className="absolute bottom-8 left-4 w-80 h-80 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.12) 0%, rgba(245,158,11,0) 72%)' }}
        />
        {ambientStars.map((st) => (
          <span
            key={st.id}
            className="absolute animate-nightlight-ambient"
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              animationDelay: `${st.delay}s`,
              animationDuration: `${st.duration}s`,
            }}
          >
            {st.kind === 'spark' ? (
              <FourPointStar
                color="#FDE68A"
                size={st.size}
                className="drop-shadow-[0_0_8px_rgba(253,230,138,0.65)]"
              />
            ) : (
              <span
                className="block rounded-full bg-amber-200"
                style={{
                  width: `${st.size}px`,
                  height: `${st.size}px`,
                  boxShadow: '0 0 8px rgba(253,230,138,0.75)',
                }}
              />
            )}
          </span>
        ))}
      </div>

      {/* Foreground reader content */}
      <div className="relative z-10">{children}</div>

      {/* Interactive tap-spawned twinkling star bursts */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {burstStars.map((st) => (
          <div
            key={st.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${st.x}px`, top: `${st.y}px` }}
          >
            {st.hasRipple && (
              <span
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-300/60 animate-nightlight-ripple"
                style={{ width: '48px', height: '48px' }}
              />
            )}
            <div
              className="animate-nightlight-star-pop"
              style={
                {
                  '--drift-x': `${st.driftX}px`,
                  '--star-rot': `${st.rotate}deg`,
                  animationDuration: `${st.duration}ms`,
                } as React.CSSProperties
              }
            >
              <FourPointStar
                color={st.color}
                size={st.size}
                className="drop-shadow-[0_0_12px_rgba(253,230,138,0.85)]"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface StarryNightlightBarProps {
  enabled: boolean;
  glow: NightlightGlow;
  whisperChime: boolean;
  onToggleEnabled: () => void;
  onChangeGlow: (glow: NightlightGlow) => void;
  onToggleWhisperChime: () => void;
  onOpenProjector: () => void;
}

/**
 * Compact Bedtime Story Mode nightlight strip letting kids & parents adjust glow or open full-screen projector.
 */
export function StarryNightlightBar({
  enabled,
  glow,
  whisperChime,
  onToggleEnabled,
  onChangeGlow,
  onToggleWhisperChime,
  onOpenProjector,
}: StarryNightlightBarProps) {
  return (
    <div className="no-print rounded-2xl border border-[#59432B] bg-[#2F2419]/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3 backdrop-blur-xs">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/35 text-amber-300 flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="leading-tight">
          <p className="text-xs font-bold text-[#FAF0DA]">{t('Starry Sky Nightlight')}</p>
          <p className="text-[11px] text-[#D6BE99]">
            {enabled ? t('Tap anywhere on the amber sky to twinkle stars') : t('Turn on twinkling bedside stars')}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onToggleEnabled}
          aria-pressed={enabled}
          className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
            enabled
              ? 'bg-amber-500 border-amber-400 text-[#241B12]'
              : 'bg-[#3B2D1E] border-[#664C32] text-[#F3E2C1] hover:bg-[#4C3A27]'
          }`}
        >
          {enabled ? t('Stars On') : t('Stars Off')}
        </button>

        {enabled && (
          <>
            <div
              role="group"
              aria-label={t('Nightlight star glow brightness')}
              className="inline-flex items-center p-0.5 rounded-xl border border-[#59432B] bg-[#241B12]"
            >
              {(['dim', 'cozy', 'bright'] as NightlightGlow[]).map((level) => {
                const active = glow === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => onChangeGlow(level)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-700 text-[#FFF8EA]'
                        : 'text-[#C8B292] hover:text-[#FAF0DA]'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleWhisperChime}
              aria-pressed={whisperChime}
              aria-label={whisperChime ? t('Mute soft star chime') : t('Enable soft star chime')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition-colors cursor-pointer min-h-[34px] ${
                whisperChime
                  ? 'bg-amber-600/40 border-amber-400/60 text-amber-100'
                  : 'bg-[#3B2D1E] border-[#59432B] text-[#D6BE99] hover:text-[#FAF0DA]'
              }`}
            >
              {whisperChime ? (
                <Volume2 className="w-3.5 h-3.5 text-amber-300" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              {whisperChime ? t('Soft Chime') : t('Silent')}
            </button>

            <button
              type="button"
              onClick={onOpenProjector}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/20 border border-amber-300/45 text-amber-200 text-xs font-semibold hover:bg-amber-400/30 transition-colors cursor-pointer min-h-[34px]"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              {t('Full Nightlight')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

interface StarryProjectorModalProps {
  glow: NightlightGlow;
  whisperChime: boolean;
  storyTitle: string;
  onChangeGlow: (glow: NightlightGlow) => void;
  onToggleWhisperChime: () => void;
  onClose: () => void;
}

/**
 * Full-screen interactive bedtime starry sky projector.
 * Kids gently tap anywhere to create soft twinkling starlight bursts that slowly fade away.
 */
export function StarryProjectorModal({
  glow,
  whisperChime,
  storyTitle,
  onChangeGlow,
  onToggleWhisperChime,
  onClose,
}: StarryProjectorModalProps) {
  const skyRef = useRef<HTMLDivElement | null>(null);
  const idRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const [bursts, setBursts] = useState<BurstStar[]>([]);
  const [tapCount, setTapCount] = useState(0);

  const skyStars = useMemo<AmbientStar[]>(
    () =>
      Array.from({ length: 42 }).map((_, i) => ({
        id: i,
        x: ((i * 29 + 13) % 94) + 3,
        y: ((i * 41 + 9) % 88) + 4,
        size: i % 6 === 0 ? 18 : i % 3 === 0 ? 11 : 4,
        delay: (i * 0.37) % 4.8,
        duration: 3.1 + (i % 5) * 0.85,
        kind: i % 4 === 0 ? 'spark' : 'dot',
      })),
    []
  );

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
  }, []);

  const handleTapSky = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, [role="group"]')) return;

    const rect = skyRef.current?.getBoundingClientRect();
    if (!rect) return;
    const baseX = e.clientX - rect.left;
    const baseY = e.clientY - rect.top;

    const created: BurstStar[] = Array.from({ length: 6 }).map((_, i) => {
      const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.55;
      const dist = i === 0 ? 0 : 20 + Math.random() * 38;
      const id = ++idRef.current;
      return {
        id,
        x: baseX + Math.cos(angle) * dist,
        y: baseY + Math.sin(angle) * dist,
        size: i === 0 ? 34 + Math.random() * 8 : 13 + Math.random() * 14,
        color: STAR_COLORS[(id + i) % STAR_COLORS.length],
        driftX: (Math.random() - 0.5) * 34,
        rotate: (Math.random() - 0.5) * 60,
        duration: 2400 + Math.random() * 1100,
        hasRipple: i === 0,
      };
    });

    setTapCount((c) => c + 1);
    setBursts((prev) => [...prev.slice(-48), ...created]);
    if (whisperChime) {
      playWhisperStarNote(idRef.current);
    }

    const removeTimer = window.setTimeout(() => {
      const ids = new Set(created.map((s) => s.id));
      setBursts((prev) => prev.filter((s) => !ids.has(s.id)));
    }, 3600);
    timersRef.current.push(removeTimer);
  };

  const ambientOpacity =
    glow === 'bright' ? 'opacity-100' : glow === 'cozy' ? 'opacity-80' : 'opacity-50';

  return (
    <div
      ref={skyRef}
      role="dialog"
      aria-modal="true"
      aria-label={t('Interactive Starry Sky Nightlight')}
      onPointerDown={handleTapSky}
      className="no-print fixed inset-0 z-50 select-none touch-none overflow-hidden flex flex-col justify-between p-5 sm:p-8 cursor-pointer"
      style={{
        background:
          glow === 'dim'
            ? 'radial-gradient(circle at 50% 25%, #241910 0%, #120D08 65%, #090604 100%)'
            : glow === 'bright'
              ? 'radial-gradient(circle at 50% 22%, #3D2B19 0%, #1E160E 65%, #120D08 100%)'
              : 'radial-gradient(circle at 50% 24%, #2F2114 0%, #18110B 65%, #0D0906 100%)',
      }}
    >
      {/* Ambient twinkling nightlight constellation */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${ambientOpacity}`}
      >
        {skyStars.map((st) => (
          <span
            key={st.id}
            className="absolute animate-nightlight-ambient"
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              animationDelay: `${st.delay}s`,
              animationDuration: `${st.duration}s`,
            }}
          >
            {st.kind === 'spark' ? (
              <FourPointStar
                color="#FDE68A"
                size={st.size}
                className="drop-shadow-[0_0_10px_rgba(253,230,138,0.75)]"
              />
            ) : (
              <span
                className="block rounded-full bg-amber-100"
                style={{
                  width: `${st.size}px`,
                  height: `${st.size}px`,
                  boxShadow: '0 0 8px rgba(253,230,138,0.75)',
                }}
              />
            )}
          </span>
        ))}
      </div>

      {/* Tap-to-twinkle burst stars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {bursts.map((st) => (
          <div
            key={st.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${st.x}px`, top: `${st.y}px` }}
          >
            {st.hasRipple && (
              <span
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-300/65 animate-nightlight-ripple"
                style={{ width: '64px', height: '64px' }}
              />
            )}
            <div
              className="animate-nightlight-star-pop"
              style={
                {
                  '--drift-x': `${st.driftX}px`,
                  '--star-rot': `${st.rotate}deg`,
                  animationDuration: `${st.duration}ms`,
                } as React.CSSProperties
              }
            >
              <FourPointStar
                color={st.color}
                size={st.size}
                className="drop-shadow-[0_0_16px_rgba(253,230,138,0.9)]"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Top row */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-amber-200/90 text-xs font-semibold">
          <Moon className="w-4 h-4 fill-amber-200/80" />
          <span className="truncate max-w-[200px] sm:max-w-sm">{t('Nightlight')} · {storyTitle}</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-amber-200/30 bg-black/30 text-amber-100 text-xs sm:text-sm font-semibold hover:bg-white/10 transition-colors cursor-pointer min-h-[40px]"
        >
          <X className="w-4 h-4" />
          {t('Back to Story')}
        </button>
      </div>

      {/* Center glowing crescent moon & soft prompt */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center space-y-5 pointer-events-none">
        <div
          className="w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center border border-amber-300/30 animate-float-gentle"
          style={{
            background: 'radial-gradient(circle, rgba(253,224,71,0.22) 0%, rgba(251,191,36,0.06) 70%)',
            boxShadow: '0 0 70px rgba(251,191,36,0.25)',
          }}
        >
          <Moon className="w-14 h-14 text-amber-200 fill-amber-200/80" />
        </div>
        <div className="space-y-1.5 max-w-xs">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-amber-50/95">
            {t('Sweet Dreams')}
          </h2>
          <p className="text-sm text-amber-100/70">
            {tapCount === 0
              ? t('Gently tap anywhere in the sky to watch stars twinkle and fade.')
              : t(tapCount === 1 ? '{n} gentle wish sent into the night sky' : '{n} gentle wishes sent into the night sky', { n: tapCount })}
          </p>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
        <div
          role="group"
          aria-label={t('Nightlight brightness')}
          className="inline-flex items-center p-1 rounded-2xl border border-amber-200/20 bg-black/35 backdrop-blur-xs"
        >
          {(['dim', 'cozy', 'bright'] as NightlightGlow[]).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => onChangeGlow(level)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition-colors cursor-pointer min-h-[34px] ${
                glow === level
                  ? 'bg-amber-400 text-[#21170E]'
                  : 'text-amber-100/75 hover:text-amber-50'
              }`}
            >
              {level}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleWhisperChime}
          aria-pressed={whisperChime}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl border text-xs font-semibold transition-colors cursor-pointer min-h-[42px] backdrop-blur-xs ${
            whisperChime
              ? 'bg-amber-400/25 border-amber-300/55 text-amber-100'
              : 'bg-black/35 border-amber-200/20 text-amber-100/75 hover:text-amber-50'
          }`}
        >
          {whisperChime ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4" />}
          {whisperChime ? t('Whisper Chime: On') : t('Whisper Chime: Off')}
        </button>
      </div>
    </div>
  );
}
