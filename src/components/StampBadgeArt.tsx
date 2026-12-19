interface ColoringStampDef {
  id: string;
  name: string;
  unlockLabel: string;
  accentColor: string;
}

export const COLORING_STAMP_BADGES: ColoringStampDef[] = [
  {
    id: 'stamp-sunbeam-star',
    name: 'Sunbeam Star',
    unlockLabel: 'Starter Stamp',
    accentColor: '#F59E0B',
  },
  {
    id: 'stamp-first-splash',
    name: 'Color Splash',
    unlockLabel: 'Fill 1 section',
    accentColor: '#0EA5E9',
  },
  {
    id: 'stamp-crayon-kid',
    name: 'Crayon Hero',
    unlockLabel: 'Draw with crayon',
    accentColor: '#F97316',
  },
  {
    id: 'stamp-rainbow-pro',
    name: 'Rainbow Pro',
    unlockLabel: 'Use 4+ colors',
    accentColor: '#EC4899',
  },
  {
    id: 'stamp-sparkle-heart',
    name: 'Joyful Heart',
    unlockLabel: 'Color 2 stories',
    accentColor: '#EF4444',
  },
  {
    id: 'stamp-masterpiece',
    name: 'Art Champion',
    unlockLabel: 'Color 4 stories',
    accentColor: '#10B981',
  },
];

interface ColoringAchievementStats {
  totalFills: number;
  totalStrokes: number;
  uniqueColorsOnPage: number;
  coloredStoriesCount: number;
}

export function computeUnlockedColoringStamps(
  stats: ColoringAchievementStats
): Set<string> {
  const unlocked = new Set<string>(['stamp-sunbeam-star']);
  if (stats.totalFills >= 1) unlocked.add('stamp-first-splash');
  if (stats.totalStrokes >= 1) unlocked.add('stamp-crayon-kid');
  if (stats.uniqueColorsOnPage >= 4) unlocked.add('stamp-rainbow-pro');
  if (stats.coloredStoriesCount >= 2) unlocked.add('stamp-sparkle-heart');
  if (stats.coloredStoriesCount >= 4) unlocked.add('stamp-masterpiece');
  return unlocked;
}

interface StampBadgeArtProps {
  stampId: string;
  className?: string;
}

/**
 * Celebratory scalloped ribbon stamp badges that kids can earn and stamp
 * directly onto their finished coloring masterpieces.
 */
export function StampBadgeArt({ stampId, className = 'w-14 h-14' }: StampBadgeArtProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      style={{ filter: 'drop-shadow(0 3px 5px rgba(15, 23, 42, 0.2))' }}
    >
      {/* Crisp white scalloped sticker border */}
      <circle cx="50" cy="50" r="46" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />

      {stampId === 'stamp-sunbeam-star' && (
        <>
          <circle cx="50" cy="50" r="40" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3.5" strokeDasharray="6 4" />
          <polygon
            points="50,15 59,36 82,38 65,53 70,76 50,64 30,76 35,53 18,38 41,36"
            fill="#FBBF24"
            stroke="#D97706"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="43" cy="46" r="2.6" fill="#78350F" />
          <circle cx="57" cy="46" r="2.6" fill="#78350F" />
          <path d="M 43 54 Q 50 60 57 54" stroke="#78350F" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </>
      )}

      {stampId === 'stamp-first-splash' && (
        <>
          <circle cx="50" cy="50" r="40" fill="#E0F2FE" stroke="#0EA5E9" strokeWidth="3.5" strokeDasharray="6 4" />
          <path
            d="M 50 18 C 36 38 26 52 26 63 C 26 76 37 84 50 84 C 63 84 74 76 74 63 C 74 52 64 38 50 18 Z"
            fill="#38BDF8"
            stroke="#0284C7"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M 38 59 C 38 51 43 44 46 39" stroke="#E0F2FE" strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="44" cy="64" r="2.5" fill="#0F172A" />
          <circle cx="56" cy="64" r="2.5" fill="#0F172A" />
          <path d="M 44 71 Q 50 76 56 71" stroke="#0F172A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      )}

      {stampId === 'stamp-crayon-kid' && (
        <>
          <circle cx="50" cy="50" r="40" fill="#FFEDD5" stroke="#F97316" strokeWidth="3.5" strokeDasharray="6 4" />
          <g transform="rotate(-38 50 50)">
            <rect x="39" y="25" width="22" height="46" rx="4" fill="#FB923C" stroke="#C2410C" strokeWidth="3" />
            <polygon points="39,25 50,11 61,25" fill="#FDBA74" stroke="#C2410C" strokeWidth="3" strokeLinejoin="round" />
            <rect x="39" y="34" width="22" height="6" fill="#FEF3C7" />
            <rect x="39" y="56" width="22" height="6" fill="#FEF3C7" />
            <rect x="39" y="71" width="22" height="7" rx="2" fill="#EA580C" stroke="#C2410C" strokeWidth="2.5" />
          </g>
          <circle cx="72" cy="30" r="4" fill="#FACC15" />
          <circle cx="28" cy="70" r="3.5" fill="#38BDF8" />
        </>
      )}

      {stampId === 'stamp-rainbow-pro' && (
        <>
          <circle cx="50" cy="50" r="40" fill="#FCE7F3" stroke="#EC4899" strokeWidth="3.5" strokeDasharray="6 4" />
          <path d="M 18 66 A 32 32 0 0 1 82 66" fill="none" stroke="#EF4444" strokeWidth="7" strokeLinecap="round" />
          <path d="M 25 66 A 25 25 0 0 1 75 66" fill="none" stroke="#FACC15" strokeWidth="7" strokeLinecap="round" />
          <path d="M 32 66 A 18 18 0 0 1 68 66" fill="none" stroke="#22C55E" strokeWidth="7" strokeLinecap="round" />
          <path d="M 39 66 A 11 11 0 0 1 61 66" fill="none" stroke="#38BDF8" strokeWidth="7" strokeLinecap="round" />
          <circle cx="22" cy="68" r="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="78" cy="68" r="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <polygon points="50,17 53,24 60,25 55,30 56,37 50,33 44,37 45,30 40,25 47,24" fill="#F59E0B" />
        </>
      )}

      {stampId === 'stamp-sparkle-heart' && (
        <>
          <circle cx="50" cy="50" r="40" fill="#FEE2E2" stroke="#EF4444" strokeWidth="3.5" strokeDasharray="6 4" />
          <path
            d="M 50 76 C 24 60 22 33 38 28 C 46 25 50 33 50 37 C 50 33 54 25 62 28 C 78 33 76 60 50 76 Z"
            fill="#F43F5E"
            stroke="#BE123C"
            strokeWidth="3"
          />
          <circle cx="42" cy="48" r="2.6" fill="#FFFFFF" />
          <circle cx="58" cy="48" r="2.6" fill="#FFFFFF" />
          <path d="M 43 56 Q 50 62 57 56" stroke="#FFFFFF" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <circle cx="30" cy="24" r="3" fill="#FACC15" />
          <circle cx="72" cy="24" r="3.5" fill="#FBBF24" />
        </>
      )}

      {stampId === 'stamp-masterpiece' && (
        <>
          <circle cx="50" cy="50" r="40" fill="#D1FAE5" stroke="#10B981" strokeWidth="3.5" strokeDasharray="6 4" />
          <path d="M 28 32 L 72 32 L 66 56 Q 50 67 34 56 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="3" strokeLinejoin="round" />
          <path d="M 28 38 C 16 38 16 53 31 53" fill="none" stroke="#D97706" strokeWidth="4" />
          <path d="M 72 38 C 84 38 84 53 69 53" fill="none" stroke="#D97706" strokeWidth="4" />
          <rect x="45" y="61" width="10" height="12" fill="#D97706" />
          <rect x="33" y="72" width="34" height="9" rx="4" fill="#059669" />
          <polygon points="50,38 53,45 60,46 55,50 56,57 50,53 44,57 45,50 40,46 47,45" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
}
