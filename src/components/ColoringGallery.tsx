import { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Download,
  Eraser,
  FileImage,
  Lock,
  PaintBucket,
  Palette,
  Pencil,
  Printer,
  Sparkles,
  Stamp,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { computeUnlockedStickerIds, STICKER_CATALOG } from '../data/stickers';
import { BIBLE_STORIES } from '../data/stories';
import {
  playChimeSound,
  playCrayonPickSound,
  playCrayonScratchTick,
  playFillChimeSound,
  playStampSound,
} from '../lib/pageSound';
import { BibleStory, FamilyState, Testament } from '../types/bible';
import { ColoringLineArt } from './ColoringLineArt';
import {
  COLORING_STAMP_BADGES,
  computeUnlockedColoringStamps,
  StampBadgeArt,
} from './StampBadgeArt';
import { StickerArt } from './StickerArt';

interface ColoringGalleryProps {
  family: FamilyState;
  initialStoryId?: string | null;
  onBackHome: () => void;
  onOpenStory: (story: BibleStory) => void;
}

type FilterOption = 'All' | Testament;
type ColoringTool = 'fill' | 'crayon' | 'eraser' | 'stamp';
type BrushSize = 'sm' | 'md' | 'lg';
type StampKind = 'badge' | 'sticker';

interface StrokePoint {
  x: number;
  y: number;
}

interface CrayonStroke {
  id: string;
  color: string;
  size: number;
  isEraser: boolean;
  points: StrokePoint[];
}

interface PlacedStamp {
  id: string;
  stampId: string;
  kind: StampKind;
  xPct: number; // 0..100
  yPct: number; // 0..100
  rotate: number; // degrees
  sizePx: number; // visual width in base 800px coordinate space
}

interface SavedArtwork {
  fills: Record<string, string>;
  strokes: CrayonStroke[];
  stamps: PlacedStamp[];
}

type HistoryEntry =
  | { kind: 'fill'; prevFills: Record<string, string> }
  | { kind: 'stroke' }
  | { kind: 'stamp'; prevStamps: PlacedStamp[] };

const CRAYON_PALETTE: { label: string; hex: string }[] = [
  { label: 'Sun Yellow', hex: '#FACC15' },
  { label: 'Tangerine', hex: '#FB923C' },
  { label: 'Cherry Red', hex: '#F87171' },
  { label: 'Berry Pink', hex: '#F472B6' },
  { label: 'Grape Purple', hex: '#A78BFA' },
  { label: 'Sky Blue', hex: '#38BDF8' },
  { label: 'Ocean Blue', hex: '#3B82F6' },
  { label: 'Meadow Green', hex: '#4ADE80' },
  { label: 'Forest Green', hex: '#16A34A' },
  { label: 'Warm Brown', hex: '#A16207' },
  { label: 'Sand Beige', hex: '#FDE68A' },
  { label: 'Clean White', hex: '#FFFFFF' },
];

const BRUSH_SIZES: { id: BrushSize; label: string; px: number }[] = [
  { id: 'sm', label: 'Fine', px: 8 },
  { id: 'md', label: 'Crayon', px: 16 },
  { id: 'lg', label: 'Chunky', px: 28 },
];

function getStorageKey(childId: string, storyId: string): string {
  return `sunbeam_coloring_art_${childId}_${storyId}`;
}

function loadSavedArtwork(childId: string, storyId: string): SavedArtwork {
  try {
    const raw = localStorage.getItem(getStorageKey(childId, storyId));
    if (!raw) return { fills: {}, strokes: [], stamps: [] };
    const parsed = JSON.parse(raw) as Partial<SavedArtwork>;
    return {
      fills: parsed.fills && typeof parsed.fills === 'object' ? parsed.fills : {},
      strokes: Array.isArray(parsed.strokes) ? parsed.strokes.slice(-250) : [],
      stamps: Array.isArray(parsed.stamps) ? parsed.stamps.slice(-40) : [],
    };
  } catch {
    return { fills: {}, strokes: [], stamps: [] };
  }
}

function saveArtwork(childId: string, storyId: string, art: SavedArtwork) {
  try {
    if (
      Object.keys(art.fills).length === 0 &&
      art.strokes.length === 0 &&
      art.stamps.length === 0
    ) {
      localStorage.removeItem(getStorageKey(childId, storyId));
    } else {
      localStorage.setItem(getStorageKey(childId, storyId), JSON.stringify(art));
    }
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function renderStrokesToCanvas(
  ctx: CanvasRenderingContext2D,
  strokes: CrayonStroke[],
  scaleX = 1,
  scaleY = 1
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue;
    ctx.beginPath();
    if (stroke.isEraser) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.84;
      ctx.strokeStyle = stroke.color;
    }
    ctx.lineWidth = stroke.size * Math.min(scaleX, scaleY);

    if (stroke.points.length === 1) {
      const p = stroke.points[0];
      ctx.moveTo(p.x * scaleX, p.y * scaleY);
      ctx.lineTo(p.x * scaleX + 0.1, p.y * scaleY + 0.1);
    } else {
      ctx.moveTo(stroke.points[0].x * scaleX, stroke.points[0].y * scaleY);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x * scaleX, stroke.points[i].y * scaleY);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
  }
}

function loadSvgElementToImage(svgEl: SVGSVGElement): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    try {
      const serializer = new XMLSerializer();
      let source = serializer.serializeToString(svgEl);
      if (!source.includes('xmlns="http://www.w3.org/2000/svg"')) {
        source = source.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    } catch {
      resolve(null);
    }
  });
}

export function ColoringGallery({
  family,
  initialStoryId,
  onBackHome,
  onOpenStory,
}: ColoringGalleryProps) {
  const [filter, setFilter] = useState<FilterOption>('All');
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialStoryId && BIBLE_STORIES.some((s) => s.id === initialStoryId)) {
      return initialStoryId;
    }
    return BIBLE_STORIES[0].id;
  });

  const [tool, setTool] = useState<ColoringTool>('fill');
  const [activeColor, setActiveColor] = useState<string>('#FACC15');
  const [brushSize, setBrushSize] = useState<BrushSize>('md');
  const [activeStamp, setActiveStamp] = useState<{ id: string; kind: StampKind }>({
    id: 'stamp-sunbeam-star',
    kind: 'badge',
  });
  const [selectedStampId, setSelectedStampId] = useState<string | null>(null);
  const [softHint, setSoftHint] = useState(false);
  const [showChildName, setShowChildName] = useState(true);
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const [celebrationBanner, setCelebrationBanner] = useState<string | null>(null);

  const [fills, setFills] = useState<Record<string, string>>({});
  const [strokes, setStrokes] = useState<CrayonStroke[]>([]);
  const [stamps, setStamps] = useState<PlacedStamp[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [thumbVersion, setThumbVersion] = useState(0);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const stampBankRef = useRef<HTMLDivElement | null>(null);
  const activeStrokeRef = useRef<CrayonStroke | null>(null);
  const isDrawingRef = useRef(false);
  const lastScratchAtRef = useRef(0);
  const lastScratchPtRef = useRef<StrokePoint | null>(null);
  const draggingStampIdRef = useRef<string | null>(null);
  const prevUnlockedCountRef = useRef<number | null>(null);

  const effectiveSound = family.readerPrefs.soundEnabled && !family.readerPrefs.bedtimeMode;

  useEffect(() => {
    if (initialStoryId && BIBLE_STORIES.some((s) => s.id === initialStoryId)) {
      setSelectedId(initialStoryId);
    }
  }, [initialStoryId]);

  // Load saved artwork whenever child profile or selected story changes
  useEffect(() => {
    const saved = loadSavedArtwork(family.activeChildId, selectedId);
    setFills(saved.fills);
    setStrokes(saved.strokes);
    setStamps(saved.stamps);
    setSelectedStampId(null);
    setHistory([]);
    prevUnlockedCountRef.current = null;
  }, [family.activeChildId, selectedId]);

  // Persist artwork automatically
  useEffect(() => {
    saveArtwork(family.activeChildId, selectedId, { fills, strokes, stamps });
    setThumbVersion((v) => v + 1);
  }, [family.activeChildId, selectedId, fills, strokes, stamps]);

  // Redraw freehand crayon canvas whenever strokes update
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    renderStrokesToCanvas(ctx, strokes, 1, 1);
  }, [strokes]);

  const selectedStory = useMemo(
    () => BIBLE_STORIES.find((s) => s.id === selectedId) ?? BIBLE_STORIES[0],
    [selectedId]
  );

  const visibleStories = useMemo(
    () =>
      filter === 'All'
        ? BIBLE_STORIES
        : BIBLE_STORIES.filter((s) => s.testament === filter),
    [filter]
  );

  // Thumbnail fill previews & achievement stats across all 8 stories
  const gallerySummary = useMemo(() => {
    const map: Record<string, { fills: Record<string, string>; stampCount: number }> = {};
    let coloredStoriesCount = 0;
    let totalFills = Object.keys(fills).length;
    let totalStrokes = strokes.length;

    for (const st of BIBLE_STORIES) {
      const saved = st.id === selectedId ? { fills, strokes, stamps } : loadSavedArtwork(family.activeChildId, st.id);
      map[st.id] = { fills: saved.fills, stampCount: saved.stamps.length };
      const hasWork =
        Object.keys(saved.fills).length > 0 || saved.strokes.length > 0;
      if (hasWork) coloredStoriesCount += 1;
      if (st.id !== selectedId) {
        totalFills += Object.keys(saved.fills).length;
        totalStrokes += saved.strokes.length;
      }
    }

    const uniqueColors = new Set<string>([
      ...Object.values(fills),
      ...strokes.filter((s) => !s.isEraser).map((s) => s.color),
    ]);

    return {
      map,
      stats: {
        totalFills,
        totalStrokes,
        uniqueColorsOnPage: uniqueColors.size,
        coloredStoriesCount,
      },
    };
  }, [family.activeChildId, selectedId, fills, strokes, stamps, thumbVersion]);

  const unlockedColoringStamps = useMemo(
    () => computeUnlockedColoringStamps(gallerySummary.stats),
    [gallerySummary.stats]
  );

  const unlockedStoryStickers = useMemo(() => {
    const unlockedSet = computeUnlockedStickerIds(
      family.storyProgress,
      family.completedVerseIds
    );
    return STICKER_CATALOG.filter((s) => unlockedSet.has(s.id));
  }, [family.storyProgress, family.completedVerseIds]);

  // Celebrate newly earned coloring stamp badges!
  useEffect(() => {
    const count = unlockedColoringStamps.size;
    if (prevUnlockedCountRef.current === null) {
      prevUnlockedCountRef.current = count;
      return;
    }
    if (count > prevUnlockedCountRef.current) {
      prevUnlockedCountRef.current = count;
      const latest = [...COLORING_STAMP_BADGES]
        .reverse()
        .find((b) => unlockedColoringStamps.has(b.id));
      const msg = latest
        ? `New Stamp Unlocked: ${latest.name}! Tap Stamp Badge to place it!`
        : 'You unlocked a new celebratory stamp badge!';
      setCelebrationBanner(msg);
      if (effectiveSound) playChimeSound('win');
      if (!family.readerPrefs.bedtimeMode) {
        confetti({
          particleCount: 55,
          spread: 65,
          origin: { y: 0.55 },
          colors: ['#FACC15', '#38BDF8', '#4ADE80', '#F472B6'],
        });
      }
      window.setTimeout(() => {
        setCelebrationBanner((curr) => (curr === msg ? null : curr));
      }, 4500);
    } else {
      prevUnlockedCountRef.current = count;
    }
  }, [unlockedColoringStamps, effectiveSound, family.readerPrefs.bedtimeMode]);

  const brushPx = BRUSH_SIZES.find((b) => b.id === brushSize)?.px ?? 16;

  const showTempNotice = (msg: string) => {
    setDownloadStatus(msg);
    window.setTimeout(() => {
      setDownloadStatus((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleSelectStory = (storyId: string) => {
    setSelectedId(storyId);
    setDownloadStatus(null);
    if (effectiveSound) playCrayonPickSound(2);
    previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleSwitchTool = (nextTool: ColoringTool) => {
    setTool(nextTool);
    setSelectedStampId(null);
    if (effectiveSound) {
      playCrayonPickSound(
        nextTool === 'fill' ? 0 : nextTool === 'crayon' ? 4 : nextTool === 'stamp' ? 7 : 2
      );
    }
  };

  const handlePickColor = (hex: string, idx: number) => {
    setActiveColor(hex);
    if (tool === 'eraser' || tool === 'stamp') setTool('crayon');
    if (effectiveSound) playCrayonPickSound(idx);
  };

  const handleFillRegion = (regionId: string) => {
    setHistory((prev) => [...prev.slice(-49), { kind: 'fill', prevFills: { ...fills } }]);
    setFills((prev) => ({ ...prev, [regionId]: activeColor }));
    if (effectiveSound) playFillChimeSound();
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool !== 'crayon' && tool !== 'eraser') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    if (!pt) return;
    isDrawingRef.current = true;
    lastScratchPtRef.current = pt;
    lastScratchAtRef.current = 0;

    const newStroke: CrayonStroke = {
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      color: activeColor,
      size: brushPx,
      isEraser: tool === 'eraser',
      points: [pt],
    };
    activeStrokeRef.current = newStroke;

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      renderStrokesToCanvas(ctx, [newStroke], 1, 1);
    }
    if (effectiveSound && tool === 'crayon') {
      playCrayonScratchTick(0.75);
      lastScratchAtRef.current = Date.now();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    const pt = getCanvasPoint(e);
    if (!pt) return;
    const stroke = activeStrokeRef.current;
    const prevPt = stroke.points[stroke.points.length - 1];
    stroke.points.push(pt);

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && prevPt) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = stroke.size;
      if (stroke.isEraser) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(0,0,0,1)';
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.84;
        ctx.strokeStyle = stroke.color;
      }
      ctx.beginPath();
      ctx.moveTo(prevPt.x, prevPt.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      ctx.restore();
    }

    // Play soft, throttled scratching wax crayon sound while actively moving
    if (effectiveSound && !stroke.isEraser && lastScratchPtRef.current) {
      const dist = Math.hypot(pt.x - lastScratchPtRef.current.x, pt.y - lastScratchPtRef.current.y);
      const now = Date.now();
      if (dist > 5 && now - lastScratchAtRef.current > 68) {
        const speedIntensity = Math.min(1, 0.45 + dist / 45);
        playCrayonScratchTick(speedIntensity);
        lastScratchAtRef.current = now;
        lastScratchPtRef.current = pt;
      }
    }
  };

  const finishStroke = () => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    isDrawingRef.current = false;
    lastScratchPtRef.current = null;
    setHistory((prev) => [...prev.slice(-49), { kind: 'stroke' }]);
    setStrokes((prev) => [...prev.slice(-249), finished]);
  };

  const handleStageStampClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (tool !== 'stamp') return;
    // Ignore clicks originating on an already-placed stamp button
    if ((e.target as HTMLElement).closest('[data-placed-stamp]')) return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const xPct = Math.min(93, Math.max(7, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(90, Math.max(10, ((e.clientY - rect.top) / rect.height) * 100));
    const rotate = Math.round((Math.random() - 0.5) * 16);

    const newStamp: PlacedStamp = {
      id: `sp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      stampId: activeStamp.id,
      kind: activeStamp.kind,
      xPct,
      yPct,
      rotate,
      sizePx: 92,
    };
    setHistory((prev) => [...prev.slice(-49), { kind: 'stamp', prevStamps: [...stamps] }]);
    setStamps((prev) => [...prev.slice(-39), newStamp]);
    setSelectedStampId(newStamp.id);
    if (effectiveSound) playStampSound();
  };

  const handleStampPointerDown = (e: React.PointerEvent<HTMLDivElement>, stampId: string) => {
    e.stopPropagation();
    draggingStampIdRef.current = stampId;
    setSelectedStampId(stampId);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleStampPointerMove = (e: React.PointerEvent<HTMLDivElement>, stampId: string) => {
    if (draggingStampIdRef.current !== stampId) return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const xPct = Math.min(94, Math.max(6, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(92, Math.max(8, ((e.clientY - rect.top) / rect.height) * 100));
    setStamps((prev) =>
      prev.map((s) => (s.id === stampId ? { ...s, xPct, yPct } : s))
    );
  };

  const handleStampPointerUp = () => {
    draggingStampIdRef.current = null;
  };

  const handleRemoveStamp = (stampId: string) => {
    setHistory((prev) => [...prev.slice(-49), { kind: 'stamp', prevStamps: [...stamps] }]);
    setStamps((prev) => prev.filter((s) => s.id !== stampId));
    if (selectedStampId === stampId) setSelectedStampId(null);
    if (effectiveSound) playChimeSound('pop');
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    if (last.kind === 'fill') {
      setFills(last.prevFills);
    } else if (last.kind === 'stamp') {
      setStamps(last.prevStamps);
      setSelectedStampId(null);
    } else {
      setStrokes((prev) => prev.slice(0, -1));
    }
    if (effectiveSound) playChimeSound('pop');
  };

  const handleClearArtwork = () => {
    setFills({});
    setStrokes([]);
    setStamps([]);
    setSelectedStampId(null);
    setHistory([]);
    showTempNotice('Cleared the page — ready for a fresh masterpiece!');
  };

  const handlePrint = () => {
    setSelectedStampId(null);
    window.setTimeout(() => window.print(), 40);
  };

  const handleDownloadSvg = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(svgEl);
    if (!source.includes('xmlns="http://www.w3.org/2000/svg"')) {
      source = source.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${source}`], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sunbeam-coloring-${selectedStory.id}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showTempNotice(`Saved ${selectedStory.shortTitle} as a crisp SVG file!`);
  };

  const handleDownloadPng = async () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const lineArtImg = await loadSvgElementToImage(svgEl);
    if (!lineArtImg) {
      showTempNotice('Could not create PNG right now. Try Print Page or SVG.');
      return;
    }

    const width = 1600;
    const height = 1150;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 36, width - 72, height - 72);
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 10]);
    ctx.strokeRect(52, 52, width - 104, height - 104);
    ctx.setLineDash([]);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 46px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(selectedStory.title, 84, 126);

    ctx.fillStyle = '#475569';
    ctx.font = '600 24px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(selectedStory.reference, width - 84, 122);

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(84, 152);
    ctx.lineTo(width - 84, 152);
    ctx.stroke();

    const artX = 84;
    const artY = 176;
    const artW = width - 168;
    const artH = 770;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 4;
    ctx.strokeRect(artX, artY, artW, artH);
    ctx.drawImage(lineArtImg, artX + 2, artY + 2, artW - 4, artH - 4);

    // 2. Composite freehand crayon strokes
    if (strokes.length > 0) {
      const strokeCanvas = document.createElement('canvas');
      strokeCanvas.width = 800;
      strokeCanvas.height = 500;
      const sCtx = strokeCanvas.getContext('2d');
      if (sCtx) {
        renderStrokesToCanvas(sCtx, strokes, 1, 1);
        ctx.drawImage(strokeCanvas, artX + 2, artY + 2, artW - 4, artH - 4);
      }
    }

    // 3. Composite stamped celebratory badges & stickers
    if (stamps.length > 0 && stampBankRef.current) {
      for (const sp of stamps) {
        const templateSvg = stampBankRef.current.querySelector(
          `[data-stamp-template="${sp.kind}:${sp.stampId}"] svg`
        ) as SVGSVGElement | null;
        if (!templateSvg) continue;
        const stampImg = await loadSvgElementToImage(templateSvg);
        if (!stampImg) continue;
        const cx = artX + (sp.xPct / 100) * artW;
        const cy = artY + (sp.yPct / 100) * artH;
        const drawSize = (sp.sizePx / 800) * artW;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((sp.rotate * Math.PI) / 180);
        ctx.drawImage(stampImg, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        ctx.restore();
      }
    }

    ctx.fillStyle = '#1E293B';
    ctx.font = 'italic 24px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    drawWrappedText(
      ctx,
      `“${selectedStory.memoryVerse}” — ${selectedStory.memoryReference}`,
      84,
      1002,
      920,
      32
    );

    ctx.fillStyle = '#334155';
    ctx.font = '600 24px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    const nameLabel = showChildName
      ? `Colored by: ${family.controls.childName}`
      : 'Colored by: ___________________';
    ctx.fillText(nameLabel, width - 84, 1024);

    ctx.fillStyle = '#64748B';
    ctx.font = '500 18px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Sunbeam Bible · Coloring Masterpiece', 84, 1084);

    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `sunbeam-coloring-${selectedStory.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showTempNotice(`Saved ${selectedStory.shortTitle} with your colors & stamps (PNG)!`);
  };

  const hasArt = Object.keys(fills).length > 0 || strokes.length > 0 || stamps.length > 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header Banner (hidden on print) */}
      <div className="no-print space-y-5">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-sky-700 transition-colors cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Stories
        </button>

        <div className="rounded-3xl bg-gradient-to-br from-amber-50 via-white to-sky-50 border border-amber-200 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-800">
              <Palette className="w-4 h-4" />
              Interactive Bible Coloring Studio
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 text-balance">
              Color, draw, and stamp your masterpiece
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Use the Paint Bucket, Crayon Brush, and earned Stamp Badges to decorate every Bible story for {family.controls.childName}. Everything saves automatically and prints cleanly!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-600 text-white text-sm font-bold hover:bg-sky-700 active:scale-95 transition-all cursor-pointer min-h-[46px]"
            >
              <Printer className="w-4 h-4" />
              Print Page
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadPng()}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm font-semibold hover:bg-amber-50 hover:border-amber-300 transition-colors cursor-pointer min-h-[46px]"
            >
              <FileImage className="w-4 h-4 text-amber-600" />
              Save PNG
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm font-semibold hover:bg-sky-50 hover:border-sky-300 transition-colors cursor-pointer min-h-[46px]"
            >
              <Download className="w-4 h-4 text-sky-600" />
              SVG
            </button>
          </div>
        </div>

        {/* New Stamp Earned Celebration Banner */}
        {celebrationBanner && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-300 px-5 py-3.5 flex items-center justify-between gap-3 animate-pop-in">
            <div className="flex items-center gap-2.5 text-sm font-bold text-emerald-900">
              <Award className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{celebrationBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                handleSwitchTool('stamp');
                setCelebrationBanner(null);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer whitespace-nowrap"
            >
              Open Stamps
            </button>
          </div>
        )}

        {/* Kid-Friendly Coloring Toolbox */}
        <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Tool Switcher */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSwitchTool('fill')}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-bold transition-all cursor-pointer min-h-[42px] ${
                  tool === 'fill'
                    ? 'bg-sky-600 border-sky-600 text-white shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-sky-50'
                }`}
              >
                <PaintBucket className="w-4 h-4" />
                Paint Bucket
              </button>
              <button
                type="button"
                onClick={() => handleSwitchTool('crayon')}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-bold transition-all cursor-pointer min-h-[42px] ${
                  tool === 'crayon'
                    ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50'
                }`}
              >
                <Pencil className="w-4 h-4" />
                Crayon
              </button>
              <button
                type="button"
                onClick={() => handleSwitchTool('stamp')}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-bold transition-all cursor-pointer min-h-[42px] ${
                  tool === 'stamp'
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                }`}
              >
                <Stamp className="w-4 h-4" />
                Stamp Badge ({unlockedColoringStamps.size}/{COLORING_STAMP_BADGES.length})
              </button>
              <button
                type="button"
                onClick={() => handleSwitchTool('eraser')}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-bold transition-all cursor-pointer min-h-[42px] ${
                  tool === 'eraser'
                    ? 'bg-slate-800 border-slate-800 text-white shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Eraser className="w-4 h-4" />
                Eraser
              </button>

              {(tool === 'crayon' || tool === 'eraser') && (
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl ml-1">
                  {BRUSH_SIZES.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setBrushSize(b.id);
                        if (effectiveSound) playCrayonPickSound(b.id === 'sm' ? 8 : b.id === 'md' ? 5 : 2);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        brushSize === b.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Undo / Clear / Options */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[40px]"
              >
                <Undo2 className="w-4 h-4" />
                Undo
              </button>
              <button
                type="button"
                onClick={handleClearArtwork}
                disabled={!hasArt}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-orange-200 text-orange-700 text-xs sm:text-sm font-semibold hover:bg-orange-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[40px]"
              >
                <Trash2 className="w-4 h-4" />
                Clear
              </button>
              <button
                type="button"
                onClick={() => setSoftHint((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[40px] ${
                  softHint
                    ? 'bg-amber-100 border-amber-400 text-amber-950'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                {softHint ? 'Hints: On' : 'Color Hint'}
              </button>
              <button
                type="button"
                onClick={() => setShowChildName((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[40px] ${
                  showChildName
                    ? 'bg-sky-50 border-sky-300 text-sky-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {showChildName ? `By: ${family.controls.childName}` : 'Blank Name'}
              </button>
              <button
                type="button"
                onClick={() => onOpenStory(selectedStory)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-semibold hover:bg-sky-50 hover:text-sky-800 cursor-pointer min-h-[40px]"
              >
                <BookOpen className="w-4 h-4" />
                Story
              </button>
            </div>
          </div>

          {/* Color Palette OR Stamp Badge & Sticker Tray */}
          {tool !== 'stamp' ? (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Color palette">
                {CRAYON_PALETTE.map((swatch, idx) => {
                  const selected = activeColor === swatch.hex && tool !== 'eraser';
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      title={swatch.label}
                      aria-label={`Choose ${swatch.label}`}
                      onClick={() => handlePickColor(swatch.hex, idx)}
                      className={`w-9 h-9 rounded-full border-2 transition-transform cursor-pointer ${
                        selected
                          ? 'scale-115 border-slate-900 ring-2 ring-sky-300 shadow-sm'
                          : swatch.hex === '#FFFFFF'
                            ? 'border-slate-300 hover:scale-105'
                            : 'border-white shadow-xs hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>

              <p className="text-xs font-medium text-slate-500">
                {downloadStatus ? (
                  <span className="font-semibold text-emerald-700">{downloadStatus}</span>
                ) : tool === 'fill' ? (
                  'Tap any shape to fill it with a joyful chime!'
                ) : tool === 'crayon' ? (
                  'Drag to draw with real crayon scratching sounds!'
                ) : (
                  'Drag over crayon marks to erase them.'
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-emerald-800">
                  Pick a celebratory Stamp Badge below, then tap anywhere on your picture to stamp it!
                </p>
                {downloadStatus && (
                  <span className="text-xs font-semibold text-emerald-700">{downloadStatus}</span>
                )}
              </div>

              {/* Art Achievement Stamp Badges */}
              <div className="flex flex-wrap items-center gap-2.5">
                {COLORING_STAMP_BADGES.map((badge, idx) => {
                  const unlocked = unlockedColoringStamps.has(badge.id);
                  const selected = activeStamp.kind === 'badge' && activeStamp.id === badge.id;
                  return (
                    <button
                      key={badge.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        setActiveStamp({ id: badge.id, kind: 'badge' });
                        if (effectiveSound) playCrayonPickSound(idx + 3);
                      }}
                      className={`flex flex-col items-center gap-1 p-2 rounded-2xl border-2 min-w-[82px] transition-all ${
                        !unlocked
                          ? 'bg-slate-50 border-slate-200 opacity-55 cursor-not-allowed'
                          : selected
                            ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 scale-105 cursor-pointer'
                            : 'bg-white border-slate-200 hover:border-emerald-300 cursor-pointer'
                      }`}
                    >
                      <div className="relative">
                        <StampBadgeArt
                          stampId={badge.id}
                          className={`w-11 h-11 ${unlocked ? '' : 'grayscale'}`}
                        />
                        {!unlocked && (
                          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-700 text-white flex items-center justify-center">
                            <Lock className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-bold text-slate-800 leading-tight">
                        {badge.name}
                      </span>
                      <span className="text-[10px] text-slate-500 leading-tight">
                        {unlocked ? 'Ready!' : badge.unlockLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Unlocked Story/Quiz/Verse Collectible Stickers */}
              {unlockedStoryStickers.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <p className="text-[11px] font-semibold text-slate-500">
                    Your Unlocked Bible Stickers ({unlockedStoryStickers.length})
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {unlockedStoryStickers.map((stk, idx) => {
                      const selected = activeStamp.kind === 'sticker' && activeStamp.id === stk.id;
                      return (
                        <button
                          key={stk.id}
                          type="button"
                          title={`Stamp ${stk.name}`}
                          onClick={() => {
                            setActiveStamp({ id: stk.id, kind: 'sticker' });
                            if (effectiveSound) playCrayonPickSound(idx);
                          }}
                          className={`p-1.5 rounded-xl border-2 transition-all cursor-pointer ${
                            selected
                              ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200 scale-110'
                              : 'bg-white border-slate-200 hover:border-amber-300'
                          }`}
                        >
                          <StickerArt stickerId={stk.id} className="w-10 h-10" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Hidden SVG template bank for crisp high-res PNG stamp compositing */}
      <div ref={stampBankRef} className="hidden" aria-hidden="true">
        {COLORING_STAMP_BADGES.map((b) => (
          <div key={b.id} data-stamp-template={`badge:${b.id}`}>
            <StampBadgeArt stampId={b.id} className="w-24 h-24" />
          </div>
        ))}
        {STICKER_CATALOG.map((s) => (
          <div key={s.id} data-stamp-template={`sticker:${s.id}`}>
            <StickerArt stickerId={s.id} className="w-24 h-24" />
          </div>
        ))}
      </div>

      {/* Featured Interactive & Printable Coloring Sheet */}
      <div
        ref={previewRef}
        className="print-coloring-sheet bg-white rounded-3xl border-2 border-slate-800 p-5 sm:p-8 shadow-sm"
      >
        <div className="border-2 border-dashed border-slate-300 rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {selectedStory.title}
            </h2>
            <span className="text-sm font-semibold text-slate-600">
              {selectedStory.reference}
            </span>
          </div>

          <div
            ref={stageRef}
            onClick={handleStageStampClick}
            className={`relative w-full aspect-[16/10] bg-white border-2 border-slate-800 rounded-xl overflow-hidden select-none ${
              tool === 'stamp' ? 'cursor-pointer' : ''
            }`}
          >
            <ColoringLineArt
              storyId={selectedStory.id}
              softHint={softHint}
              fillOverrides={fills}
              paintBucketActive={tool === 'fill'}
              onFillRegion={handleFillRegion}
              svgRef={svgRef}
              className="w-full h-full block"
            />
            <canvas
              ref={canvasRef}
              width={800}
              height={500}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              onPointerLeave={finishStroke}
              className={`absolute inset-0 w-full h-full touch-none ${
                tool === 'fill' || tool === 'stamp' ? 'pointer-events-none' : 'cursor-crosshair'
              }`}
              aria-label="Freehand crayon drawing layer"
            />

            {/* Stamped celebratory badges & stickers layer */}
            {stamps.map((sp) => {
              const isSelected = selectedStampId === sp.id;
              return (
                <div
                  key={sp.id}
                  data-placed-stamp={sp.id}
                  onPointerDown={(e) => handleStampPointerDown(e, sp.id)}
                  onPointerMove={(e) => handleStampPointerMove(e, sp.id)}
                  onPointerUp={handleStampPointerUp}
                  onPointerCancel={handleStampPointerUp}
                  style={{
                    left: `${sp.xPct}%`,
                    top: `${sp.yPct}%`,
                    width: `${(sp.sizePx / 800) * 100}%`,
                    transform: `translate(-50%, -50%) rotate(${sp.rotate}deg)`,
                  }}
                  className={`absolute z-10 touch-none cursor-grab active:cursor-grabbing ${
                    isSelected ? 'ring-2 ring-emerald-500 rounded-full no-print-ring' : ''
                  }`}
                >
                  <div className="animate-pop-in">
                    {sp.kind === 'badge' ? (
                      <StampBadgeArt stampId={sp.stampId} className="w-full h-full" />
                    ) : (
                      <StickerArt stickerId={sp.stampId} className="w-full h-full" />
                    )}
                  </div>
                  {isSelected && (
                    <button
                      type="button"
                      aria-label="Remove stamp"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveStamp(sp.id);
                      }}
                      className="no-print absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-md hover:bg-orange-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
            <div className="max-w-xl">
              <p className="text-sm italic text-slate-800 leading-relaxed">
                &ldquo;{selectedStory.memoryVerse}&rdquo;
              </p>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                {selectedStory.memoryReference} · Sunbeam Bible Coloring Page
              </p>
            </div>
            <div className="text-sm font-semibold text-slate-700 shrink-0">
              Colored by:{' '}
              {showChildName ? (
                <span className="inline-block border-b-2 border-slate-400 min-w-[140px] pb-0.5 px-1 font-display text-slate-900">
                  {family.controls.childName}
                </span>
              ) : (
                <span className="inline-block border-b-2 border-slate-400 min-w-[160px] pb-0.5">
                  &nbsp;
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Gallery Grid of All 8 Coloring Sheets (hidden on print) */}
      <section className="no-print space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              All {BIBLE_STORIES.length} Coloring Pages
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Tap any picture to open it — your saved colors and stamp badges come right back.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter coloring pages by Testament"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start sm:self-auto"
          >
            {(['All', 'Old Testament', 'New Testament'] as FilterOption[]).map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                    active
                      ? 'bg-white text-sky-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab === 'All' ? 'All Pages' : tab}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleStories.map((story) => {
            const active = story.id === selectedStory.id;
            const info = gallerySummary.map[story.id];
            const savedFills = info?.fills ?? {};
            const hasSavedColors =
              Object.keys(savedFills).length > 0 || (info?.stampCount ?? 0) > 0;
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => handleSelectStory(story.id)}
                className={`group rounded-2xl border-2 overflow-hidden bg-white text-left transition-all cursor-pointer ${
                  active
                    ? 'border-sky-600 ring-2 ring-sky-200 shadow-md'
                    : 'border-slate-200 hover:border-amber-400 hover:shadow-sm'
                }`}
              >
                <div className="aspect-[16/10] bg-white border-b border-slate-100 p-2">
                  <ColoringLineArt
                    storyId={story.id}
                    fillOverrides={savedFills}
                    softHint={false}
                    className="w-full h-full"
                  />
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-semibold text-slate-500">
                      {story.reference}
                    </p>
                    <p className="font-display text-base font-bold text-slate-900 group-hover:text-sky-700">
                      {story.shortTitle}
                    </p>
                  </div>
                  {hasSavedColors && (
                    <span className="text-[11px] font-semibold text-emerald-700 shrink-0 tabular-nums">
                      {(info?.stampCount ?? 0) > 0 ? `${info.stampCount}★` : 'Saved'}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
