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
import { StickerArt } from './StickerArt';
import garden from '../assets/album/garden.webp';
import ocean from '../assets/album/ocean.webp';
import starry from '../assets/album/starry.webp';
import { t, useLang } from '../i18n';

const landscapes = { garden, ocean, starry };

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
  useLang();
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
    <section className="craft-layout">
      <div className="craft-paper album-page">
        <div role="tablist" aria-label={t('Sticker album pages')} className="scene-tabs">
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
              >
                <img src={landscapes[sc.id]} alt="" />
                {t(sc.label)}
              </button>
            );
          })}
        </div>
        <div
          ref={canvasRef}
          onClick={() => setSelectedPlacementId(null)}
          className="relative w-full aspect-[16/9] sm:aspect-[18/9] min-h-[210px] rounded-xl isolate select-none overflow-hidden bg-sky-100"
        >
          <img src={landscapes[sceneId]} alt={t(currentSceneMeta.subtitle)}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none" />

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
                aria-label={meta ? t('Move {name} sticker', { name: t(meta.name) }) : t('Move sticker')}
                onPointerDown={(e) => handleStickerPointerDown(e, p)}
                onPointerMove={(e) => handleStickerPointerMove(e, p)}
                onPointerUp={(e) => handleStickerPointerUp(e, p)}
                onPointerCancel={() => setDragState(null)}
                onClick={(e) => { e.stopPropagation(); setSelectedPlacementId(p.id); }}
                className={`absolute touch-none transition-transform cursor-grab active:cursor-grabbing rounded-full focus-visible:outline-2 focus-visible:outline-sky-600 ${
                  SIZE_PX[p.size]
                } ${isSelected ? 'ring-3 ring-amber-400 ring-offset-2 ring-offset-transparent' : ''} ${
                  isDragging ? 'scale-110' : 'hover:scale-105'
                }`}
                style={{
                  left: `${posX}%`,
                  top: `${posY}%`,
                  zIndex: isDragging ? 999 : p.z,
                  translate: '-50% -50%',
                  transform: `rotate(${p.rotate}deg)`,
                }}
              >
                <StickerArt stickerId={p.stickerId} className="w-full h-full pointer-events-none" />
              </button>
            );
          })}
        </div>

        {/* Canvas Toolbar (selected sticker controls + scene clear) */}
        <div className="pt-3 min-h-12 flex flex-wrap items-center justify-between gap-3">
          {selectedPlacement ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-700 mr-1">
                {t(getStickerById(selectedPlacement.stickerId)?.name ?? 'Sticker')}:
              </span>
              <button
                type="button"
                onClick={() => adjustRotate(-15)}
                aria-label={t('Tilt left')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer min-h-[34px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t('Tilt')}
              </button>
              <button
                type="button"
                onClick={() => adjustRotate(15)}
                aria-label={t('Tilt right')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer min-h-[34px]"
              >
                <RotateCw className="w-3.5 h-3.5" />
                {t('Tilt')}
              </button>
              <button
                type="button"
                onClick={() => adjustSize(-1)}
                disabled={selectedPlacement.size === 'sm'}
                aria-label={t('Make smaller')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer min-h-[34px]"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                {t('Smaller')}
              </button>
              <button
                type="button"
                onClick={() => adjustSize(1)}
                disabled={selectedPlacement.size === 'lg'}
                aria-label={t('Make bigger')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer min-h-[34px]"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                {t('Bigger')}
              </button>
              <button
                type="button"
                onClick={bringToFront}
                aria-label={t('Bring sticker forward')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer min-h-[34px]"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                {t('Front')}
              </button>
              <button
                type="button"
                onClick={() => {
                  onRemovePlacement(selectedPlacement.id);
                  setSelectedPlacementId(null);
                }}
                aria-label={t('Remove sticker from page')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer min-h-[34px]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t('Remove')}
              </button>
            </div>
          ) : (
            <p className="text-xs font-medium text-slate-500">
              {!unlockedIds.size ? t('Read a story to earn your first sticker.') : scenePlacements.length ? t('Drag to move a sticker. Tap it to resize or turn it.') : t('Pick a sticker from the tray to add it here.')}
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
              {t('Clear page')}
            </button>
          )}
        </div>
      </div>

      {/* Collectible Sticker Tray */}
      <div className="craft-paper sticker-tray">
        <div>
          <h2>{t('Sticker tray')}</h2>
          <p>{t('Tap a sticker to add it or start its activity.')}</p>
          <div className="craft-filters">
            {(['All', 'Stories', 'Quizzes', 'Verses'] as ('All' | StickerCategory)[]).map((cat) => {
              const active = trayFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTrayFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                    active ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat === 'All' ? t('All') : t(cat)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="sticker-grid">
          {[...visibleCatalog].sort((a,b) => Number(unlockedIds.has(b.id)) - Number(unlockedIds.has(a.id))).map((sticker) => {
            const unlocked = unlockedIds.has(sticker.id);
            const usedCount = placedCountBySticker[sticker.id] ?? 0;

            return (
              <button
                key={sticker.id}
                type="button"
                onClick={() => handleAddStickerToScene(sticker)}
                className={`p-2 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-2 ${
                  unlocked
                    ? 'bg-amber-50/40 border-amber-200 hover:border-sky-400 hover:bg-sky-50/50 active:scale-95'
                    : 'bg-[#fffafa] border-stone-200 hover:border-amber-400'
                }`}
              >
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <div className={unlocked ? 'animate-pop-in' : 'opacity-80'}>
                    <StickerArt stickerId={sticker.id} className="w-16 h-16" />
                  </div>
                  {!unlocked && (
                    <div className="absolute bottom-0 right-0 flex items-center justify-center">
                      <div className="w-6 h-6 rounded-full bg-slate-800/80 text-white flex items-center justify-center">
                        <Lock className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <p className="font-display text-sm font-bold text-slate-900 leading-tight">
                    {t(sticker.name)}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 mt-0.5 leading-tight">
                    {unlocked
                      ? usedCount > 0
                        ? t('Placed {n}× · Add', { n: usedCount })
                        : t('Add sticker')
                      : sticker.relatedStoryId
                        ? t('Read {title}', { title: BIBLE_STORIES.find((s) => s.id === sticker.relatedStoryId)?.shortTitle ?? '' })
                        : t(sticker.unlockLabel)}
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
