import { AlbumSceneId } from '../types/bible';

interface StickerArtProps {
  stickerId: string;
  className?: string;
}

/**
 * Handcrafted, die-cut vinyl Bible stickers rendered as crisp scalable SVGs with white sticker outlines.
 */
export function StickerArt({ stickerId, className = 'w-16 h-16' }: StickerArtProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      style={{ filter: 'drop-shadow(0 3px 4px rgba(15, 23, 42, 0.16))' }}
    >
      {/* Die-cut white vinyl backing */}
      <circle cx="50" cy="50" r="45" fill="#FFFFFF" />
      {stickerId === 'story-creation' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#FEF3C7" />
          <g stroke="#F59E0B" strokeWidth="5" strokeLinecap="round">
            <line x1="50" y1="16" x2="50" y2="24" />
            <line x1="50" y1="76" x2="50" y2="84" />
            <line x1="16" y1="50" x2="24" y2="50" />
            <line x1="76" y1="50" x2="84" y2="50" />
            <line x1="26" y1="26" x2="32" y2="32" />
            <line x1="68" y1="68" x2="74" y2="74" />
            <line x1="74" y1="26" x2="68" y2="32" />
            <line x1="32" y1="68" x2="26" y2="74" />
          </g>
          <circle cx="50" cy="50" r="20" fill="#FBBF24" />
          <circle cx="43" cy="47" r="2.6" fill="#78350F" />
          <circle cx="57" cy="47" r="2.6" fill="#78350F" />
          <path d="M42 55 Q50 62 58 55" stroke="#78350F" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </>
      )}

      {stickerId === 'story-noah' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#E0F2FE" />
          <path d="M20 55 A30 30 0 0 1 80 55" stroke="#EF4444" strokeWidth="5" fill="none" />
          <path d="M25 55 A25 25 0 0 1 75 55" stroke="#F59E0B" strokeWidth="5" fill="none" />
          <path d="M30 55 A20 20 0 0 1 70 55" stroke="#10B981" strokeWidth="5" fill="none" />
          <path d="M35 55 A15 15 0 0 1 65 55" stroke="#0EA5E9" strokeWidth="5" fill="none" />
          <path d="M22 58 L78 58 L69 75 L31 75 Z" fill="#B45309" />
          <rect x="35" y="47" width="30" height="12" rx="3" fill="#D97706" />
          <path d="M31 48 L50 38 L69 48 Z" fill="#92400E" />
          <circle cx="43" cy="53" r="2.5" fill="#FEF3C7" />
          <circle cx="57" cy="53" r="2.5" fill="#FEF3C7" />
          <path d="M16 74 Q32 69 50 74 T84 74 L84 85 Q50 93 16 85 Z" fill="#38BDF8" />
        </>
      )}

      {stickerId === 'story-david' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#FFFBEB" />
          <path d="M32 74 C22 52 28 28 46 24 C56 22 66 28 70 38 L62 42 C58 34 52 31 46 33 C37 35 34 50 41 68 L62 68 L62 76 L32 76 Z" fill="#D97706" />
          <rect x="59" y="34" width="8" height="42" rx="4" fill="#B45309" />
          <line x1="42" y1="36" x2="42" y2="68" stroke="#FEF08A" strokeWidth="2.2" />
          <line x1="48" y1="34" x2="48" y2="68" stroke="#FEF08A" strokeWidth="2.2" />
          <line x1="54" y1="35" x2="54" y2="68" stroke="#FEF08A" strokeWidth="2.2" />
          <circle cx="30" cy="30" r="4" fill="#FBBF24" />
          <circle cx="75" cy="28" r="3.5" fill="#F59E0B" />
        </>
      )}

      {stickerId === 'story-daniel' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#FFEDD5" />
          <circle cx="50" cy="50" r="27" fill="#D97706" />
          <circle cx="33" cy="32" r="8" fill="#F59E0B" />
          <circle cx="67" cy="32" r="8" fill="#F59E0B" />
          <circle cx="50" cy="52" r="20" fill="#FCD34D" />
          <path d="M40 50 Q43 46 46 50" stroke="#78350F" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M54 50 Q57 46 60 50" stroke="#78350F" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <polygon points="50,55 46,60 54,60" fill="#92400E" />
          <path d="M44 63 Q50 67 56 63" stroke="#78350F" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </>
      )}

      {stickerId === 'story-jonah' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#CCFBF1" />
          <path d="M74 42 Q85 32 82 48 Q87 60 72 55 Z" fill="#0D9488" />
          <ellipse cx="48" cy="56" rx="28" ry="20" fill="#0284C7" />
          <path d="M26 62 Q48 76 70 60 Q48 64 26 62 Z" fill="#E0F2FE" />
          <path d="M46 36 C44 26 38 22 33 25 M46 36 C48 25 56 21 62 26" stroke="#38BDF8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="35" cy="52" r="3.2" fill="#0F172A" />
          <circle cx="34" cy="51" r="1.2" fill="#FFFFFF" />
          <path d="M28 60 Q35 65 42 60" stroke="#0F172A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </>
      )}

      {stickerId === 'story-samaritan' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#FCE7F3" />
          <path
            d="M50 77 C24 60 22 35 37 29 C45 26 50 34 50 37 C50 34 55 26 63 29 C78 35 76 60 50 77 Z"
            fill="#EC4899"
          />
          <path d="M36 40 C38 35 43 34 45 36" stroke="#FBCFE8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="43" cy="51" r="2.5" fill="#831843" />
          <circle cx="57" cy="51" r="2.5" fill="#831843" />
          <path d="M44 58 Q50 63 56 58" stroke="#831843" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      )}

      {stickerId === 'story-storm' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#E0F2FE" />
          <line x1="50" y1="22" x2="50" y2="62" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          <path d="M50 24 L74 56 L50 56 Z" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="2" strokeLinejoin="round" />
          <path d="M46 31 L30 56 L46 56 Z" fill="#FEF3C7" />
          <path d="M24 58 L76 58 L67 72 L33 72 Z" fill="#0369A1" />
          <path d="M16 72 Q33 66 50 72 T84 72 L84 85 Q50 93 16 85 Z" fill="#38BDF8" />
        </>
      )}

      {stickerId === 'story-children' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#ECFDF5" />
          <g fill="#F472B6">
            <circle cx="50" cy="30" r="11" />
            <circle cx="68" cy="43" r="11" />
            <circle cx="61" cy="64" r="11" />
            <circle cx="39" cy="64" r="11" />
            <circle cx="32" cy="43" r="11" />
          </g>
          <circle cx="50" cy="49" r="14" fill="#FBBF24" />
          <circle cx="45" cy="47" r="2.2" fill="#78350F" />
          <circle cx="55" cy="47" r="2.2" fill="#78350F" />
          <path d="M45 53 Q50 57 55 53" stroke="#78350F" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </>
      )}

      {stickerId === 'quiz-starter' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#FEF9C3" />
          <circle cx="50" cy="44" r="20" fill="#FACC15" />
          <rect x="40" y="60" width="20" height="14" rx="4" fill="#94A3B8" />
          <line x1="40" y1="67" x2="60" y2="67" stroke="#64748B" strokeWidth="2.5" />
          <rect x="44" y="74" width="12" height="5" rx="2.5" fill="#475569" />
          <path d="M42 40 Q46 31 53 33" stroke="#FEF9C3" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      )}

      {stickerId === 'quiz-perfect' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#FFFBEB" />
          <polygon
            points="50,16 59,36 81,39 65,54 69,76 50,65 31,76 35,54 19,39 41,36"
            fill="#FBBF24"
            stroke="#D97706"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="43" cy="47" r="2.5" fill="#78350F" />
          <circle cx="57" cy="47" r="2.5" fill="#78350F" />
          <path d="M43 54 Q50 60 57 54" stroke="#78350F" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      )}

      {stickerId === 'quiz-harp' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#EDE9FE" />
          <path d="M50 20 C35 20 29 36 29 52 L22 66 L78 66 L71 52 C71 36 65 20 50 20 Z" fill="#FBBF24" stroke="#D97706" strokeWidth="2.5" />
          <circle cx="50" cy="72" r="8" fill="#B45309" />
          <circle cx="50" cy="20" r="5" fill="#D97706" />
          <path d="M39 38 C40 31 44 27 48 27" stroke="#FEF3C7" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      )}

      {stickerId === 'quiz-dove' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#E0F2FE" />
          <path d="M22 58 Q36 30 62 38 Q75 42 78 52 Q66 64 48 66 L22 58 Z" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="2.5" />
          <path d="M42 48 Q46 22 66 24 Q60 38 56 49" fill="#F0F9FF" stroke="#0EA5E9" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="78,51 86,54 77,57" fill="#F59E0B" />
          <circle cx="71" cy="48" r="2.2" fill="#0F172A" />
          <path d="M84 55 Q88 64 80 68" stroke="#10B981" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )}

      {stickerId === 'quiz-crown' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#FEF3C7" />
          <path d="M20 68 L24 34 L40 48 L50 26 L60 48 L76 34 L80 68 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="3" strokeLinejoin="round" />
          <rect x="20" y="64" width="60" height="10" rx="3" fill="#D97706" />
          <circle cx="50" cy="55" r="5" fill="#EC4899" />
          <circle cx="33" cy="57" r="4" fill="#0EA5E9" />
          <circle cx="67" cy="57" r="4" fill="#10B981" />
        </>
      )}

      {stickerId === 'quiz-scholar' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#D1FAE5" />
          <path d="M36 32 L64 32 L68 68 L32 68 Z" fill="#FEF08A" stroke="#047857" strokeWidth="3" strokeLinejoin="round" />
          <rect x="30" y="25" width="40" height="8" rx="4" fill="#059669" />
          <rect x="28" y="67" width="44" height="9" rx="4" fill="#059669" />
          <path d="M40 25 A10 10 0 0 1 60 25" stroke="#047857" strokeWidth="3" fill="none" />
          <polygon points="50,39 53,47 61,48 55,53 57,61 50,57 43,61 45,53 39,48 47,47" fill="#F59E0B" />
        </>
      )}

      {stickerId === 'verse-seed' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#DCFCE7" />
          <rect x="26" y="70" width="48" height="9" rx="4.5" fill="#92400E" />
          <path d="M50 70 L50 40" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
          <path d="M50 54 C32 54 24 40 34 32 C44 26 50 40 50 54 Z" fill="#22C55E" />
          <path d="M50 46 C68 46 76 32 66 24 C56 18 50 32 50 46 Z" fill="#4ADE80" />
        </>
      )}

      {stickerId === 'verse-scroll' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#FEF3C7" />
          <rect x="28" y="26" width="44" height="48" rx="6" fill="#FFFBEB" stroke="#B45309" strokeWidth="3" />
          <rect x="22" y="22" width="56" height="10" rx="5" fill="#D97706" />
          <rect x="22" y="68" width="56" height="10" rx="5" fill="#D97706" />
          <line x1="37" y1="42" x2="63" y2="42" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
          <line x1="37" y1="51" x2="63" y2="51" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
          <line x1="37" y1="60" x2="54" y2="60" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
        </>
      )}

      {stickerId === 'verse-rainbow-trophy' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#E0F2FE" />
          <path d="M30 28 L70 28 L66 52 Q50 64 34 52 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="3" strokeLinejoin="round" />
          <path d="M30 34 C18 34 18 50 33 50" stroke="#D97706" strokeWidth="4" fill="none" />
          <path d="M70 34 C82 34 82 50 67 50" stroke="#D97706" strokeWidth="4" fill="none" />
          <rect x="45" y="57" width="10" height="14" fill="#D97706" />
          <rect x="33" y="69" width="34" height="9" rx="4" fill="#0EA5E9" />
          <polygon points="50,35 52.5,41 59,41.5 54,45.5 55.5,52 50,48.5 44.5,52 46,45.5 41,41.5 47.5,41" fill="#FFFFFF" />
        </>
      )}

      {stickerId === 'verse-champion' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#E0E7FF" />
          <circle cx="50" cy="46" r="24" fill="#6366F1" />
          <polygon points="50,27 56,40 70,41 59,50 62,64 50,57 38,64 41,50 30,41 44,40" fill="#FDE047" />
          <path d="M36 68 L30 84 L44 78 L50 86 L56 78 L70 84 L64 68 Z" fill="#F59E0B" />
        </>
      )}

      {stickerId === 'story-joseph' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#FFFBEB" />
          {/* Colorful striped coat */}
          <path d="M34 32 L22 44 L28 54 L34 48 L34 76 L66 76 L66 48 L72 54 L78 44 L66 32 L58 28 L50 34 L42 28 Z" fill="#38BDF8" stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
          <rect x="35" y="42" width="30" height="8" fill="#FBBF24" />
          <rect x="35" y="50" width="30" height="8" fill="#10B981" />
          <rect x="35" y="58" width="30" height="8" fill="#F97316" />
          <rect x="35" y="66" width="30" height="9" fill="#A855F7" />
          <line x1="50" y1="34" x2="50" y2="76" stroke="#FEF3C7" strokeWidth="3.5" />
        </>
      )}

      {stickerId === 'story-baby-jesus' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#1E293B" />
          <circle cx="50" cy="40" r="18" fill="#FDE047" opacity="0.3" />
          <polygon points="50,15 55,34 74,40 55,46 50,65 45,46 26,40 45,34" fill="#FDE047" stroke="#F59E0B" strokeWidth="2" strokeLinejoin="round" />
          <path d="M30 66 L70 66 L64 78 L36 78 Z" fill="#B45309" />
          <path d="M34 66 Q50 56 66 66" fill="#FCD34D" />
          <circle cx="50" cy="61" r="6" fill="#FDE68A" />
        </>
      )}

      {stickerId === 'story-lost-sheep' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#CCFBF1" />
          <circle cx="50" cy="54" r="19" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="36" cy="48" r="10" fill="#FFFFFF" />
          <circle cx="64" cy="48" r="10" fill="#FFFFFF" />
          <circle cx="44" cy="36" r="10" fill="#FFFFFF" />
          <circle cx="56" cy="36" r="10" fill="#FFFFFF" />
          <ellipse cx="50" cy="50" rx="12" ry="11" fill="#FDE68A" />
          <ellipse cx="35" cy="46" rx="6" ry="3.5" fill="#FBCFE8" transform="rotate(-18 35 46)" />
          <ellipse cx="65" cy="46" rx="6" ry="3.5" fill="#FBCFE8" transform="rotate(18 65 46)" />
          <circle cx="45" cy="48" r="2.2" fill="#0F172A" />
          <circle cx="55" cy="48" r="2.2" fill="#0F172A" />
          <path d="M46 54 Q50 58 54 54" stroke="#78350F" strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}

      {stickerId === 'story-loaves' && (
        <>
          <circle cx="50" cy="50" r="39" fill="#FEF3C7" />
          {/* Two smiling little blue fish */}
          <ellipse cx="60" cy="40" rx="12" ry="6" fill="#38BDF8" transform="rotate(-25 60 40)" />
          <ellipse cx="44" cy="38" rx="11" ry="5.5" fill="#0EA5E9" transform="rotate(-50 44 38)" />
          {/* Golden loaves */}
          <ellipse cx="40" cy="48" rx="12" ry="8" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
          <ellipse cx="56" cy="49" rx="12" ry="8" fill="#D97706" stroke="#92400E" strokeWidth="1.5" />
          {/* Woven basket */}
          <path d="M24 52 L76 52 L68 76 L32 76 Z" fill="#B45309" stroke="#78350F" strokeWidth="2" strokeLinejoin="round" />
          <line x1="28" y1="62" x2="72" y2="62" stroke="#FDE68A" strokeWidth="2" />
          <line x1="31" y1="70" x2="69" y2="70" stroke="#FDE68A" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

interface AlbumSceneBackdropProps {
  sceneId: AlbumSceneId;
}

/**
 * Bright, roomy illustrated sticker-book backdrops sized for placing collectible stickers anywhere on the page.
 */
export function AlbumSceneBackdrop({ sceneId }: AlbumSceneBackdropProps) {
  if (sceneId === 'ocean') {
    return (
      <svg viewBox="0 0 900 460" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="alb-ocean-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
        </defs>
        <rect width="900" height="460" fill="url(#alb-ocean-sky)" />
        {/* Rainbow arch */}
        <path d="M180 300 A270 250 0 0 1 720 300" stroke="#FCA5A5" strokeWidth="18" fill="none" opacity="0.7" />
        <path d="M198 300 A252 232 0 0 1 702 300" stroke="#FCD34D" strokeWidth="18" fill="none" opacity="0.75" />
        <path d="M216 300 A234 214 0 0 1 684 300" stroke="#6EE7B7" strokeWidth="18" fill="none" opacity="0.75" />
        <path d="M234 300 A216 196 0 0 1 666 300" stroke="#7DD3FC" strokeWidth="18" fill="none" opacity="0.75" />
        {/* Fluffy clouds */}
        <g fill="#FFFFFF" opacity="0.95">
          <circle cx="150" cy="110" r="28" />
          <circle cx="185" cy="100" r="34" />
          <circle cx="222" cy="112" r="26" />
          <circle cx="710" cy="100" r="24" />
          <circle cx="742" cy="92" r="30" />
          <circle cx="774" cy="104" r="22" />
        </g>
        {/* Warm sun */}
        <circle cx="450" cy="115" r="34" fill="#FDE047" />
        {/* Ocean bands */}
        <path d="M0 280 Q225 260 450 280 T900 280 L900 460 L0 460 Z" fill="#38BDF8" />
        <path d="M0 325 Q225 305 450 325 T900 325 L900 460 L0 460 Z" fill="#0EA5E9" opacity="0.5" />
        {/* Warm sandy shore */}
        <path d="M0 375 Q280 345 580 385 Q760 405 900 372 L900 460 L0 460 Z" fill="#FDE68A" />
        <ellipse cx="140" cy="408" rx="46" ry="12" fill="#FCD34D" opacity="0.6" />
        <ellipse cx="730" cy="415" rx="58" ry="13" fill="#FCD34D" opacity="0.6" />
      </svg>
    );
  }

  if (sceneId === 'starry') {
    return (
      <svg viewBox="0 0 900 460" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="alb-night-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="65%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#93C5FD" />
          </linearGradient>
        </defs>
        <rect width="900" height="460" fill="url(#alb-night-sky)" />
        {/* Crescent moon */}
        <circle cx="745" cy="95" r="42" fill="#FEF08A" />
        <circle cx="764" cy="84" r="38" fill="#1E40AF" />
        {/* Twinkling stars */}
        <g fill="#FEF9C3">
          <circle cx="110" cy="70" r="4" />
          <circle cx="215" cy="120" r="3" />
          <circle cx="320" cy="58" r="5" />
          <circle cx="440" cy="92" r="3.5" />
          <circle cx="555" cy="60" r="4.5" />
          <circle cx="620" cy="138" r="3" />
          <circle cx="145" cy="182" r="3.5" />
          <circle cx="825" cy="175" r="4" />
          <circle cx="485" cy="155" r="2.8" />
        </g>
        {/* Rolling evening hills */}
        <path d="M0 300 Q260 220 560 295 Q760 345 900 265 L900 460 L0 460 Z" fill="#1D4ED8" opacity="0.45" />
        <path d="M0 335 Q280 285 600 338 Q780 368 900 318 L900 460 L0 460 Z" fill="#065F46" />
        <path d="M0 375 Q300 340 620 385 Q790 408 900 365 L900 460 L0 460 Z" fill="#047857" />
        {/* Cozy lantern camp dot glow */}
        <circle cx="450" cy="340" r="36" fill="#FDE047" opacity="0.22" />
        <path d="M405 352 L450 285 L495 352 Z" fill="#F59E0B" />
        <path d="M432 352 L450 318 L468 352 Z" fill="#FEF3C7" />
      </svg>
    );
  }

  // Default: Sunny Garden
  return (
    <svg viewBox="0 0 900 460" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="alb-garden-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
      </defs>
      <rect width="900" height="460" fill="url(#alb-garden-sky)" />
      {/* Sun */}
      <circle cx="135" cy="96" r="46" fill="#FEF08A" opacity="0.6" />
      <circle cx="135" cy="96" r="30" fill="#FACC15" />
      {/* Clouds */}
      <g fill="#FFFFFF" opacity="0.95">
        <circle cx="430" cy="92" r="24" />
        <circle cx="462" cy="82" r="30" />
        <circle cx="496" cy="94" r="22" />
        <circle cx="720" cy="112" r="22" />
        <circle cx="752" cy="102" r="28" />
        <circle cx="782" cy="114" r="20" />
      </g>
      {/* Hills */}
      <path d="M0 295 Q220 205 470 280 Q710 345 900 245 L900 460 L0 460 Z" fill="#86EFAC" />
      <path d="M0 330 Q290 270 590 328 Q760 362 900 310 L900 460 L0 460 Z" fill="#4ADE80" />
      {/* Sparkling winding stream */}
      <path d="M510 308 Q420 355 495 405 Q555 440 480 460 L605 460 Q645 430 570 385 Q515 352 560 316 Z" fill="#38BDF8" />
      {/* Simple trees */}
      <g>
        <rect x="115" y="295" width="14" height="45" rx="4" fill="#92400E" />
        <circle cx="122" cy="278" r="32" fill="#16A34A" />
        <circle cx="104" cy="285" r="22" fill="#22C55E" />
        <rect x="772" y="285" width="14" height="48" rx="4" fill="#92400E" />
        <circle cx="779" cy="266" r="34" fill="#15803D" />
        <circle cx="800" cy="274" r="22" fill="#22C55E" />
      </g>
      {/* Wildflowers */}
      <g>
        <circle cx="230" cy="395" r="7" fill="#F472B6" />
        <circle cx="230" cy="395" r="3" fill="#FEF08A" />
        <circle cx="315" cy="378" r="6" fill="#FBBF24" />
        <circle cx="315" cy="378" r="2.5" fill="#FFFFFF" />
        <circle cx="695" cy="398" r="7" fill="#A78BFA" />
        <circle cx="695" cy="398" r="3" fill="#FEF08A" />
      </g>
    </svg>
  );
}
