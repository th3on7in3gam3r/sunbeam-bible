import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { BibleStory } from '../types/bible';

interface StoryArtworkProps {
  story: BibleStory;
  className?: string;
}

const THEME_GRADIENTS: Record<BibleStory['themeColor'], string> = {
  sky: 'from-sky-100 via-cyan-50 to-amber-50',
  amber: 'from-amber-100 via-yellow-50 to-emerald-50',
  emerald: 'from-emerald-100 via-teal-50 to-sky-50',
  indigo: 'from-indigo-100 via-sky-50 to-amber-50',
  coral: 'from-orange-100 via-amber-50 to-yellow-50',
  teal: 'from-teal-100 via-cyan-50 to-sky-50',
};

function JonahSvgScene() {
  return (
    <svg
      viewBox="0 0 800 450"
      className="w-full h-full object-cover"
      role="img"
      aria-label="Smiling big blue fish splashing in bright ocean waves beneath a warm sunny sky and lighthouse island"
    >
      <defs>
        <linearGradient id="jonahSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="65%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <linearGradient id="jonahSea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>
        <linearGradient id="fishBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="55%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#jonahSky)" />
      {/* Sun */}
      <circle cx="660" cy="95" r="56" fill="#FDE047" />
      <circle cx="660" cy="95" r="42" fill="#FACC15" />
      {/* Clouds */}
      <g fill="#FFFFFF" opacity="0.92">
        <ellipse cx="160" cy="88" rx="68" ry="26" />
        <circle cx="130" cy="78" r="24" />
        <circle cx="172" cy="70" r="30" />
        <ellipse cx="420" cy="68" rx="56" ry="20" />
        <circle cx="404" cy="58" r="20" />
        <circle cx="436" cy="56" r="22" />
      </g>
      {/* Distant sunny island */}
      <path d="M 550 285 Q 645 200 760 285 Z" fill="#86EFAC" />
      <path d="M 590 285 Q 665 235 760 285 Z" fill="#FDE68A" />
      <rect x="652" y="185" width="22" height="58" rx="4" fill="#FFFFFF" />
      <rect x="652" y="198" width="22" height="12" fill="#F97316" />
      <polygon points="646,186 663,164 680,186" fill="#EA580C" />
      {/* Palm tree */}
      <path d="M 605 256 Q 600 220 588 198" stroke="#92400E" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M 588 198 Q 565 186 550 202" stroke="#16A34A" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M 588 198 Q 612 182 628 198" stroke="#22C55E" strokeWidth="9" strokeLinecap="round" fill="none" />
      {/* Back ocean wave */}
      <path d="M 0 278 Q 100 250 200 278 T 400 278 T 600 278 T 800 278 L 800 450 L 0 450 Z" fill="#38BDF8" />
      {/* Big splashy water spout */}
      <g fill="#FFFFFF" opacity="0.9">
        <path d="M 328 175 Q 308 135 280 140 Q 306 146 318 178 Z" />
        <path d="M 340 175 Q 360 128 392 136 Q 364 146 350 178 Z" />
        <circle cx="272" cy="130" r="6" />
        <circle cx="402" cy="126" r="7" />
        <circle cx="338" cy="112" r="5" />
      </g>
      {/* Friendly Big Fish */}
      <g transform="translate(360, 270)">
        <path d="M -165 -8 C -150 -86, -45 -105, 58 -72 C 118 -52, 160 -22, 182 -5 C 160 22, 125 60, 48 76 C -55 96, -155 62, -165 -8 Z" fill="url(#fishBody)" />
        {/* Tail fin */}
        <path d="M 168 -4 L 228 -48 C 216 -12, 216 10, 232 42 Z" fill="#0EA5E9" />
        {/* Belly */}
        <path d="M -150 10 C -95 72, 25 84, 118 40 C 50 56, -60 54, -150 10 Z" fill="#E0F2FE" />
        {/* Side fin */}
        <path d="M -10 18 Q 28 70 68 38 Q 36 22 -10 18 Z" fill="#38BDF8" />
        {/* Top fin */}
        <path d="M -25 -82 Q 20 -122 52 -72 Z" fill="#2DD4BF" />
        {/* Cute eye & cheek */}
        <circle cx="-102" cy="-16" r="14" fill="#FFFFFF" />
        <circle cx="-105" cy="-16" r="7" fill="#0F172A" />
        <circle cx="-108" cy="-19" r="2.5" fill="#FFFFFF" />
        <ellipse cx="-82" cy="6" rx="11" ry="6" fill="#FDA4AF" opacity="0.7" />
        {/* Friendly smile */}
        <path d="M -155 4 Q -122 28 -90 12" stroke="#0F172A" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      </g>
      {/* Front ocean waves */}
      <path d="M 0 322 Q 110 292 220 322 T 440 322 T 660 322 T 880 322 L 800 450 L 0 450 Z" fill="url(#jonahSea)" />
      <path d="M 0 368 Q 95 344 190 368 T 380 368 T 570 368 T 760 368 L 800 450 L 0 450 Z" fill="#0284C7" opacity="0.65" />
      {/* Little sparkling bubbles */}
      <g fill="#E0F2FE" opacity="0.85">
        <circle cx="135" cy="316" r="7" />
        <circle cx="160" cy="298" r="5" />
        <circle cx="595" cy="322" r="8" />
        <circle cx="624" cy="306" r="4" />
        <circle cx="310" cy="382" r="6" />
        <circle cx="485" cy="390" r="5" />
      </g>
    </svg>
  );
}

function ChildrenSvgScene() {
  return (
    <svg
      viewBox="0 0 800 450"
      className="w-full h-full object-cover"
      role="img"
      aria-label="Joyful children smiling in a bright sunny flower meadow under warm sky clouds and fluttering butterflies"
    >
      <defs>
        <linearGradient id="kidsSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="70%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#FEF9C3" />
        </linearGradient>
        <linearGradient id="kidsHill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#86EFAC" />
          <stop offset="100%" stopColor="#22C55E" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#kidsSky)" />
      {/* Radiant Sun */}
      <circle cx="400" cy="115" r="95" fill="#FEF08A" opacity="0.55" />
      <circle cx="400" cy="115" r="62" fill="#FDE047" />
      <circle cx="400" cy="115" r="46" fill="#FACC15" />
      {/* Fluffy clouds */}
      <g fill="#FFFFFF" opacity="0.95">
        <ellipse cx="140" cy="96" rx="64" ry="24" />
        <circle cx="114" cy="82" r="22" />
        <circle cx="156" cy="76" r="26" />
        <ellipse cx="660" cy="108" rx="66" ry="24" />
        <circle cx="635" cy="94" r="22" />
        <circle cx="678" cy="90" r="27" />
      </g>
      {/* Rolling green meadow hills */}
      <path d="M 0 285 Q 200 205 420 278 T 800 265 L 800 450 L 0 450 Z" fill="#4ADE80" />
      <path d="M 0 318 Q 260 250 540 312 T 800 296 L 800 450 L 0 450 Z" fill="url(#kidsHill)" />
      {/* Olive trees */}
      <g>
        <rect x="82" y="218" width="16" height="62" rx="6" fill="#92400E" />
        <circle cx="90" cy="200" r="44" fill="#16A34A" />
        <circle cx="118" cy="212" r="30" fill="#22C55E" />
        <rect x="700" y="210" width="16" height="68" rx="6" fill="#92400E" />
        <circle cx="708" cy="194" r="46" fill="#16A34A" />
        <circle cx="678" cy="208" r="32" fill="#22C55E" />
      </g>
      {/* Happy kids silhouettes rendered warmly */}
      {/* Child 1 (left) */}
      <g transform="translate(260, 290)">
        <path d="M -28 24 Q 0 -10 28 24 L 34 86 L -34 86 Z" fill="#0EA5E9" />
        <circle cx="0" cy="-16" r="28" fill="#FDE68A" />
        <path d="M -26 -22 Q 0 -52 26 -22 Q 10 -34 -26 -22 Z" fill="#78350F" />
        <circle cx="-9" cy="-16" r="3.5" fill="#0F172A" />
        <circle cx="9" cy="-16" r="3.5" fill="#0F172A" />
        <path d="M -9 -6 Q 0 4 9 -6" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none" />
        <line x1="-26" y1="22" x2="-48" y2="-8" stroke="#FDE68A" strokeWidth="10" strokeLinecap="round" />
        <line x1="26" y1="22" x2="48" y2="2" stroke="#FDE68A" strokeWidth="10" strokeLinecap="round" />
      </g>
      {/* Child 2 (center) */}
      <g transform="translate(400, 276)">
        <path d="M -32 28 Q 0 -10 32 28 L 40 98 L -40 98 Z" fill="#F59E0B" />
        <circle cx="0" cy="-18" r="31" fill="#D97706" />
        <circle cx="0" cy="-22" r="29" fill="#B45309" />
        <circle cx="0" cy="-16" r="28" fill="#FED7AA" />
        <path d="M -26 -28 Q 0 -56 26 -28 Q 0 -42 -26 -28 Z" fill="#451A03" />
        <circle cx="-10" cy="-16" r="3.5" fill="#0F172A" />
        <circle cx="10" cy="-16" r="3.5" fill="#0F172A" />
        <path d="M -11 -4 Q 0 7 11 -4" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none" />
        <line x1="-30" y1="22" x2="-58" y2="-16" stroke="#FED7AA" strokeWidth="11" strokeLinecap="round" />
        <line x1="30" y1="22" x2="58" y2="-16" stroke="#FED7AA" strokeWidth="11" strokeLinecap="round" />
      </g>
      {/* Child 3 (right) */}
      <g transform="translate(540, 292)">
        <path d="M -28 24 Q 0 -10 28 24 L 36 86 L -36 86 Z" fill="#EC4899" />
        <circle cx="0" cy="-16" r="27" fill="#92400E" />
        <circle cx="-24" cy="-28" r="10" fill="#451A03" />
        <circle cx="24" cy="-28" r="10" fill="#451A03" />
        <circle cx="0" cy="-16" r="24" fill="#FCD34D" opacity="0.2" />
        <circle cx="-8" cy="-16" r="3.5" fill="#0F172A" />
        <circle cx="8" cy="-16" r="3.5" fill="#0F172A" />
        <path d="M -8 -6 Q 0 4 8 -6" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none" />
        <line x1="-26" y1="22" x2="-46" y2="0" stroke="#92400E" strokeWidth="10" strokeLinecap="round" />
        <line x1="26" y1="22" x2="48" y2="-10" stroke="#92400E" strokeWidth="10" strokeLinecap="round" />
      </g>
      {/* Warm meadow flowers */}
      <g>
        <circle cx="155" cy="378" r="9" fill="#FDE047" />
        <circle cx="155" cy="378" r="4" fill="#EA580C" />
        <circle cx="195" cy="398" r="8" fill="#FFFFFF" />
        <circle cx="195" cy="398" r="3.5" fill="#FACC15" />
        <circle cx="622" cy="382" r="9" fill="#F9A8D4" />
        <circle cx="622" cy="382" r="4" fill="#FFFFFF" />
        <circle cx="662" cy="402" r="8" fill="#FDE047" />
        <circle cx="662" cy="402" r="3.5" fill="#EA580C" />
        <circle cx="335" cy="408" r="8" fill="#FFFFFF" />
        <circle cx="335" cy="408" r="3.5" fill="#F59E0B" />
        <circle cx="478" cy="406" r="9" fill="#FDBA74" />
        <circle cx="478" cy="406" r="4" fill="#FEF08A" />
      </g>
      {/* Floating heart & butterfly */}
      <path d="M 400 202 C 392 188 372 192 378 208 C 383 220 400 230 400 230 C 400 230 417 220 422 208 C 428 192 408 188 400 202 Z" fill="#FB7185" />
    </svg>
  );
}

export function StoryArtwork({ story, className = '' }: StoryArtworkProps) {
  const [imgError, setImgError] = useState(false);

  if ((!story.imageUrl || imgError) && story.svgScene === 'jonah') {
    return (
      <div className={`relative overflow-hidden bg-sky-100 ${className}`}>
        <JonahSvgScene />
      </div>
    );
  }

  if ((!story.imageUrl || imgError) && story.svgScene === 'children') {
    return (
      <div className={`relative overflow-hidden bg-emerald-100 ${className}`}>
        <ChildrenSvgScene />
      </div>
    );
  }

  if (!story.imageUrl || imgError) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br ${THEME_GRADIENTS[story.themeColor]} flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <BookOpen className="w-10 h-10 text-sky-600 mb-2" />
        <p className="font-display font-bold text-slate-800 text-lg">{story.shortTitle}</p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${THEME_GRADIENTS[story.themeColor]} ${className}`}>
      <img
        src={story.imageUrl}
        alt={story.imageAlt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
