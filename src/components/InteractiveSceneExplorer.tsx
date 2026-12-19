import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Droplets,
  Heart,
  Leaf,
  Loader2,
  Music,
  Shield,
  Sparkles,
  Star,
  Sun,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { getStoryHotspots, HotspotAnim, StoryHotspot } from '../data/storyHotspots';
import { playChimeSound } from '../lib/pageSound';
import { speakTextOnce, SpeechController } from '../lib/speak';
import { BibleStory, NarrationVoice } from '../types/bible';
import { StorySceneArt } from './StorySceneArt';

interface InteractiveSceneExplorerProps {
  story: BibleStory;
  pageIndex: number;
  voice: NarrationVoice;
  soundEnabled: boolean;
  calmMode: boolean;
  bedtimeMode?: boolean;
  onClose: () => void;
}

const ANIM_CLASS: Record<HotspotAnim, string> = {
  bounce: 'animate-bounce-celebrate',
  spin: 'animate-spin',
  pulse: 'scale-125',
  wiggle: 'animate-wiggle-soft',
  float: 'animate-float-gentle',
};

function HotspotGlyph({ icon }: { icon: StoryHotspot['icon'] }) {
  const cls = 'w-5 h-5';
  switch (icon) {
    case 'sun':
      return <Sun className={cls} />;
    case 'cloud':
      return <Cloud className={cls} />;
    case 'water':
      return <Droplets className={cls} />;
    case 'star':
      return <Star className={`${cls} fill-current`} />;
    case 'heart':
      return <Heart className={`${cls} fill-current`} />;
    case 'bird':
      return <Wind className={cls} />;
    case 'leaf':
      return <Leaf className={cls} />;
    case 'music':
      return <Music className={cls} />;
    case 'lion':
      return <Sun className={cls} />;
    case 'shield':
      return <Shield className={cls} />;
    case 'boat':
      return <Droplets className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

export function InteractiveSceneExplorer({
  story,
  pageIndex,
  voice,
  soundEnabled,
  calmMode,
  bedtimeMode = false,
  onClose,
}: InteractiveSceneExplorerProps) {
  const hotspots = useMemo(
    () => getStoryHotspots(story.id, pageIndex),
    [story.id, pageIndex]
  );
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [activeHotspot, setActiveHotspot] = useState<StoryHotspot | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [animatingId, setAnimatingId] = useState<string | null>(null);
  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const speechRef = useRef<SpeechController | null>(null);

  const stopSpeech = () => {
    speechRef.current?.stop();
    speechRef.current = null;
    setAudioState('idle');
  };

  useEffect(() => {
    stopSpeech();
    setFoundIds([]);
    setActiveHotspot(null);
    setAnimatingId(null);
    return () => stopSpeech();
  }, [story.id, pageIndex]);

  const handleTapHotspot = (spot: StoryHotspot) => {
    stopSpeech();
    setActiveHotspot(spot);
    setAnimatingId(spot.id);
    setBurstKey((prev) => prev + 1);
    setFoundIds((prev) => (prev.includes(spot.id) ? prev : [...prev, spot.id]));
    if (soundEnabled) {
      playChimeSound(spot.sound);
    }
    window.setTimeout(() => {
      setAnimatingId((current) => (current === spot.id ? null : current));
    }, 900);
  };

  const handleReadExplanation = () => {
    if (!activeHotspot) return;
    if (audioState !== 'idle') {
      stopSpeech();
      return;
    }
    speechRef.current = speakTextOnce(
      `${activeHotspot.label}. ${activeHotspot.explanation}`,
      voice,
      setAudioState
    );
  };

  const allFound = hotspots.length > 0 && foundIds.length === hotspots.length;

  return (
    <div
      className={`rounded-3xl border overflow-hidden shadow-sm transition-colors ${
        bedtimeMode
          ? 'bg-[#2F2419] border-[#59432B]'
          : calmMode
            ? 'bg-[#F6F3EB] border-[#D7CEB6]'
            : 'bg-white border-sky-200'
      }`}
    >
      {/* Top interactive strip */}
      <div
        className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-3 ${
          bedtimeMode ? 'border-[#4D3B28]' : 'border-slate-200/70'
        }`}
      >
        <div
          className={`flex items-center gap-2.5 text-sm font-semibold ${
            bedtimeMode ? 'text-[#F3E2C1]' : 'text-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Tap the Glowing Stars in the Picture!</span>
          <span className={bedtimeMode ? 'text-[#6B5339]' : 'text-slate-300'} aria-hidden="true">·</span>
          <span className={`${bedtimeMode ? 'text-amber-300' : 'text-sky-700'} tabular-nums`}>
            {foundIds.length}/{hotspots.length} found
          </span>
          {allFound && (
            <span className={`inline-flex items-center gap-1 ${bedtimeMode ? 'text-emerald-300' : 'text-emerald-700'}`}>
              <CheckCircle2 className="w-4 h-4" />
              All found!
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            stopSpeech();
            onClose();
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer min-h-[36px] ${
            bedtimeMode
              ? 'bg-[#423222] text-[#F3E2C1] hover:bg-[#523F2B]'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <X className="w-3.5 h-3.5" />
          Back to Book
        </button>
      </div>

      {/* Large Interactive Picture Canvas */}
      <div
        className={`relative mx-auto w-full max-w-[900px] overflow-hidden ${pageIndex === 0 ? 'aspect-[16/9]' : ''} ${
          bedtimeMode ? 'bg-[#241B12]' : 'bg-sky-50'
        }`}
      >
        <div className={`w-full h-full ${bedtimeMode ? 'bedtime-art-filter' : ''}`}>
          <StorySceneArt story={story} pageIndex={pageIndex} className={pageIndex === 0 ? "w-full h-full" : "w-full h-auto block"} />
        </div>

        {hotspots.map((spot) => {
          const isFound = foundIds.includes(spot.id);
          const isSelected = activeHotspot?.id === spot.id;
          const isAnimating = animatingId === spot.id;

          return (
            <button
              key={spot.id}
              type="button"
              aria-label={`Explore ${spot.label}`}
              onClick={() => handleTapHotspot(spot)}
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600 rounded-full transition-transform ${
                isSelected ? 'z-20 scale-110' : 'z-10 hover:scale-110'
              }`}
            >
              {/* Soft outer ring inviting a tap */}
              {!isFound && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-amber-300/60 scale-[1.4] animate-ping pointer-events-none"
                  style={{ animationDuration: '2.2s' }}
                />
              )}

              {/* Star sparkle burst on tap */}
              {isAnimating && (
                <span
                  key={burstKey}
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-4 flex items-center justify-center"
                >
                  <Sparkles className="w-8 h-8 text-amber-300 animate-pop-in" />
                </span>
              )}

              <span
                className={`relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full border-3 shadow-md transition-all ${
                  isAnimating ? ANIM_CLASS[spot.anim] : ''
                } ${
                  isSelected
                    ? 'bg-amber-400 border-white text-slate-950'
                    : isFound
                      ? 'bg-emerald-500 border-white text-white'
                      : 'bg-white/95 border-amber-400 text-amber-600'
                }`}
              >
                <HotspotGlyph icon={spot.icon} />
              </span>

              <span className="mt-1 block px-2.5 py-0.5 rounded-full bg-slate-900/75 text-white text-[11px] font-semibold whitespace-nowrap shadow-xs">
                {spot.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Kid-Friendly Explanation Card */}
      <div className="p-5 sm:p-6">
        {activeHotspot ? (
          <div
            className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop-in ${
              bedtimeMode
                ? 'bg-[#3B2D1E] border-[#664C32]'
                : 'bg-amber-50 border-amber-200'
            }`}
          >
            <div className="space-y-1">
              <p className={`text-xs font-semibold ${bedtimeMode ? 'text-amber-300' : 'text-amber-800'}`}>
                Surprise Discovered · {story.shortTitle}
              </p>
              <h3 className={`font-display text-xl font-bold ${bedtimeMode ? 'text-[#FAF0DA]' : 'text-slate-900'}`}>
                {activeHotspot.label}
              </h3>
              <p className={`text-sm sm:text-base leading-relaxed ${bedtimeMode ? 'text-[#E8D5B5]' : 'text-slate-700'}`}>
                {activeHotspot.explanation}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {soundEnabled && (
                <button
                  type="button"
                  onClick={() => handleTapHotspot(activeHotspot)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[42px] ${
                    bedtimeMode
                      ? 'bg-[#4C3A27] border-[#75583B] text-[#F5E6CC] hover:bg-[#5B452F]'
                      : 'bg-white border-amber-300 text-amber-900 hover:bg-amber-100'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Replay Sound
                </button>
              )}
              <button
                type="button"
                onClick={handleReadExplanation}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[42px] ${
                  bedtimeMode
                    ? 'bg-amber-700 text-[#FFF8EA] hover:bg-amber-600'
                    : 'bg-sky-600 text-white hover:bg-sky-700'
                }`}
              >
                {audioState === 'loading' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : audioState === 'playing' ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
                {audioState === 'playing' ? 'Stop' : 'Read to Me'}
              </button>
            </div>
          </div>
        ) : (
          <div
            className={`rounded-2xl border p-4 text-center ${
              bedtimeMode
                ? 'bg-[#3B2D1E] border-[#59432B]'
                : 'bg-sky-50/70 border-sky-200'
            }`}
          >
            <p className={`text-sm sm:text-base font-medium ${bedtimeMode ? 'text-[#EBD8B7]' : 'text-sky-900'}`}>
              {bedtimeMode
                ? 'Tap any glowing badge for a quiet bedtime Bible fact (sound effects are muted).'
                : 'Tap any glowing badge on the illustration to hear a fun sound and learn a simple Bible fact!'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
