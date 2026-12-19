import { useState } from 'react';
import { Award, Download, Printer, Star } from 'lucide-react';
import { BIBLE_STORIES } from '../data/stories';
import { FamilyState } from '../types/bible';

const AWARD_TITLES = [
  'Bright Bible Explorer',
  'Kind Heart Reader',
  'Super Star Listener',
  'Memory Verse Champion',
  'Joyful Story Artist',
];

interface PrintableAwardProps {
  family: FamilyState;
}

export function PrintableAward({ family }: PrintableAwardProps) {
  const [awardTitle, setAwardTitle] = useState(AWARD_TITLES[0]);
  const [parentNote, setParentNote] = useState('We are so proud of your kind heart and love for learning!');

  const childName = family.controls.childName;
  const completedStories = BIBLE_STORIES.filter(
    (s) => family.storyProgress[s.id]?.completed
  ).length;
  const versesSolved = new Set(family.completedVerseIds).size;
  const dateLabel = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 850;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Cream certificate background
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(0, 0, 1200, 850);

    // Outer & inner golden borders
    ctx.strokeStyle = '#0EA5E9';
    ctx.lineWidth = 18;
    ctx.strokeRect(28, 28, 1144, 794);
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 6;
    ctx.strokeRect(56, 56, 1088, 738);

    // Corner stars
    const drawStar = (cx: number, cy: number, outer: number, inner: number, fill: string) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? outer : inner;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };

    drawStar(112, 112, 26, 12, '#FBBF24');
    drawStar(1088, 112, 26, 12, '#FBBF24');
    drawStar(112, 738, 26, 12, '#FBBF24');
    drawStar(1088, 738, 26, 12, '#FBBF24');
    drawStar(600, 152, 46, 21, '#F59E0B');

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0284C7';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('SUNBEAM BIBLE · STAR AWARD CERTIFICATE', 600, 232);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 58px system-ui, sans-serif';
    ctx.fillText(awardTitle, 600, 308);

    ctx.fillStyle = '#64748B';
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText('Proudly presented to', 600, 368);

    ctx.fillStyle = '#D97706';
    ctx.font = 'bold 68px system-ui, sans-serif';
    ctx.fillText(childName, 600, 452);

    // Achievement row
    const stats = [
      { label: 'STORIES READ', value: `${completedStories}/${BIBLE_STORIES.length}` },
      { label: 'STARS EARNED', value: String(family.totalStars) },
      { label: 'VERSES SOLVED', value: String(versesSolved) },
    ];
    stats.forEach((st, idx) => {
      const bx = 250 + idx * 350;
      ctx.fillStyle = '#F0F9FF';
      ctx.fillRect(bx - 120, 502, 240, 102);
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx - 120, 502, 240, 102);
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 38px system-ui, sans-serif';
      ctx.fillText(st.value, bx, 554);
      ctx.fillStyle = '#0369A1';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillText(st.label, bx, 584);
    });

    // Parent encouragement note
    ctx.fillStyle = '#334155';
    ctx.font = 'italic 26px system-ui, sans-serif';
    ctx.fillText(`"${parentNote.slice(0, 82)}"`, 600, 668);

    // Date & signature line
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, 742);
    ctx.lineTo(500, 742);
    ctx.moveTo(700, 742);
    ctx.lineTo(980, 742);
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(dateLabel, 360, 772);
    ctx.fillText('With love from your family', 840, 772);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `sunbeam-award-${childName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    a.click();
  };

  return (
    <section className="space-y-4">
      {/* Editor Controls (hidden on print) */}
      <div className="no-print bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 inline-flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Printable Star Award Certificate
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Customize a joyful reading award to print for the fridge or save as an image.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs sm:text-sm font-semibold hover:bg-sky-100 transition-colors cursor-pointer min-h-[40px]"
            >
              <Download className="w-4 h-4" />
              Download PNG
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs sm:text-sm font-bold hover:bg-amber-400 transition-colors cursor-pointer min-h-[40px]"
            >
              <Printer className="w-4 h-4" />
              Print Award
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Award Title</span>
            <select
              value={awardTitle}
              onChange={(e) => setAwardTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-2 focus:outline-sky-500"
            >
              {AWARD_TITLES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Parent Encouragement Note</span>
            <input
              type="text"
              maxLength={82}
              value={parentNote}
              onChange={(e) => setParentNote(e.target.value)}
              placeholder="Write a proud note..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-2 focus:outline-sky-500"
            />
          </label>
        </div>
      </div>

      {/* Live Printable Certificate Frame */}
      <div className="print-coloring-sheet rounded-3xl border-[6px] border-sky-500 bg-[#FFFDF5] p-3 sm:p-5 shadow-md">
        <div className="rounded-2xl border-[3px] border-amber-400 px-5 sm:px-10 py-8 sm:py-10 text-center space-y-5 relative">
          <div className="flex items-center justify-center gap-3 text-amber-500">
            <Star className="w-6 h-6 fill-amber-400" />
            <Star className="w-10 h-10 fill-amber-400" />
            <Star className="w-6 h-6 fill-amber-400" />
          </div>

          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-700">
              Sunbeam Bible · Star Award Certificate
            </p>
            <h4 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              {awardTitle}
            </h4>
          </div>

          <div className="space-y-1">
            <p className="text-sm text-slate-500">Proudly presented to</p>
            <p className="font-display text-4xl sm:text-5xl font-bold text-amber-600">
              {childName}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto pt-1">
            <div className="rounded-xl bg-sky-50 border border-sky-200 py-3 px-2">
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {completedStories}/{BIBLE_STORIES.length}
              </p>
              <p className="text-[11px] font-bold text-sky-700">Stories Read</p>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 py-3 px-2">
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {family.totalStars}
              </p>
              <p className="text-[11px] font-bold text-amber-800">Stars Earned</p>
            </div>
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 py-3 px-2">
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {versesSolved}
              </p>
              <p className="text-[11px] font-bold text-emerald-700">Verses Solved</p>
            </div>
          </div>

          {parentNote.trim() && (
            <p className="text-sm sm:text-base italic text-slate-700 max-w-xl mx-auto">
              &ldquo;{parentNote}&rdquo;
            </p>
          )}

          <div className="flex flex-wrap items-center justify-around gap-6 pt-4 text-xs text-slate-500">
            <div className="w-44 border-t border-slate-300 pt-1.5 font-medium">{dateLabel}</div>
            <div className="w-44 border-t border-slate-300 pt-1.5 font-medium">
              With love from your family
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
