import { useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Lock,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  Trash2,
} from 'lucide-react';
import {
  ALBUM_SCENES,
  CollectibleSticker,
  computeUnlockedStickerIds,
  getStickerById,
  STICKER_CATALOG,
  StickerCategory,
} from '../data/stickers';
import { BIBLE_STORIES } from '../data/stories';
import { playChimeSound } from '../lib/pageSound';
import {
  AlbumSceneId,
  BibleStory,
  FamilyState,
  StickerPlacement,
  StickerSize,
} from '../types/bible';
import { AlbumSceneBackdrop, StickerArt } from './StickerArt';

interface StickerAlbumProps {
  family: FamilyState;
  onPlaceSticker: (placement: StickerPlacement) => void;
  onUpdatePlacement: (placement: StickerPlacement) => void;
  onRemovePlacement: (placementId: string) => void;
  onClearScene: (sceneId: AlbumSceneId) => void;
  onOpenStory: (story: BibleStory) => void;
  onOpenQuizzes: () => void;
  onOpenVerses: () => void;
}

const SIZE_PX: Record<StickerSize, string> = {
  sm: 'w-14 h-14 sm:w-16 sm:h-16',
  md: 'w-20 h-20 sm:w-24 sm:h-24',
  lg: 'w-24 h-24 sm:w-28 sm:h-28',
};

const SIZE_ORDER: StickerSize[] = ['sm', 'md', 'lg'];

export function StickerAlbum({
  family,
  onPlaceSticker,
  onUpdatePlacement,
  onRemovePlacement,
  onClearScene,
  onOpenStory,
  onOpenQuizzes,
  onOpenVerses,
}: StickerAlbumProps) {
  const [sceneId, setSceneId] = useState<AlbumSceneId>('garden');
  const [trayFilter, setTrayFilter] = useState<'All' | StickerCategory>('All');
  const [selectedPlacementId, setSelectedPlacementId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    id: string;
    x: number;
    y: number;
  } | null>(null);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const soundEnabled = family.readerPrefs.soundEnabled;

  const unlockedIds = useMemo(
    () => computeUnlockedStickerIds(family.storyProgress, family.completedVerseIds),
    [family.storyProgress, family.completedVerseIds]
  );

  const scenePlacements = useMemo(
    () =>
      family.stickerPlacements
        .filter((p) => p.sceneId === sceneId)
        .sort((a, b) => a.z - b.z),
    [family.stickerPlacements, sceneId]
  );

  const selectedPlacement = scenePlacements.find((p) => p.id === selectedPlacementId) ?? null;

  const visibleCatalog =
    trayFilter === 'All'
      ? STICKER_CATALOG
      : STICKER_CATALOG.filter((s) => s.category === trayFilter);

  const placedCountBySticker = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of family.stickerPlacements) {
      map[p.stickerId] = (map[p.stickerId] ?? 0) + 1;
    }
    return map;
  }, [family.stickerPlacements]);

  const handleAddStickerToScene = (sticker: CollectibleSticker) => {
    if (!unlockedIds.has(sticker.id)) {
      if (sticker.relatedStoryId) {
        const story = BIBLE_STORIES.find((s) => s.id === sticker.relatedStoryId);
        if (story) {
          onOpenStory(story);
          return;
        }
      }
      if (sticker.category === 'Quizzes') onOpenQuizzes();
      if (sticker.category === 'Verses') onOpenVerses();
      return;
    }

    const maxZ = family.stickerPlacements.reduce((m, p) => Math.max(m, p.z), 0);
    // Gentle offset scatter so multiple tapped stickers never stack identically on top of each other
    const offsetIdx = scenePlacements.length;
    const x = 22 + ((offsetIdx * 17) % 56);
    const y = 24 + ((offsetIdx * 23) % 50);

    const next: StickerPlacement = {
      id: `stk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      stickerId: sticker.id,
      sceneId,
      x: Math.round(x),
      y: Math.round(y),
      size: 'md',
      rotate: ((offsetIdx % 5) - 2) * 5,
      z: Math.min(500, maxZ + 1),
    };
    onPlaceSticker(next);
    setSelectedPlacementId(next.id);
    if (soundEnabled) playChimeSound('sticker');
  };

  const getPointerPercent = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    const rawX = ((clientX - rect.left) / rect.width) * 100;
    const rawY = ((clientY - rect.top) / rect.height) * 100;
    return {
      x: Math.min(92, Math.max(8, Number(rawX.toFixed(1)))),
      y: Math.min(90, Math.max(10, Number(rawY.toFixed(1)))),
    };
  };

  const handleStickerPointerDown = (e: React.PointerEvent<HTMLButtonElement>, placement: StickerPlacement) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setSelectedPlacementId(placement.id);
    setDragState({ id: placement.id, x: placement.x, y: placement.y });
  };

  const handleStickerPointerMove = (e: React.PointerEvent<HTMLButtonElement>, placement: StickerPlacement) => {
    if (!dragState || dragState.id !== placement.id) return;
    const pos = getPointerPercent(e.clientX, e.clientY);
    if (!pos) return;
    setDragState({ id: placement.id, x: pos.x, y: pos.y });
  };

  const handleStickerPointerUp = (e: React.PointerEvent<HTMLButtonElement>, placement: StickerPlacement) => {
    if (!dragState || dragState.id !== placement.id) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const moved =
      Math.abs(dragState.x - placement.x) > 0.4 || Math.abs(dragState.y - placement.y) > 0.4;
    if (moved) {
      onUpdatePlacement({
        ...placement,
        x: dragState.x,
        y: dragState.y,
      });
      if (soundEnabled) playChimeSound('pop');
    }
    setDragState(null);
  };

  const adjustSize = (delta: 1 | -1) => {
    if (!selectedPlacement) return;
    const idx = SIZE_ORDER.indexOf(selectedPlacement.size);
    const nextIdx = Math.min(SIZE_ORDER.length - 1, Math.max(0, idx + delta));
    onUpdatePlacement({ ...selectedPlacement, size: SIZE_ORDER[nextIdx] });
    if (soundEnabled) playChimeSound(delta > 0 ? 'sparkle' : 'pop');
  };

  const adjustRotate = (delta: number) => {
    if (!selectedPlacement) return;
    const nextRot = Math.min(45, Math.max(-45, selectedPlacement.rotate + delta));
    onUpdatePlacement({ ...selectedPlacement, rotate: nextRot });
    if (soundEnabled) playChimeSound('chime');
  };

  const bringToFront = () => {
    if (!selectedPlacement) return;
    const maxZ = family.stickerPlacements.reduce((m, p) => Math.max(m, p.z), 0);
    onUpdatePlacement({ ...selectedPlacement, z: Math.min(500, maxZ + 1) });
    if (soundEnabled) playChimeSound('harp');
  };

  const currentSceneMeta = ALBUM_SCENES.find((s) => s.id === sceneId) ?? ALBUM_SCENES[0];

  return (
    <section className="space-y-6">
      {/* Header & Scene Page Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-amber-700 mb-1">
            {unlockedIds.size} of {STICKER_CATALOG.length} stickers unlocked
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Digital Sticker Album
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Tap any unlocked sticker to add it to the scene, then drag it anywhere you like!
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Sticker album pages"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl self-start md:self-auto"
        >
          {ALBUM_SCENES.map((sc) => {
            const active = sc.id === sceneId;
            return (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSceneId(sc.id);
                  setSelectedPlacementId(null);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                  active ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Album Canvas */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div
          ref={canvasRef}
          onClick={() => setSelectedPlacementId(null)}
          className="relative w-full aspect-[16/9] sm:aspect-[18/9] min-h-[260px] select-none touch-none overflow-hidden bg-sky-100"
        >
          <AlbumSceneBackdrop sceneId={sceneId} />

          {scenePlacements.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
              <div className="bg-white/85 backdrop-blur-xs border border-white rounded-2xl px-5 py-3 text-center shadow-sm">
                <p className="font-display font-bold text-slate-900 text-base sm:text-lg">
                  {currentSceneMeta.label} is ready!
                </p>
                <p className="text-xs sm:text-sm text-slate-600">
                  {unlockedIds.size > 0
                    ? 'Tap a sticker in the tray below to stick it right here.'
                    : 'Finish a story, quiz, or weekly verse to earn your first sticker!'}
                </p>
              </div>
            </div>
          )}

          {scenePlacements.map((p) => {
            const isDragging = dragState?.id === p.id;
            const posX = isDragging ? dragState.x : p.x;
            const posY = isDragging ? dragState.y : p.y;
            const isSelected = selectedPlacementId === p.id;
            const meta = getStickerById(p.stickerId);

            return (
              <button
                key={p.id}
                type="button"
                aria-label={meta ? `Move ${meta.name} sticker` : 'Move sticker'}
                onPointerDown={(e) => handleStickerPointerDown(e, p)}
                onPointerMove={(e) => handleStickerPointerMove(e, p)}
                onPointerUp={(e) => handleStickerPointerUp(e, p)}
                onClick={(e) => e.stopPropagation()}
                className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform cursor-grab active:cursor-grabbing rounded-full focus-visible:outline-2 focus-visible:outline-sky-600 ${
                  SIZE_PX[p.size]
                } ${isSelected ? 'ring-3 ring-amber-400 ring-offset-2 ring-offset-transparent' : ''} ${
                  isDragging ? 'scale-110' : 'hover:scale-105'
                }`}
                style={{
                  left: `${posX}%`,
                  top: `${posY}%`,
                  zIndex: isDragging ? 999 : p.z,
                  transform: `translate(-50%, -50%) rotate(${p.rotate}deg)`,
                }}
              >
                <StickerArt stickerId={p.stickerId} className="w-full h-full pointer-events-none" />
              </button>
            );
          })}
        </div>

        {/* Canvas Toolbar (selected sticker controls + scene clear) */}
        <div className="px-4 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          {selectedPlacement ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-700 mr-1">
                {getStickerById(selectedPlacement.stickerId)?.name ?? 'Sticker'}:
              </span>
              <button
                type="button"
                onClick={() => adjustRotate(-15)}
                aria-label="Tilt left"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer min-h-[34px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Tilt
              </button>
              <button
                type="button"
                onClick={() => adjustRotate(15)}
                aria-label="Tilt right"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer min-h-[34px]"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Tilt
              </button>
              <button
                type="button"
                onClick={() => adjustSize(-1)}
                disabled={selectedPlacement.size === 'sm'}
                aria-label="Make smaller"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer min-h-[34px]"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                Smaller
              </button>
              <button
                type="button"
                onClick={() => adjustSize(1)}
                disabled={selectedPlacement.size === 'lg'}
                aria-label="Make bigger"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer min-h-[34px]"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Bigger
              </button>
              <button
                type="button"
                onClick={bringToFront}
                aria-label="Bring sticker forward"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer min-h-[34px]"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                Front
              </button>
              <button
                type="button"
                onClick={() => {
                  onRemovePlacement(selectedPlacement.id);
                  setSelectedPlacementId(null);
                }}
                aria-label="Remove sticker from page"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer min-h-[34px]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          ) : (
            <p className="text-xs font-medium text-slate-500">
              {currentSceneMeta.subtitle} · Drag any sticker to rearrange it
            </p>
          )}

          {scenePlacements.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onClearScene(sceneId);
                setSelectedPlacementId(null);
                if (soundEnabled) playChimeSound('wind');
              }}
              className="text-xs font-semibold text-slate-500 hover:text-rose-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              Clear page
            </button>
          )}
        </div>
      </div>

      {/* Collectible Sticker Tray */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900">
              Sticker Tray
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Tap an unlocked sticker to stick it on the page. Tap a locked sticker to earn it!
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start sm:self-auto">
            {(['All', 'Stories', 'Quizzes', 'Verses'] as ('All' | StickerCategory)[]).map((cat) => {
              const active = trayFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTrayFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                    active ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {visibleCatalog.map((sticker) => {
            const unlocked = unlockedIds.has(sticker.id);
            const usedCount = placedCountBySticker[sticker.id] ?? 0;

            return (
              <button
                key={sticker.id}
                type="button"
                onClick={() => handleAddStickerToScene(sticker)}
                className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-2 ${
                  unlocked
                    ? 'bg-amber-50/40 border-amber-200 hover:border-sky-400 hover:bg-sky-50/50 active:scale-95'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <div className={unlocked ? 'animate-pop-in' : 'opacity-35 grayscale'}>
                    <StickerArt stickerId={sticker.id} className="w-16 h-16" />
                  </div>
                  {!unlocked && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-7 h-7 rounded-full bg-slate-800/80 text-white flex items-center justify-center">
                        <Lock className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <p className="font-display text-sm font-bold text-slate-900 leading-tight">
                    {sticker.name}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 mt-0.5 leading-tight">
                    {unlocked
                      ? usedCount > 0
                        ? `Placed ${usedCount}× · Add`
                        : 'Tap to stick!'
                      : sticker.unlockLabel}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
