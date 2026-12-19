interface ColoringLineArtProps {
  storyId: string;
  className?: string;
  softHint?: boolean;
  fillOverrides?: Record<string, string>;
  paintBucketActive?: boolean;
  onFillRegion?: (regionId: string) => void;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

/**
 * Handcrafted thick-outline Bible coloring line art for all 8 stories.
 * Supports both crisp black-and-white printing AND interactive tap-to-fill coloring.
 */
export function ColoringLineArt({
  storyId,
  className = 'w-full h-full',
  softHint = false,
  fillOverrides = {},
  paintBucketActive = false,
  onFillRegion,
  svgRef,
}: ColoringLineArtProps) {
  const stroke = '#1E293B';

  const getFill = (regionId: string, hintColor: string) => {
    if (fillOverrides[regionId]) return fillOverrides[regionId];
    return softHint ? hintColor : '#FFFFFF';
  };

  const regionProps = (regionId: string, hintColor: string) => ({
    fill: getFill(regionId, hintColor),
    'data-region-id': regionId,
    onClick:
      paintBucketActive && onFillRegion
        ? (e: React.MouseEvent) => {
            e.stopPropagation();
            onFillRegion(regionId);
          }
        : undefined,
    style: paintBucketActive && onFillRegion ? { cursor: 'pointer' as const } : undefined,
  });

  const skyBgFill = getFill(`${storyId}-sky`, '#FFFFFF');

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 800 500"
      className={className}
      role="img"
      aria-label={`Coloring page illustration for ${storyId}`}
      style={{ backgroundColor: '#FFFFFF' }}
    >
      <rect
        width="800"
        height="500"
        fill={skyBgFill}
        data-region-id={`${storyId}-sky`}
        onClick={
          paintBucketActive && onFillRegion
            ? () => onFillRegion(`${storyId}-sky`)
            : undefined
        }
        style={paintBucketActive && onFillRegion ? { cursor: 'pointer' } : undefined}
      />

      {storyId === 'creation' && (
        <g stroke={stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          {/* Smiling sun with rays */}
          <circle cx="400" cy="145" r="68" {...regionProps('creation-sun', '#FEF3C7')} />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 400 + Math.cos(rad) * 86;
            const y1 = 145 + Math.sin(rad) * 86;
            const x2 = 400 + Math.cos(rad) * 116;
            const y2 = 145 + Math.sin(rad) * 116;
            return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
          <circle cx="378" cy="138" r="5" fill={stroke} pointerEvents="none" />
          <circle cx="422" cy="138" r="5" fill={stroke} pointerEvents="none" />
          <path d="M 378 164 Q 400 182 422 164" fill="none" pointerEvents="none" />

          {/* Fluffy clouds */}
          <path
            d="M 105 160 A 30 30 0 0 1 150 130 A 36 36 0 0 1 215 135 A 28 28 0 0 1 235 170 L 115 170 A 25 25 0 0 1 105 160 Z"
            {...regionProps('creation-cloud-l', '#F0F9FF')}
          />
          <path
            d="M 565 160 A 30 30 0 0 1 610 130 A 36 36 0 0 1 675 135 A 28 28 0 0 1 695 170 L 575 170 A 25 25 0 0 1 565 160 Z"
            {...regionProps('creation-cloud-r', '#F0F9FF')}
          />

          {/* Rolling hills */}
          <path
            d="M 0 345 Q 200 220 420 335 Q 620 240 800 320 L 800 500 L 0 500 Z"
            {...regionProps('creation-hill-back', '#DCFCE7')}
          />
          <path
            d="M 0 385 Q 240 310 520 395 Q 680 350 800 380 L 800 500 L 0 500 Z"
            {...regionProps('creation-hill-front', '#BBF7D0')}
          />

          {/* Winding sparkling stream */}
          <path
            d="M 410 340 Q 330 395 430 445 Q 480 475 420 500 L 545 500 Q 575 462 490 422 Q 430 392 465 340 Z"
            {...regionProps('creation-stream', '#E0F2FE')}
          />

          {/* Apple tree */}
          <rect x="128" y="295" width="28" height="90" rx="8" {...regionProps('creation-trunk', '#FDE68A')} />
          <circle cx="142" cy="260" r="66" {...regionProps('creation-canopy', '#D1FAE5')} />
          <circle cx="115" cy="248" r="10" {...regionProps('creation-apple-1', '#FECACA')} />
          <circle cx="164" cy="272" r="10" {...regionProps('creation-apple-2', '#FECACA')} />
          <circle cx="148" cy="228" r="9" {...regionProps('creation-apple-3', '#FECACA')} />

          {/* Big happy flowers */}
          {[
            { id: 'f1', cx: 245, cy: 418, c: '#FCE7F3' },
            { id: 'f2', cx: 635, cy: 412, c: '#FEF08A' },
            { id: 'f3', cx: 705, cy: 432, c: '#E0E7FF' },
          ].map((fl) => (
            <g key={fl.id}>
              <line x1={fl.cx} y1={fl.cy} x2={fl.cx} y2={fl.cy + 50} />
              {[0, 72, 144, 216, 288].map((a) => {
                const r = (a * Math.PI) / 180;
                return (
                  <circle
                    key={a}
                    cx={fl.cx + Math.cos(r) * 18}
                    cy={fl.cy + Math.sin(r) * 18}
                    r="11"
                    {...regionProps(`creation-${fl.id}-petals`, fl.c)}
                  />
                );
              })}
              <circle cx={fl.cx} cy={fl.cy} r="10" {...regionProps(`creation-${fl.id}-center`, '#FDE68A')} />
            </g>
          ))}

          {/* Singing bluebirds */}
          <g transform="translate(615, 252)">
            <ellipse cx="0" cy="0" rx="28" ry="18" {...regionProps('creation-bird-body', '#BAE6FD')} />
            <circle cx="-18" cy="-10" r="12" {...regionProps('creation-bird-head', '#BAE6FD')} />
            <polygon points="-29,-11 -44,-7 -29,-3" {...regionProps('creation-bird-beak', '#FDE68A')} />
            <circle cx="-21" cy="-12" r="2.5" fill={stroke} pointerEvents="none" />
            <path d="M 8 -4 Q 24 -22 36 -4" fill="none" pointerEvents="none" />
          </g>
        </g>
      )}

      {storyId === 'noahs-ark' && (
        <g stroke={stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          {/* Big rainbow arch */}
          <path d="M 110 340 A 290 255 0 0 1 690 340" fill="none" strokeWidth="18" stroke={stroke} />
          <path
            d="M 110 340 A 290 255 0 0 1 690 340"
            fill="none"
            strokeWidth="12"
            stroke={getFill('noah-rainbow-1', '#FECACA')}
            onClick={paintBucketActive && onFillRegion ? (e) => { e.stopPropagation(); onFillRegion('noah-rainbow-1'); } : undefined}
            style={paintBucketActive && onFillRegion ? { cursor: 'pointer' } : undefined}
          />
          <path d="M 136 340 A 264 230 0 0 1 664 340" fill="none" strokeWidth="18" stroke={stroke} />
          <path
            d="M 136 340 A 264 230 0 0 1 664 340"
            fill="none"
            strokeWidth="12"
            stroke={getFill('noah-rainbow-2', '#FDE68A')}
            onClick={paintBucketActive && onFillRegion ? (e) => { e.stopPropagation(); onFillRegion('noah-rainbow-2'); } : undefined}
            style={paintBucketActive && onFillRegion ? { cursor: 'pointer' } : undefined}
          />
          <path d="M 162 340 A 238 205 0 0 1 638 340" fill="none" strokeWidth="18" stroke={stroke} />
          <path
            d="M 162 340 A 238 205 0 0 1 638 340"
            fill="none"
            strokeWidth="12"
            stroke={getFill('noah-rainbow-3', '#BBF7D0')}
            onClick={paintBucketActive && onFillRegion ? (e) => { e.stopPropagation(); onFillRegion('noah-rainbow-3'); } : undefined}
            style={paintBucketActive && onFillRegion ? { cursor: 'pointer' } : undefined}
          />
          <path d="M 188 340 A 212 180 0 0 1 612 340" fill="none" strokeWidth="18" stroke={stroke} />
          <path
            d="M 188 340 A 212 180 0 0 1 612 340"
            fill="none"
            strokeWidth="12"
            stroke={getFill('noah-rainbow-4', '#BAE6FD')}
            onClick={paintBucketActive && onFillRegion ? (e) => { e.stopPropagation(); onFillRegion('noah-rainbow-4'); } : undefined}
            style={paintBucketActive && onFillRegion ? { cursor: 'pointer' } : undefined}
          />

          {/* Wooden Ark */}
          <path d="M 190 295 L 610 295 L 555 398 L 245 398 Z" {...regionProps('noah-hull', '#FDE68A')} />
          <rect x="260" y="218" width="280" height="78" rx="8" {...regionProps('noah-cabin', '#FEF3C7')} />
          <polygon points="236,222 400,162 564,222" {...regionProps('noah-roof', '#FCD34D')} />
          {/* Ark plank lines */}
          <line x1="210" y1="332" x2="590" y2="332" pointerEvents="none" />
          <line x1="226" y1="366" x2="574" y2="366" pointerEvents="none" />
          {/* Cozy windows */}
          <rect x="298" y="240" width="44" height="36" rx="6" {...regionProps('noah-win-1', '#FFFFFF')} />
          <rect x="378" y="240" width="44" height="36" rx="6" {...regionProps('noah-win-2', '#FFFFFF')} />
          <rect x="458" y="240" width="44" height="36" rx="6" {...regionProps('noah-win-3', '#FFFFFF')} />

          {/* Giraffe head peeking out */}
          <rect x="308" y="196" width="16" height="44" {...regionProps('noah-giraffe', '#FEF08A')} />
          <circle cx="316" cy="192" r="14" {...regionProps('noah-giraffe', '#FEF08A')} />
          <circle cx="311" cy="190" r="2" fill={stroke} pointerEvents="none" />

          {/* White dove flying above */}
          <g transform="translate(650, 128)">
            <path d="M -32 8 Q -10 -22 24 -8 Q 42 -2 48 -10 Q 34 22 4 24 Q -20 26 -32 8 Z" {...regionProps('noah-dove', '#FFFFFF')} />
            <path d="M -8 -6 Q -34 -48 -58 -24 Q -28 -14 -8 -6 Z" {...regionProps('noah-dove-wing', '#F8FAFC')} />
            <circle cx="28" cy="-2" r="3" fill={stroke} pointerEvents="none" />
            <polygon points="44,-1 56,3 44,7" {...regionProps('noah-dove-beak', '#FDE68A')} />
          </g>

          {/* Sparkling ocean waves */}
          <path
            d="M 0 390 Q 100 355 200 390 T 400 390 T 600 390 T 800 390 L 800 500 L 0 500 Z"
            {...regionProps('noah-ocean', '#E0F2FE')}
          />
          <path d="M 0 436 Q 100 408 200 436 T 400 436 T 600 436 T 800 436" fill="none" pointerEvents="none" />
        </g>
      )}

      {storyId === 'david-goliath' && (
        <g stroke={stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="670" cy="95" r="50" {...regionProps('david-sun', '#FEF3C7')} />
          <path d="M 0 330 Q 220 230 460 330 Q 650 250 800 315 L 800 500 L 0 500 Z" {...regionProps('david-hill', '#DCFCE7')} />
          <path d="M 330 335 Q 290 405 375 450 Q 410 475 350 500 L 470 500 Q 505 460 440 420 Q 380 390 415 335 Z" {...regionProps('david-brook', '#E0F2FE')} />

          {/* David's harp */}
          <g transform="translate(175, 195)">
            <path d="M -42 95 C -68 20 -44 -58 18 -64 C 48 -68 70 -44 74 -14 L 50 -2 C 44 -26 28 -36 12 -32 C -18 -26 -24 22 -8 72 L 50 72 L 50 96 L -42 96 Z" {...regionProps('david-harp', '#FDE68A')} />
            <rect x="40" y="-26" width="22" height="122" rx="8" {...regionProps('david-harp-post', '#FCD34D')} />
            <line x1="-10" y1="-22" x2="-10" y2="72" pointerEvents="none" />
            <line x1="8" y1="-28" x2="8" y2="72" pointerEvents="none" />
            <line x1="26" y1="-24" x2="26" y2="72" pointerEvents="none" />
          </g>

          {/* Five smooth river stones */}
          {[
            { cx: 345, cy: 405, rx: 24, ry: 17 },
            { cx: 402, cy: 382, rx: 22, ry: 16 },
            { cx: 452, cy: 416, rx: 26, ry: 18 },
            { cx: 392, cy: 446, rx: 25, ry: 17 },
            { cx: 468, cy: 465, rx: 21, ry: 15 },
          ].map((st, idx) => (
            <ellipse key={idx} cx={st.cx} cy={st.cy} rx={st.rx} ry={st.ry} {...regionProps(`david-stone-${idx}`, '#E2E8F0')} />
          ))}

          {/* Two fluffy sheep */}
          {[
            { cx: 590, cy: 350, sc: 1.05, id: 'sheep-1' },
            { cx: 695, cy: 395, sc: 0.9, id: 'sheep-2' },
          ].map((sh) => (
            <g key={sh.id} transform={`translate(${sh.cx}, ${sh.cy}) scale(${sh.sc})`}>
              <rect x="-26" y="16" width="10" height="32" rx="4" {...regionProps(`david-${sh.id}-legs`, '#FFFFFF')} />
              <rect x="14" y="16" width="10" height="32" rx="4" {...regionProps(`david-${sh.id}-legs`, '#FFFFFF')} />
              <circle cx="-26" cy="4" r="22" {...regionProps(`david-${sh.id}-wool`, '#FFFFFF')} />
              <circle cx="0" cy="-10" r="26" {...regionProps(`david-${sh.id}-wool`, '#FFFFFF')} />
              <circle cx="26" cy="4" r="22" {...regionProps(`david-${sh.id}-wool`, '#FFFFFF')} />
              <circle cx="0" cy="14" r="24" {...regionProps(`david-${sh.id}-wool`, '#FFFFFF')} />
              <ellipse cx="-40" cy="-4" rx="18" ry="14" {...regionProps(`david-${sh.id}-face`, '#FEF3C7')} />
              <circle cx="-46" cy="-7" r="2.8" fill={stroke} pointerEvents="none" />
              <path d="M -46 2 Q -40 7 -34 2" fill="none" pointerEvents="none" />
            </g>
          ))}
        </g>
      )}

      {storyId === 'daniel-lions' && (
        <g stroke={stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 0 0 L 800 0 L 800 500 L 0 500 Z" {...regionProps('daniel-wall', '#E2E8F0')} />
          <path d="M 105 460 C 105 140 245 75 400 75 C 555 75 695 140 695 460 Z" {...regionProps('daniel-arch', '#FFFBEB')} />

          {/* Night sky crescent */}
          <circle cx="400" cy="168" r="34" {...regionProps('daniel-moon', '#FEF08A')} />
          <circle cx="416" cy="158" r="29" fill={getFill('daniel-arch', '#FFFBEB')} stroke="none" pointerEvents="none" />
          <path d="M 390 135 A 34 34 0 1 0 432 178" fill="none" stroke={stroke} strokeWidth="4" pointerEvents="none" />

          {/* Ground */}
          <path d="M 105 415 L 695 415 L 695 460 L 105 460 Z" {...regionProps('daniel-ground', '#FDE68A')} />

          {/* Big Sleepy Friendly Lion */}
          <g transform="translate(290, 345)">
            <circle cx="0" cy="0" r="82" {...regionProps('daniel-lion1-mane', '#FCD34D')} />
            <circle cx="-54" cy="-56" r="22" {...regionProps('daniel-lion1-face', '#FEF3C7')} />
            <circle cx="54" cy="-56" r="22" {...regionProps('daniel-lion1-face', '#FEF3C7')} />
            <circle cx="0" cy="4" r="56" {...regionProps('daniel-lion1-face', '#FEF3C7')} />
            <path d="M -30 -4 Q -18 -18 -6 -4" fill="none" pointerEvents="none" />
            <path d="M 6 -4 Q 18 -18 30 -4" fill="none" pointerEvents="none" />
            <polygon points="0,12 -10,24 10,24" {...regionProps('daniel-lion1-nose', '#92400E')} />
            <path d="M -18 34 Q 0 46 18 34" fill="none" pointerEvents="none" />
            <line x1="-26" y1="22" x2="-50" y2="18" pointerEvents="none" />
            <line x1="26" y1="22" x2="50" y2="18" pointerEvents="none" />
          </g>

          {/* Second sleepy lion cub */}
          <g transform="translate(530, 368) scale(0.76)">
            <circle cx="0" cy="0" r="76" {...regionProps('daniel-lion2-mane', '#FCD34D')} />
            <circle cx="-48" cy="-50" r="20" {...regionProps('daniel-lion2-face', '#FEF3C7')} />
            <circle cx="48" cy="-50" r="20" {...regionProps('daniel-lion2-face', '#FEF3C7')} />
            <circle cx="0" cy="4" r="52" {...regionProps('daniel-lion2-face', '#FEF3C7')} />
            <path d="M -26 -2 Q -15 -14 -4 -2" fill="none" pointerEvents="none" />
            <path d="M 4 -2 Q 15 -14 26 -2" fill="none" pointerEvents="none" />
            <polygon points="0,10 -9,22 9,22" {...regionProps('daniel-lion2-nose', '#92400E')} />
            <path d="M -14 32 Q 0 42 14 32" fill="none" pointerEvents="none" />
          </g>

          {/* Floating heart */}
          <path d="M 400 246 C 388 228 362 232 370 254 C 378 268 400 282 400 282 C 400 282 422 268 430 254 C 438 232 412 228 400 246 Z" {...regionProps('daniel-heart', '#FCE7F3')} />
        </g>
      )}

      {storyId === 'jonah-big-fish' && (
        <g stroke={stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="135" cy="95" r="46" {...regionProps('jonah-sun', '#FEF3C7')} />
          <path d="M 540 120 A 28 28 0 0 1 585 92 A 34 34 0 0 1 645 96 A 26 26 0 0 1 665 128 L 550 128 Z" {...regionProps('jonah-cloud', '#F0F9FF')} />

          {/* Big joyful smiling whale/fish */}
          <path
            d="M 180 278 C 180 185 330 148 455 182 C 515 198 560 228 595 256 L 680 188 Q 660 265 685 332 L 592 292 C 538 352 360 375 235 340 C 195 328 180 306 180 278 Z"
            {...regionProps('jonah-fish-body', '#BAE6FD')}
          />
          <path d="M 218 328 C 320 356 468 345 552 308 C 460 312 310 308 218 328 Z" {...regionProps('jonah-fish-belly', '#FFFFFF')} />
          <path d="M 380 166 C 370 112 332 95 305 112" fill="none" pointerEvents="none" />
          <path d="M 386 166 C 396 108 438 92 468 112" fill="none" pointerEvents="none" />
          <circle cx="298" cy="126" r="7" {...regionProps('jonah-drop-1', '#E0F2FE')} />
          <circle cx="476" cy="126" r="7" {...regionProps('jonah-drop-2', '#E0F2FE')} />

          <circle cx="268" cy="250" r="10" fill={stroke} pointerEvents="none" />
          <circle cx="264" cy="246" r="3" fill="#FFFFFF" stroke="none" pointerEvents="none" />
          <path d="M 206 292 Q 252 322 310 296" fill="none" pointerEvents="none" />

          <path d="M 392 292 Q 422 346 472 320 Q 436 296 392 292 Z" {...regionProps('jonah-fin', '#7DD3FC')} />

          <circle cx="128" cy="222" r="14" {...regionProps('jonah-bubble-1', '#E0F2FE')} />
          <circle cx="152" cy="182" r="10" {...regionProps('jonah-bubble-2', '#E0F2FE')} />
          <circle cx="715" cy="242" r="12" {...regionProps('jonah-bubble-3', '#E0F2FE')} />

          <path d="M 0 388 Q 100 350 200 388 T 400 388 T 600 388 T 800 388 L 800 500 L 0 500 Z" {...regionProps('jonah-waves', '#E0F2FE')} />
          <path d="M 0 442 Q 100 412 200 442 T 400 442 T 600 442 T 800 442" fill="none" pointerEvents="none" />
        </g>
      )}

      {storyId === 'good-samaritan' && (
        <g stroke={stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="655" cy="98" r="48" {...regionProps('sam-sun', '#FEF3C7')} />
          <path d="M 0 290 Q 250 220 500 285 Q 680 250 800 278 L 800 500 L 0 500 Z" {...regionProps('sam-hill', '#DCFCE7')} />
          <path d="M 280 500 Q 340 370 430 282 L 505 282 Q 450 375 560 500 Z" {...regionProps('sam-road', '#FEF3C7')} />

          <path
            d="M 400 185 C 362 115 245 128 272 224 C 296 298 400 352 400 352 C 400 352 504 298 528 224 C 555 128 438 115 400 185 Z"
            {...regionProps('sam-heart', '#FCE7F3')}
          />
          <circle cx="362" cy="215" r="7" fill={stroke} pointerEvents="none" />
          <circle cx="438" cy="215" r="7" fill={stroke} pointerEvents="none" />
          <path d="M 366 254 Q 400 282 434 254" fill="none" pointerEvents="none" />

          <rect x="115" y="290" width="22" height="78" rx="6" {...regionProps('sam-trunk-l', '#FDE68A')} />
          <circle cx="126" cy="260" r="52" {...regionProps('sam-tree-l', '#BBF7D0')} />
          <rect x="660" y="302" width="22" height="74" rx="6" {...regionProps('sam-trunk-r', '#FDE68A')} />
          <circle cx="671" cy="272" r="48" {...regionProps('sam-tree-r', '#BBF7D0')} />

          {[220, 600].map((dx, i) => (
            <g key={dx} transform={`translate(${dx}, 418)`}>
              <circle cx="0" cy="-16" r="10" {...regionProps(`sam-daisy-${i}`, '#FFFFFF')} />
              <circle cx="16" cy="0" r="10" {...regionProps(`sam-daisy-${i}`, '#FFFFFF')} />
              <circle cx="0" cy="16" r="10" {...regionProps(`sam-daisy-${i}`, '#FFFFFF')} />
              <circle cx="-16" cy="0" r="10" {...regionProps(`sam-daisy-${i}`, '#FFFFFF')} />
              <circle cx="0" cy="0" r="10" {...regionProps(`sam-daisy-c-${i}`, '#FDE68A')} />
            </g>
          ))}
        </g>
      )}

      {storyId === 'jesus-calms-storm' && (
        <g stroke={stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="400" cy="115" r="54" {...regionProps('storm-sun', '#FEF3C7')} />
          {[160, 190, 220, 320, 350, 380].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={400 + Math.cos(rad) * 70}
                y1={115 + Math.sin(rad) * 70}
                x2={400 + Math.cos(rad) * 112}
                y2={115 + Math.sin(rad) * 112}
              />
            );
          })}

          <path d="M 105 152 A 28 28 0 0 1 150 124 A 34 34 0 0 1 210 128 A 26 26 0 0 1 230 160 L 115 160 Z" {...regionProps('storm-cloud-l', '#F0F9FF')} />
          <path d="M 565 152 A 28 28 0 0 1 610 124 A 34 34 0 0 1 670 128 A 26 26 0 0 1 690 160 L 575 160 Z" {...regionProps('storm-cloud-r', '#F0F9FF')} />

          <line x1="400" y1="180" x2="400" y2="335" strokeWidth="8" />
          <path d="M 400 186 L 520 318 L 400 318 Z" {...regionProps('storm-sail-r', '#FFFFFF')} />
          <path d="M 390 212 L 302 318 L 390 318 Z" {...regionProps('storm-sail-l', '#FEF3C7')} />
          <path d="M 248 332 L 552 332 L 500 402 L 300 402 Z" {...regionProps('storm-hull', '#FDE68A')} />
          <line x1="274" y1="366" x2="526" y2="366" pointerEvents="none" />

          <polygon points="400,180 448,194 400,208" {...regionProps('storm-flag', '#BAE6FD')} />

          <path d="M 0 398 Q 100 374 200 398 T 400 398 T 600 398 T 800 398 L 800 500 L 0 500 Z" {...regionProps('storm-waves', '#E0F2FE')} />
          <path d="M 0 448 Q 100 426 200 448 T 400 448 T 600 448 T 800 448" fill="none" pointerEvents="none" />
        </g>
      )}

      {storyId === 'jesus-loves-children' && (
        <g stroke={stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 225 130 C 206 96 164 106 174 140 C 184 166 225 188 225 188 C 225 188 266 166 276 140 C 286 106 244 96 225 130 Z" {...regionProps('kids-cloud-l', '#F0F9FF')} />
          <path d="M 595 118 C 578 88 540 96 550 128 C 558 152 595 170 595 170 C 595 170 632 152 640 128 C 650 96 612 88 595 118 Z" {...regionProps('kids-cloud-r', '#F0F9FF')} />

          <circle cx="400" cy="128" r="52" {...regionProps('kids-sun', '#FEF3C7')} />

          <path d="M 0 325 Q 240 250 480 322 Q 660 278 800 315 L 800 500 L 0 500 Z" {...regionProps('kids-meadow', '#DCFCE7')} />

          {[
            { id: 'kf1', cx: 185, cy: 360, c: '#FCE7F3', s: 1.0 },
            { id: 'kf2', cx: 400, cy: 332, c: '#FEF08A', s: 1.25 },
            { id: 'kf3', cx: 615, cy: 362, c: '#E0E7FF', s: 1.0 },
          ].map((fl) => (
            <g key={fl.id} transform={`translate(${fl.cx}, ${fl.cy}) scale(${fl.s})`}>
              <line x1="0" y1="0" x2="0" y2="95" />
              {[0, 60, 120, 180, 240, 300].map((a) => {
                const r = (a * Math.PI) / 180;
                return (
                  <circle
                    key={a}
                    cx={Math.cos(r) * 28}
                    cy={Math.sin(r) * 28}
                    r="16"
                    {...regionProps(`kids-${fl.id}-petals`, fl.c)}
                  />
                );
              })}
              <circle cx="0" cy="0" r="18" {...regionProps(`kids-${fl.id}-center`, '#FDE68A')} />
              <circle cx="-6" cy="-4" r="2.5" fill={stroke} pointerEvents="none" />
              <circle cx="6" cy="-4" r="2.5" fill={stroke} pointerEvents="none" />
              <path d="M -6 5 Q 0 11 6 5" fill="none" strokeWidth="3.5" pointerEvents="none" />
            </g>
          ))}

          <g transform="translate(300, 232)">
            <ellipse cx="-14" cy="-8" rx="16" ry="11" {...regionProps('kids-wing-top', '#FDE68A')} transform="rotate(-22 -14 -8)" />
            <ellipse cx="14" cy="-8" rx="16" ry="11" {...regionProps('kids-wing-top', '#FDE68A')} transform="rotate(22 14 -8)" />
            <ellipse cx="-11" cy="10" rx="12" ry="8" {...regionProps('kids-wing-bot', '#FCE7F3')} transform="rotate(18 -11 10)" />
            <ellipse cx="11" cy="10" rx="12" ry="8" {...regionProps('kids-wing-bot', '#FCE7F3')} transform="rotate(-18 11 10)" />
            <line x1="0" y1="-16" x2="0" y2="18" strokeWidth="4" pointerEvents="none" />
          </g>
        </g>
      )}

      {storyId === 'josephs-coat' && (
        <g stroke={stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="645" cy="108" r="52" {...regionProps('joseph-sun', '#FEF3C7')} />
          <path d="M 0 335 Q 240 270 500 330 Q 670 295 800 325 L 800 500 L 0 500 Z" {...regionProps('joseph-field', '#FEF08A')} />
          {/* Striped Coat of Many Colors */}
          <path d="M 310 130 L 220 215 L 260 275 L 308 232 L 308 425 L 492 425 L 492 232 L 540 275 L 580 215 L 490 130 L 445 108 L 400 145 L 355 108 Z" {...regionProps('joseph-coat-base', '#BAE6FD')} />
          <rect x="312" y="210" width="176" height="42" {...regionProps('joseph-stripe-1', '#FDE047')} />
          <rect x="312" y="252" width="176" height="42" {...regionProps('joseph-stripe-2', '#86EFAC')} />
          <rect x="312" y="294" width="176" height="42" {...regionProps('joseph-stripe-3', '#FDBA74')} />
          <rect x="312" y="336" width="176" height="42" {...regionProps('joseph-stripe-4', '#E9D5FF')} />
          <rect x="312" y="378" width="176" height="44" {...regionProps('joseph-stripe-5', '#FCE7F3')} />
          <line x1="400" y1="145" x2="400" y2="425" strokeWidth="6" pointerEvents="none" />
          {/* Simple palm trees */}
          <path d="M 118 335 Q 112 270 100 220" fill="none" strokeWidth="9" />
          <ellipse cx="75" cy="212" rx="34" ry="12" transform="rotate(-18 75 212)" {...regionProps('joseph-palm-l', '#BBF7D0')} />
          <ellipse cx="132" cy="214" rx="34" ry="12" transform="rotate(18 132 214)" {...regionProps('joseph-palm-r', '#BBF7D0')} />
        </g>
      )}

      {storyId === 'baby-jesus' && (
        <g stroke={stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          {/* Glowing big Bethlehem star */}
          <polygon points="400,40 422,110 492,130 422,150 400,220 378,150 308,130 378,110" {...regionProps('bj-star', '#FEF08A')} />
          <polygon points="185,110 194,132 218,138 194,144 185,166 176,144 152,138 176,132" {...regionProps('bj-mini-l', '#FEF9C3')} />
          <polygon points="620,100 629,122 653,128 629,134 620,156 611,134 587,128 611,122" {...regionProps('bj-mini-r', '#FEF9C3')} />
          {/* Cozy wooden stable */}
          <path d="M 190 295 L 400 195 L 610 295" fill="none" strokeWidth="10" />
          <rect x="225" y="295" width="22" height="140" {...regionProps('bj-post-l', '#FDE68A')} />
          <rect x="553" y="295" width="22" height="140" {...regionProps('bj-post-r', '#FDE68A')} />
          <path d="M 0 420 Q 240 390 500 420 Q 670 400 800 418 L 800 500 L 0 500 Z" {...regionProps('bj-ground', '#DCFCE7')} />
          {/* Wooden manger & swaddled baby */}
          <path d="M 305 362 L 495 362 L 465 426 L 335 426 Z" {...regionProps('bj-manger', '#FDBA74')} />
          <path d="M 318 362 Q 400 315 482 362 Z" {...regionProps('bj-hay', '#FEF08A')} />
          <circle cx="400" cy="340" r="24" {...regionProps('bj-halo', '#FFFFFF')} />
          <path d="M 388 338 Q 393 333 397 338 M 403 338 Q 407 333 412 338" fill="none" strokeWidth="3" pointerEvents="none" />
          <path d="M 392 349 Q 400 356 408 349" fill="none" strokeWidth="3" pointerEvents="none" />
        </g>
      )}

      {storyId === 'lost-sheep' && (
        <g stroke={stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="155" cy="115" r="48" {...regionProps('sheep-sun', '#FEF3C7')} />
          <path d="M 555 142 A 28 28 0 0 1 602 115 A 34 34 0 0 1 666 122 A 24 24 0 0 1 686 154 L 566 154 Z" {...regionProps('sheep-cloud', '#F0F9FF')} />
          <path d="M 0 340 Q 240 260 500 335 Q 670 295 800 330 L 800 500 L 0 500 Z" {...regionProps('sheep-hill', '#DCFCE7')} />
          {/* Big happy fluffy lamb */}
          <rect x="330" y="348" width="24" height="68" rx="8" {...regionProps('sheep-leg1', '#FDE68A')} />
          <rect x="380" y="352" width="24" height="64" rx="8" {...regionProps('sheep-leg2', '#FDE68A')} />
          <rect x="440" y="352" width="24" height="64" rx="8" {...regionProps('sheep-leg3', '#FDE68A')} />
          <rect x="485" y="346" width="24" height="70" rx="8" {...regionProps('sheep-leg4', '#FDE68A')} />
          <ellipse cx="420" cy="300" rx="115" ry="72" {...regionProps('sheep-wool', '#FFFFFF')} />
          <ellipse cx="290" cy="272" rx="44" ry="38" {...regionProps('sheep-face', '#FEF3C7')} />
          <ellipse cx="242" cy="260" rx="22" ry="12" transform="rotate(-24 242 260)" {...regionProps('sheep-ear-l', '#FCE7F3')} />
          <ellipse cx="338" cy="256" rx="22" ry="12" transform="rotate(24 338 256)" {...regionProps('sheep-ear-r', '#FCE7F3')} />
          <circle cx="276" cy="266" r="5" fill={stroke} pointerEvents="none" />
          <circle cx="304" cy="266" r="5" fill={stroke} pointerEvents="none" />
          <path d="M 278 286 Q 290 296 302 286" fill="none" strokeWidth="3.5" pointerEvents="none" />
          <circle cx="215" cy="405" r="18" {...regionProps('sheep-flower-1', '#FCE7F3')} />
          <circle cx="620" cy="398" r="20" {...regionProps('sheep-flower-2', '#FEF08A')} />
        </g>
      )}

      {storyId === 'loaves-and-fish' && (
        <g stroke={stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="660" cy="100" r="46" {...regionProps('lf-sun', '#FEF3C7')} />
          <path d="M 0 325 Q 240 270 500 325 Q 670 290 800 315 L 800 500 L 0 500 Z" {...regionProps('lf-hill', '#DCFCE7')} />
          {/* Two smiling fish peeking from basket */}
          <ellipse cx="470" cy="200" rx="68" ry="28" transform="rotate(-30 470 200)" {...regionProps('lf-fish-1', '#BAE6FD')} />
          <ellipse cx="345" cy="195" rx="64" ry="26" transform="rotate(-55 345 195)" {...regionProps('lf-fish-2', '#99F6E4')} />
          {/* Five golden round bread loaves */}
          <ellipse cx="290" cy="268" rx="62" ry="34" {...regionProps('lf-loaf-1', '#FDE68A')} />
          <ellipse cx="395" cy="255" rx="68" ry="36" {...regionProps('lf-loaf-2', '#FCD34D')} />
          <ellipse cx="505" cy="268" rx="62" ry="34" {...regionProps('lf-loaf-3', '#FDE68A')} />
          {/* Big woven picnic basket */}
          <path d="M 210 282 L 590 282 L 538 428 L 262 428 Z" {...regionProps('lf-basket', '#FDBA74')} />
          <line x1="226" y1="330" x2="574" y2="330" pointerEvents="none" />
          <line x1="242" y1="378" x2="558" y2="378" pointerEvents="none" />
          <line x1="315" y1="282" x2="330" y2="428" pointerEvents="none" />
          <line x1="400" y1="282" x2="400" y2="428" pointerEvents="none" />
          <line x1="485" y1="282" x2="470" y2="428" pointerEvents="none" />
        </g>
      )}
    </svg>
  );
}
