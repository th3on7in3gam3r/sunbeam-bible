import { BibleStory } from '../types/bible';
import { StoryArtwork } from './StoryArtwork';
import storyCreationBlueSkiesSplashingSeasImage from '../assets/images/story-creation-blue-skies-splashing-seas.webp';

interface StorySceneArtProps {
  story: BibleStory;
  pageIndex: number;
  className?: string;
}

function Cloud({ cx, cy, scale = 1 }: { cx: number; cy: number; scale?: number }) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`} fill="#FFFFFF" opacity="0.93">
      <ellipse cx="0" cy="10" rx="54" ry="20" />
      <circle cx="-26" cy="0" r="20" />
      <circle cx="8" cy="-8" r="25" />
      <circle cx="32" cy="4" r="16" />
    </g>
  );
}

function StarTwinkle({ x, y, r = 10, delay = 0 }: { x: number; y: number; r?: number; delay?: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        d={`M 0 ${-r} L ${r * 0.28} ${-r * 0.28} L ${r} 0 L ${r * 0.28} ${r * 0.28} L 0 ${r} L ${-r * 0.28} ${r * 0.28} L ${-r} 0 L ${-r * 0.28} ${-r * 0.28} Z`}
        fill="#FEF08A"
        className="animate-twinkle"
        style={{ animationDelay: `${delay}s` }}
      />
    </g>
  );
}

function SceneCreationPage({ pageIndex }: { pageIndex: number }) {
  if (pageIndex === 1) {
    // Dedicated watercolor illustration for the second Creation page.
    return (
      <img
        src={storyCreationBlueSkiesSplashingSeasImage}
        alt="Fluffy white clouds in a bright blue sky, green coastal hills, and sparkling turquoise waves rolling onto a golden shore"
        className="w-full h-full object-cover"
        draggable={false}
      />
    );
  }
  if (pageIndex === 2) {
    // Sun, moon, stars, flowers
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Golden sun, glowing crescent moon, twinkling stars, and bright meadow flowers">
        <defs>
          <linearGradient id="c3sky" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="48%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#312E81" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#c3sky)" />
        {/* Sun */}
        <circle cx="180" cy="145" r="82" fill="#FEF08A" opacity="0.45" />
        <circle cx="180" cy="145" r="52" fill="#FACC15" />
        {/* Crescent Moon */}
        <circle cx="620" cy="128" r="46" fill="#FEF08A" />
        <circle cx="640" cy="118" r="40" fill="#3730A3" />
        <StarTwinkle x={525} y={82} r={14} delay={0} />
        <StarTwinkle x={708} y={96} r={11} delay={0.5} />
        <StarTwinkle x={680} y={196} r={12} delay={1.0} />
        <StarTwinkle x={545} y={180} r={9} delay={1.3} />
        {/* Rolling Hills + Trees */}
        <path d="M 0 305 Q 200 245 420 308 T 800 295 L 800 450 L 0 450 Z" fill="#22C55E" />
        <path d="M 0 345 Q 240 295 520 342 T 800 330 L 800 450 L 0 450 Z" fill="#16A34A" />
        <g>
          <rect x="122" y="255" width="16" height="58" rx="6" fill="#92400E" />
          <circle cx="130" cy="240" r="42" fill="#15803D" />
          <circle cx="115" cy="230" r="8" fill="#EF4444" />
          <circle cx="146" cy="246" r="8" fill="#EF4444" />
          <circle cx="134" cy="220" r="7" fill="#EF4444" />
        </g>
        <g>
          {[240, 320, 410, 505, 610, 700].map((fx, i) => (
            <g key={fx} transform={`translate(${fx}, ${360 + (i % 2) * 26})`}>
              <circle r="11" fill={['#FDE047', '#FB7185', '#FFFFFF', '#FDBA74', '#C084FC', '#FDE047'][i]} />
              <circle r="4.5" fill="#F59E0B" />
            </g>
          ))}
        </g>
      </svg>
    );
  }
  // Page 3: Happy meadow hearts & rainbow garden
  return (
    <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Peaceful sunlit meadow with gentle rainbow arch and bright joyful garden">
      <defs>
        <linearGradient id="c4sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#FEF9C3" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#c4sky)" />
      {/* Soft Rainbow */}
      <g fill="none" strokeWidth="14" opacity="0.82">
        <path d="M 140 315 A 260 220 0 0 1 660 315" stroke="#FB7185" />
        <path d="M 156 315 A 244 206 0 0 1 644 315" stroke="#FDBA74" />
        <path d="M 172 315 A 228 192 0 0 1 628 315" stroke="#FDE047" />
        <path d="M 188 315 A 212 178 0 0 1 612 315" stroke="#4ADE80" />
        <path d="M 204 315 A 196 164 0 0 1 596 315" stroke="#38BDF8" />
      </g>
      <circle cx="400" cy="240" r="46" fill="#FDE047" opacity="0.9" />
      <path d="M 0 305 Q 200 250 400 295 T 800 288 L 800 450 L 0 450 Z" fill="#4ADE80" />
      <path d="M 0 340 Q 220 305 460 340 T 800 326 L 800 450 L 0 450 Z" fill="#22C55E" />
      {/* Glowing Heart */}
      <path
        d="M 400 175 C 386 150 350 156 360 185 C 370 206 400 226 400 226 C 400 226 430 206 440 185 C 450 156 414 150 400 175 Z"
        fill="#FB7185"
        className="animate-float-gentle"
      />
      <Cloud cx={145} cy={312} scale={0.9} />
      <Cloud cx={655} cy={312} scale={0.9} />
    </svg>
  );
}

function SceneNoahsArkPage({ pageIndex }: { pageIndex: number }) {
  if (pageIndex === 1) {
    // Two by two animal parade toward the wooden ark
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Cheerful wooden ark on a sunny hill with animal pairs marching aboard">
        <rect width="800" height="450" fill="#BAE6FD" />
        <circle cx="670" cy="90" r="48" fill="#FDE047" />
        <Cloud cx={190} cy={92} scale={1.1} />
        <path d="M 0 305 Q 240 245 500 290 T 800 280 L 800 450 L 0 450 Z" fill="#86EFAC" />
        {/* Ark Hull */}
        <path d="M 290 245 L 700 245 L 655 340 L 340 340 Z" fill="#B45309" />
        <rect x="355" y="190" width="270" height="58" rx="6" fill="#D97706" />
        <polygon points="340,192 490,145 642,192" fill="#92400E" />
        <rect x="385" y="206" width="28" height="22" rx="4" fill="#FEF3C7" />
        <rect x="445" y="206" width="28" height="22" rx="4" fill="#FEF3C7" />
        <rect x="505" y="206" width="28" height="22" rx="4" fill="#FEF3C7" />
        {/* Ramp */}
        <polygon points="200,368 355,270 368,292 216,385" fill="#F59E0B" />
        {/* Cute marching pair silhouettes */}
        <g transform="translate(155, 345)">
          <ellipse cx="0" cy="0" rx="28" ry="20" fill="#94A3B8" />
          <circle cx="24" cy="-12" r="14" fill="#94A3B8" />
          <rect x="-18" y="14" width="8" height="18" rx="3" fill="#64748B" />
          <rect x="8" y="14" width="8" height="18" rx="3" fill="#64748B" />
        </g>
        <g transform="translate(235, 325)">
          <ellipse cx="0" cy="0" rx="20" ry="15" fill="#FFFFFF" />
          <circle cx="16" cy="-10" r="10" fill="#E2E8F0" />
          <rect x="-12" y="10" width="6" height="16" rx="2" fill="#475569" />
          <rect x="6" y="10" width="6" height="16" rx="2" fill="#475569" />
        </g>
      </svg>
    );
  }
  if (pageIndex === 2) {
    // Cozy raindrop ark scene
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Warm cozy wooden ark floating gently in soft blue raindrops">
        <defs>
          <linearGradient id="n3sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#n3sky)" />
        {/* Gentle raindrops */}
        <g stroke="#E0F2FE" strokeWidth="3.5" strokeLinecap="round" opacity="0.8">
          {[90, 170, 260, 340, 440, 530, 620, 710].map((x, idx) => (
            <line key={x} x1={x} y1={130 + (idx % 3) * 35} x2={x - 10} y2={158 + (idx % 3) * 35} />
          ))}
        </g>
        <Cloud cx={220} cy={88} scale={1.3} />
        <Cloud cx={550} cy={82} scale={1.25} />
        {/* Bobbing Ark */}
        <g className="animate-float-gentle">
          <path d="M 210 250 L 590 250 L 545 330 L 255 330 Z" fill="#B45309" />
          <rect x="290" y="195" width="220" height="58" rx="8" fill="#D97706" />
          <polygon points="274,198 400,152 526,198" fill="#78350F" />
          {/* Warm glowing cozy windows */}
          <rect x="330" y="212" width="32" height="24" rx="5" fill="#FDE047" />
          <rect x="384" y="212" width="32" height="24" rx="5" fill="#FDE047" />
          <rect x="438" y="212" width="32" height="24" rx="5" fill="#FDE047" />
        </g>
        <path d="M 0 322 Q 110 295 220 322 T 440 322 T 660 322 T 880 322 L 800 450 L 0 450 Z" fill="#0284C7" />
        <path d="M 0 370 Q 100 348 200 370 T 400 370 T 600 370 T 800 370 L 800 450 L 0 450 Z" fill="#0369A1" />
      </svg>
    );
  }
  // Page 3: White dove with olive leaf under bright sun and rainbow
  return (
    <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Peaceful white dove carrying a green olive leaf beneath a glowing rainbow">
      <rect width="800" height="450" fill="#E0F2FE" />
      <g fill="none" strokeWidth="16" opacity="0.88">
        <path d="M 100 350 A 300 260 0 0 1 700 350" stroke="#F87171" />
        <path d="M 118 350 A 282 242 0 0 1 682 350" stroke="#FB923C" />
        <path d="M 136 350 A 264 224 0 0 1 664 350" stroke="#FACC15" />
        <path d="M 154 350 A 246 206 0 0 1 646 350" stroke="#4ADE80" />
        <path d="M 172 350 A 228 188 0 0 1 628 350" stroke="#38BDF8" />
        <path d="M 190 350 A 210 170 0 0 1 610 350" stroke="#818CF8" />
      </g>
      {/* Peaceful Dove */}
      <g transform="translate(400, 225)" className="animate-float-gentle">
        <path d="M -52 10 Q -20 -42 36 -18 Q 70 -2 80 -18 Q 62 34 6 38 Q -32 42 -52 10 Z" fill="#FFFFFF" />
        <path d="M -12 -10 Q -60 -92 -105 -52 Q -52 -32 -12 -10 Z" fill="#F1F5F9" />
        <path d="M 16 -12 Q -10 -106 -55 -76 Q -18 -38 16 -12 Z" fill="#FFFFFF" />
        <circle cx="48" cy="-4" r="4" fill="#0F172A" />
        <polygon points="74,-2 94,4 74,10" fill="#F59E0B" />
        {/* Green olive branch */}
        <path d="M 90 4 Q 112 22 132 10" stroke="#16A34A" strokeWidth="4" fill="none" strokeLinecap="round" />
        <ellipse cx="110" cy="6" rx="10" ry="5" fill="#22C55E" transform="rotate(-25 110 6)" />
        <ellipse cx="122" cy="14" rx="10" ry="5" fill="#16A34A" transform="rotate(20 122 14)" />
      </g>
      <path d="M 0 345 Q 200 315 400 348 T 800 338 L 800 450 L 0 450 Z" fill="#22C55E" />
    </svg>
  );
}

function SceneDavidPage({ pageIndex }: { pageIndex: number }) {
  if (pageIndex === 1) {
    // Sunny valley with giant hills & brave horizon
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Wide sunny valley between green hillsides beneath fluffy clouds">
        <rect width="800" height="450" fill="#FEF3C7" />
        <circle cx="400" cy="110" r="68" fill="#FDE047" />
        <Cloud cx={180} cy={100} scale={1.0} />
        <Cloud cx={630} cy={112} scale={1.1} />
        <path d="M 0 210 Q 170 150 320 315 L 0 360 Z" fill="#4ADE80" />
        <path d="M 800 190 Q 610 140 465 315 L 800 360 Z" fill="#22C55E" />
        <path d="M 0 320 Q 400 285 800 320 L 800 450 L 0 450 Z" fill="#16A34A" />
        {/* Little winding brook */}
        <path d="M 380 310 Q 415 350 365 395 Q 345 420 390 450 L 448 450 Q 410 415 435 385 Q 465 345 420 310 Z" fill="#38BDF8" />
        {/* Tents on distant hill */}
        <polygon points="110,245 140,205 170,245" fill="#FFFFFF" />
        <polygon points="180,255 205,222 230,255" fill="#FDE68A" />
      </svg>
    );
  }
  if (pageIndex === 2) {
    // Five smooth river stones shining by a brook
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Five smooth glowing river stones resting beside a sparkling blue stream">
        <rect width="800" height="450" fill="#E0F2FE" />
        <path d="M 0 215 Q 250 185 520 225 T 800 205 L 800 450 L 0 450 Z" fill="#86EFAC" />
        <path d="M 0 265 Q 260 225 540 278 T 800 250 L 800 450 L 0 450 Z" fill="#0EA5E9" />
        <path d="M 0 340 Q 250 315 540 345 T 800 330 L 800 450 L 0 450 Z" fill="#FDE68A" />
        {/* Five smooth stones */}
        {[
          { x: 210, y: 342, rx: 46, ry: 28, c: '#94A3B8' },
          { x: 305, y: 360, rx: 40, ry: 25, c: '#64748B' },
          { x: 400, y: 335, rx: 50, ry: 30, c: '#CBD5E1' },
          { x: 495, y: 358, rx: 42, ry: 26, c: '#94A3B8' },
          { x: 590, y: 340, rx: 45, ry: 28, c: '#64748B' },
        ].map((st, idx) => (
          <g key={st.x}>
            <ellipse cx={st.x} cy={st.y} rx={st.rx} ry={st.ry} fill={st.c} />
            <ellipse cx={st.x - 10} cy={st.y - 10} rx={st.rx * 0.4} ry={st.ry * 0.25} fill="#FFFFFF" opacity="0.55" />
            <StarTwinkle x={st.x} y={st.y - 44} r={11} delay={idx * 0.25} />
          </g>
        ))}
      </svg>
    );
  }
  // Page 3: Joyful sunlit triumph with golden sunrays and music notes/stars
  return (
    <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Bright golden sunrise beams celebrating courage with stars and wildflowers">
      <rect width="800" height="450" fill="#FEF9C3" />
      <g transform="translate(400, 200)" className="animate-spin-slow">
        {Array.from({ length: 12 }).map((_, i) => (
          <polygon
            key={i}
            points="-18,0 18,0 0,-340"
            fill="#FDE047"
            opacity="0.35"
            transform={`rotate(${i * 30})`}
          />
        ))}
      </g>
      <circle cx="400" cy="200" r="68" fill="#FACC15" />
      <path d="M 0 320 Q 200 265 400 305 T 800 295 L 800 450 L 0 450 Z" fill="#22C55E" />
      <StarTwinkle x={200} y={130} r={18} delay={0} />
      <StarTwinkle x={600} y={130} r={18} delay={0.4} />
      <StarTwinkle x={290} y={85} r={12} delay={0.8} />
      <StarTwinkle x={510} y={85} r={12} delay={1.1} />
    </svg>
  );
}

function SceneDanielPage({ pageIndex }: { pageIndex: number }) {
  if (pageIndex === 1) {
    // Open window looking out to golden sunset hills
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Sunlit arched window opening to a peaceful sunset valley and evening stars">
        <rect width="800" height="450" fill="#FDE68A" />
        <rect x="0" y="0" width="220" height="450" fill="#D6D3D1" />
        <rect x="580" y="0" width="220" height="450" fill="#D6D3D1" />
        <path d="M 220 0 H 580 V 145 Q 400 40 220 145 Z" fill="#D6D3D1" />
        {/* View outside window */}
        <path d="M 220 295 Q 400 235 580 295 V 450 H 220 Z" fill="#FB923C" />
        <circle cx="400" cy="215" r="50" fill="#FEF08A" />
        <StarTwinkle x={315} y={145} r={10} delay={0} />
        <StarTwinkle x={485} y={135} r={12} delay={0.5} />
        {/* Cozy Window Sill */}
        <rect x="190" y="370" width="420" height="28" rx="8" fill="#92400E" />
      </svg>
    );
  }
  if (pageIndex === 2) {
    // Gentle beam of angelic golden light
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Golden beam of peaceful light shining softly down onto cozy straw and sleepy stars">
        <rect width="800" height="450" fill="#1E293B" />
        <polygon points="280,0 520,0 640,450 160,450" fill="#FEF08A" opacity="0.22" />
        <polygon points="335,0 465,0 545,450 255,450" fill="#FEF08A" opacity="0.32" />
        <StarTwinkle x={400} y={120} r={28} delay={0} />
        <StarTwinkle x={335} y={175} r={12} delay={0.4} />
        <StarTwinkle x={465} y={175} r={12} delay={0.9} />
        <path d="M 0 365 Q 200 325 400 360 T 800 345 L 800 450 L 0 450 Z" fill="#F59E0B" />
        <path d="M 0 390 Q 220 360 460 390 T 800 375 L 800 450 L 0 450 Z" fill="#FBBF24" />
      </svg>
    );
  }
  // Page 3: Bright morning sun peeking into the cave arch
  return (
    <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Bright morning sunshine pouring over green hills with joyful golden light">
      <rect width="800" height="450" fill="#BAE6FD" />
      <circle cx="400" cy="235" r="88" fill="#FEF08A" opacity="0.6" />
      <circle cx="400" cy="235" r="56" fill="#FACC15" />
      <path d="M 0 315 Q 220 260 400 305 T 800 285 L 800 450 L 0 450 Z" fill="#4ADE80" />
      {/* Gentle cave arch frame */}
      <path d="M 0 0 H 800 V 450 H 680 Q 650 110 400 90 Q 150 110 120 450 H 0 Z" fill="#78716C" opacity="0.88" />
      <StarTwinkle x={280} y={190} r={12} delay={0.1} />
      <StarTwinkle x={520} y={190} r={12} delay={0.6} />
    </svg>
  );
}

function SceneJonahPage({ pageIndex }: { pageIndex: number }) {
  if (pageIndex === 1) {
    // Wooden ship sailing over rolling blue waves
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Wooden sailboat bouncing on bright blue sea waves beneath fluffy clouds">
        <rect width="800" height="450" fill="#7DD3FC" />
        <Cloud cx={175} cy={95} scale={1.15} />
        <Cloud cx={620} cy={100} scale={1.05} />
        <g transform="translate(400, 260)" className="animate-float-gentle">
          <path d="M -120 0 L 120 0 L 82 58 L -82 58 Z" fill="#B45309" />
          <rect x="-8" y="-115" width="16" height="118" rx="4" fill="#78350F" />
          <path d="M 6 -108 Q 95 -65 76 -8 L 6 -8 Z" fill="#FFFFFF" />
          <path d="M -6 -98 Q -80 -58 -68 -14 L -6 -14 Z" fill="#FEF3C7" />
        </g>
        <path d="M 0 305 Q 100 270 200 305 T 400 305 T 600 305 T 800 305 L 800 450 L 0 450 Z" fill="#0EA5E9" />
        <path d="M 0 360 Q 100 330 200 360 T 400 360 T 600 360 T 800 360 L 800 450 L 0 450 Z" fill="#0284C7" />
      </svg>
    );
  }
  if (pageIndex === 2) {
    // Cozy bubbles and gentle light beam underwater
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Gentle glowing teal underwater bubbles and soft light rays">
        <defs>
          <linearGradient id="j3bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0F766E" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#j3bg)" />
        <polygon points="280,0 440,0 560,450 180,450" fill="#BAE6FD" opacity="0.2" />
        {[
          { cx: 180, cy: 290, r: 24 },
          { cx: 230, cy: 190, r: 14 },
          { cx: 360, cy: 145, r: 18 },
          { cx: 520, cy: 225, r: 28 },
          { cx: 610, cy: 155, r: 16 },
          { cx: 430, cy: 315, r: 20 },
        ].map((b) => (
          <g key={b.cx} className="animate-float-gentle">
            <circle cx={b.cx} cy={b.cy} r={b.r} fill="#E0F2FE" opacity="0.4" />
            <circle cx={b.cx - b.r * 0.3} cy={b.cy - b.r * 0.3} r={b.r * 0.28} fill="#FFFFFF" opacity="0.7" />
          </g>
        ))}
        <StarTwinkle x={400} y={240} r={22} delay={0.2} />
      </svg>
    );
  }
  // Page 3: Warm sunny beach & second chance sunrise
  return (
    <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Bright sunny sandy beach with seashells and turquoise ocean waves">
      <rect width="800" height="450" fill="#BAE6FD" />
      <circle cx="400" cy="145" r="58" fill="#FDE047" />
      <Cloud cx={160} cy={95} scale={1.0} />
      <Cloud cx={650} cy={110} scale={0.95} />
      <path d="M 0 265 Q 200 245 400 268 T 800 258 L 800 340 L 0 340 Z" fill="#0EA5E9" />
      <path d="M 0 315 Q 220 285 500 325 T 800 310 L 800 450 L 0 450 Z" fill="#FDE68A" />
      <path d="M 0 355 Q 260 330 560 365 T 800 348 L 800 450 L 0 450 Z" fill="#FCD34D" />
      {/* Cute Starfish */}
      <StarTwinkle x={240} y={375} r={20} delay={0.1} />
    </svg>
  );
}

function SceneSamaritanPage({ pageIndex }: { pageIndex: number }) {
  if (pageIndex === 1) {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Winding golden village road lined with olive trees and blooming red poppies">
        <rect width="800" height="450" fill="#E0F2FE" />
        <circle cx="660" cy="95" r="46" fill="#FDE047" />
        <path d="M 0 255 Q 240 205 520 255 T 800 235 L 800 450 L 0 450 Z" fill="#86EFAC" />
        <path d="M 320 450 Q 345 315 415 245 L 445 245 Q 465 320 555 450 Z" fill="#FDE68A" />
        <g>
          <rect x="130" y="210" width="16" height="80" rx="6" fill="#92400E" />
          <circle cx="138" cy="195" r="48" fill="#16A34A" />
          <rect x="650" y="200" width="18" height="88" rx="6" fill="#92400E" />
          <circle cx="659" cy="182" r="52" fill="#22C55E" />
        </g>
      </svg>
    );
  }
  if (pageIndex === 2) {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Warm pitcher of cool water, olive branch, and glowing heart symbolizing kindness">
        <rect width="800" height="450" fill="#FEF3C7" />
        <circle cx="400" cy="225" r="145" fill="#FFFFFF" opacity="0.72" />
        <path
          d="M 400 175 C 382 142 338 150 348 188 C 360 220 400 248 400 248 C 400 248 440 220 452 188 C 462 150 418 142 400 175 Z"
          fill="#FB7185"
          className="animate-float-gentle"
        />
        <g transform="translate(360, 270)">
          <ellipse cx="40" cy="40" rx="48" ry="38" fill="#0EA5E9" />
          <rect x="18" y="-12" width="44" height="32" rx="8" fill="#0284C7" />
        </g>
        <StarTwinkle x={245} y={135} r={14} delay={0} />
        <StarTwinkle x={555} y={135} r={14} delay={0.5} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Cozy sunlit village inn with glowing warm windows and friendly trees">
      <rect width="800" height="450" fill="#BAE6FD" />
      <circle cx="150" cy="100" r="46" fill="#FDE047" />
      <path d="M 0 320 Q 240 275 540 315 T 800 300 L 800 450 L 0 450 Z" fill="#4ADE80" />
      <rect x="260" y="185" width="280" height="165" rx="14" fill="#FEF3C7" />
      <polygon points="240,192 400,115 560,192" fill="#EA580C" />
      <rect x="370" y="268" width="60" height="82" rx="8" fill="#92400E" />
      <rect x="295" y="220" width="48" height="44" rx="8" fill="#FDE047" />
      <rect x="458" y="220" width="48" height="44" rx="8" fill="#FDE047" />
    </svg>
  );
}

function SceneStormPage({ pageIndex }: { pageIndex: number }) {
  if (pageIndex === 1) {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Bouncy blue waves and swirling clouds over a wooden fishing boat">
        <rect width="800" height="450" fill="#93C5FD" />
        <Cloud cx={210} cy={92} scale={1.35} />
        <Cloud cx={590} cy={88} scale={1.25} />
        <path d="M 0 290 Q 95 235 190 290 T 380 290 T 570 290 T 760 290 L 800 450 L 0 450 Z" fill="#0284C7" />
        <path d="M 0 345 Q 95 295 190 345 T 380 345 T 570 345 T 760 345 L 800 450 L 0 450 Z" fill="#0369A1" />
        <g transform="translate(400, 278) rotate(-6)" className="animate-float-gentle">
          <path d="M -95 0 L 95 0 L 65 44 L -65 44 Z" fill="#B45309" />
          <rect x="-6" y="-85" width="12" height="86" fill="#78350F" />
          <polygon points="6,-80 70,-12 6,-12" fill="#FEF3C7" />
        </g>
      </svg>
    );
  }
  if (pageIndex === 2) {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Calm glass-like sea glowing beneath parting golden sunbeams">
        <rect width="800" height="450" fill="#E0F2FE" />
        <circle cx="400" cy="185" r="95" fill="#FEF08A" opacity="0.7" />
        <circle cx="400" cy="185" r="56" fill="#FDE047" />
        <rect x="0" y="295" width="800" height="155" fill="#38BDF8" />
        <rect x="0" y="340" width="800" height="110" fill="#0EA5E9" opacity="0.55" />
        <ellipse cx="400" cy="312" rx="140" ry="12" fill="#FEF08A" opacity="0.6" />
        <ellipse cx="400" cy="346" rx="95" ry="9" fill="#FEF08A" opacity="0.45" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Radiant sunshine and peaceful rainbow reflecting across a calm quiet lake">
      <rect width="800" height="450" fill="#FEF9C3" />
      <g fill="none" strokeWidth="14" opacity="0.82">
        <path d="M 120 295 A 280 210 0 0 1 680 295" stroke="#FB7185" />
        <path d="M 136 295 A 264 196 0 0 1 664 295" stroke="#FDE047" />
        <path d="M 152 295 A 248 182 0 0 1 648 295" stroke="#4ADE80" />
        <path d="M 168 295 A 232 168 0 0 1 632 295" stroke="#38BDF8" />
      </g>
      <rect x="0" y="295" width="800" height="155" fill="#38BDF8" />
      <StarTwinkle x={400} y={135} r={18} delay={0} />
    </svg>
  );
}

function SceneChildrenPage({ pageIndex }: { pageIndex: number }) {
  if (pageIndex === 1) {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Sunny grassy hillside pathway leading toward warm glowing olive trees">
        <rect width="800" height="450" fill="#BAE6FD" />
        <circle cx="650" cy="100" r="54" fill="#FDE047" />
        <Cloud cx={180} cy={100} scale={1.1} />
        <path d="M 0 285 Q 260 225 540 280 T 800 260 L 800 450 L 0 450 Z" fill="#4ADE80" />
        <path d="M 330 450 Q 370 330 415 268 L 448 268 Q 475 335 555 450 Z" fill="#FDE68A" />
      </svg>
    );
  }
  if (pageIndex === 2) {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Warm golden sun and floating hearts welcoming children in a bright blue sky">
        <rect width="800" height="450" fill="#FEF3C7" />
        <circle cx="400" cy="210" r="110" fill="#FDE047" opacity="0.55" />
        <path
          d="M 400 170 C 378 135 328 144 342 186 C 356 222 400 256 400 256 C 400 256 444 222 458 186 C 472 144 422 135 400 170 Z"
          fill="#FB7185"
          className="animate-float-gentle"
        />
        <StarTwinkle x={235} y={135} r={16} delay={0} />
        <StarTwinkle x={565} y={135} r={16} delay={0.4} />
        <path d="M 0 335 Q 200 295 400 335 T 800 325 L 800 450 L 0 450 Z" fill="#22C55E" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Colorful joyful flower meadow glowing with stars and warm friendship sunshine">
      <rect width="800" height="450" fill="#E0F2FE" />
      <circle cx="400" cy="115" r="52" fill="#FACC15" />
      <path d="M 0 290 Q 220 245 450 288 T 800 278 L 800 450 L 0 450 Z" fill="#4ADE80" />
      <path d="M 0 340 Q 240 305 520 342 T 800 330 L 800 450 L 0 450 Z" fill="#16A34A" />
      {[150, 260, 360, 460, 560, 660].map((fx, i) => (
        <g key={fx} transform={`translate(${fx}, ${355 + (i % 2) * 28})`}>
          <circle r="13" fill={['#FDE047', '#F472B6', '#FFFFFF', '#FDBA74', '#38BDF8', '#FDE047'][i]} />
          <circle r="5" fill="#F59E0B" />
        </g>
      ))}
    </svg>
  );
}

function SceneJosephPage({ pageIndex }: { pageIndex: number }) {
  if (pageIndex === 1) {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Starry dream sky above gentle hills and rainbow coat stripes">
        <rect width="800" height="450" fill="#1E3A8A" />
        <StarTwinkle x={180} y={110} r={16} delay={0} />
        <StarTwinkle x={410} y={85} r={20} delay={0.5} />
        <StarTwinkle x={640} y={125} r={15} delay={1.0} />
        <circle cx="400" cy="180" r="68" fill="#FEF08A" opacity="0.22" />
        <path d="M 0 320 Q 220 250 450 320 T 800 300 L 800 450 L 0 450 Z" fill="#D97706" />
        <path d="M 0 365 Q 240 315 520 360 T 800 345 L 800 450 L 0 450 Z" fill="#B45309" />
      </svg>
    );
  }
  if (pageIndex === 2) {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Golden sunny wheat fields and warm grain barns under a bright sky">
        <rect width="800" height="450" fill="#BAE6FD" />
        <circle cx="640" cy="100" r="54" fill="#FDE047" />
        <path d="M 0 310 Q 260 260 540 305 T 800 290 L 800 450 L 0 450 Z" fill="#FCD34D" />
        <rect x="210" y="235" width="140" height="105" rx="8" fill="#B45309" />
        <path d="M 195 240 L 280 185 L 365 240 Z" fill="#92400E" />
        <rect x="420" y="250" width="120" height="90" rx="8" fill="#D97706" />
        <path d="M 405 255 L 480 205 L 555 255 Z" fill="#92400E" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Warm golden rainbow sunshine and floating heart symbolizing forgiveness">
      <rect width="800" height="450" fill="#FEF3C7" />
      <g fill="none" strokeWidth="16" opacity="0.82">
        <path d="M 140 330 A 260 220 0 0 1 660 330" stroke="#FB7185" />
        <path d="M 160 330 A 240 200 0 0 1 640 330" stroke="#FBBF24" />
        <path d="M 180 330 A 220 180 0 0 1 620 330" stroke="#34D399" />
        <path d="M 200 330 A 200 160 0 0 1 600 330" stroke="#38BDF8" />
      </g>
      <path d="M 400 225 C 378 190 332 198 344 236 C 358 268 400 296 400 296 C 400 296 442 268 456 236 C 468 198 422 190 400 225 Z" fill="#FB7185" className="animate-float-gentle" />
      <path d="M 0 330 Q 240 295 500 330 T 800 320 L 800 450 L 0 450 Z" fill="#86EFAC" />
    </svg>
  );
}

function SceneBabyJesusPage({ pageIndex }: { pageIndex: number }) {
  if (pageIndex === 1) {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Glowing warm lantern inside a peaceful wooden stable above a soft hay manger">
        <rect width="800" height="450" fill="#1E293B" />
        <circle cx="400" cy="180" r="160" fill="#FDE68A" opacity="0.22" />
        <rect x="380" y="95" width="40" height="62" rx="10" fill="#FDE047" stroke="#B45309" strokeWidth="6" />
        <path d="M 290 305 L 510 305 L 478 372 L 322 372 Z" fill="#92400E" />
        <path d="M 305 305 Q 400 250 495 305 Z" fill="#FCD34D" />
        <circle cx="400" cy="278" r="24" fill="#FDE68A" />
      </svg>
    );
  }
  if (pageIndex === 2) {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Night sky lit up with bright singing stars and glowing golden rings over shepherd hills">
        <rect width="800" height="450" fill="#172554" />
        <circle cx="400" cy="150" r="115" fill="#FEF08A" opacity="0.25" />
        <StarTwinkle x={240} y={135} r={18} delay={0} />
        <StarTwinkle x={400} y={100} r={24} delay={0.3} />
        <StarTwinkle x={560} y={135} r={18} delay={0.6} />
        <StarTwinkle x={320} y={185} r={14} delay={0.9} />
        <StarTwinkle x={480} y={185} r={14} delay={1.2} />
        <path d="M 0 320 Q 250 250 520 315 T 800 295 L 800 450 L 0 450 Z" fill="#065F46" />
        <path d="M 0 365 Q 240 325 560 365 T 800 350 L 800 450 L 0 450 Z" fill="#064E3B" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Radiant Bethlehem golden star shining over quiet town hills at twilight">
      <rect width="800" height="450" fill="#1E1B4B" />
      <circle cx="400" cy="135" r="95" fill="#FDE047" opacity="0.32" />
      <polygon points="400,55 418,118 480,135 418,152 400,215 382,152 320,135 382,118" fill="#FEF08A" />
      <path d="M 0 330 Q 240 270 500 325 T 800 305 L 800 450 L 0 450 Z" fill="#312E81" />
      <rect x="260" y="295" width="75" height="55" fill="#78350F" />
      <rect x="355" y="275" width="90" height="75" fill="#92400E" />
      <rect x="465" y="300" width="70" height="50" fill="#78350F" />
    </svg>
  );
}

function SceneLostSheepPage({ pageIndex }: { pageIndex: number }) {
  if (pageIndex === 1) {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Sunny winding hillside meadow path under fluffy white clouds">
        <rect width="800" height="450" fill="#BAE6FD" />
        <Cloud cx={210} cy={110} scale={1.1} />
        <Cloud cx={590} cy={95} scale={0.9} />
        <path d="M 0 280 Q 260 215 540 280 T 800 265 L 800 450 L 0 450 Z" fill="#86EFAC" />
        <path d="M 0 340 Q 240 300 520 340 T 800 325 L 800 450 L 0 450 Z" fill="#4ADE80" />
        <path d="M 320 450 Q 370 330 430 275 L 470 275 Q 430 340 460 450 Z" fill="#FDE68A" />
      </svg>
    );
  }
  if (pageIndex === 2) {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Cute fluffy white lamb peeking happily from behind a leafy green bush">
        <rect width="800" height="450" fill="#E0F2FE" />
        <circle cx="170" cy="110" r="52" fill="#FDE047" />
        <path d="M 0 295 Q 240 250 520 295 T 800 280 L 800 450 L 0 450 Z" fill="#4ADE80" />
        <g transform="translate(495, 290)">
          <circle r="38" fill="#FFFFFF" />
          <circle cx="-26" cy="-10" r="18" fill="#FFFFFF" />
          <circle cx="26" cy="-10" r="18" fill="#FFFFFF" />
          <ellipse cx="0" cy="-6" rx="22" ry="18" fill="#FDE68A" />
          <circle cx="-8" cy="-8" r="3.5" fill="#0F172A" />
          <circle cx="8" cy="-8" r="3.5" fill="#0F172A" />
        </g>
        <circle cx="385" cy="340" r="64" fill="#16A34A" />
        <circle cx="445" cy="355" r="54" fill="#22C55E" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Joyful meadow glowing with warm sunshine, floating hearts, and happy flowers">
      <rect width="800" height="450" fill="#FEF9C3" />
      <circle cx="400" cy="160" r="95" fill="#FDE047" opacity="0.45" />
      <path d="M 400 185 C 378 150 330 160 342 198 C 356 232 400 260 400 260 C 400 260 444 232 458 198 C 470 160 422 150 400 185 Z" fill="#FB7185" className="animate-float-gentle" />
      <path d="M 0 320 Q 240 275 500 320 T 800 305 L 800 450 L 0 450 Z" fill="#22C55E" />
    </svg>
  );
}

function SceneLoavesPage({ pageIndex }: { pageIndex: number }) {
  if (pageIndex === 1) {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Woven picnic basket filled with golden loaves of bread and two shiny blue fish">
        <rect width="800" height="450" fill="#E0F2FE" />
        <path d="M 0 300 Q 240 260 520 300 T 800 285 L 800 450 L 0 450 Z" fill="#4ADE80" />
        <g transform="translate(400, 295)">
          <ellipse cx="48" cy="-42" rx="44" ry="20" fill="#38BDF8" transform="rotate(-24 48 -42)" />
          <ellipse cx="-26" cy="-46" rx="40" ry="18" fill="#0EA5E9" transform="rotate(-46 -26 -46)" />
          <ellipse cx="-32" cy="-16" rx="48" ry="26" fill="#F59E0B" />
          <ellipse cx="36" cy="-12" rx="48" ry="26" fill="#D97706" />
          <path d="M -110 0 L 110 0 L 82 95 L -82 95 Z" fill="#B45309" stroke="#78350F" strokeWidth="6" />
        </g>
      </svg>
    );
  }
  if (pageIndex === 2) {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Golden glowing sunbeams and twinkling thank-you stars shining over a calm blue lake">
        <rect width="800" height="450" fill="#FEF3C7" />
        <circle cx="400" cy="145" r="105" fill="#FDE047" opacity="0.5" />
        <StarTwinkle x={245} y={135} r={18} delay={0} />
        <StarTwinkle x={555} y={135} r={18} delay={0.5} />
        <path d="M 0 285 Q 200 260 400 285 T 800 285 L 800 450 L 0 450 Z" fill="#38BDF8" />
        <path d="M 0 340 Q 260 310 520 340 T 800 325 L 800 450 L 0 450 Z" fill="#22C55E" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 800 450" className="w-full h-full object-cover" role="img" aria-label="Row of joyful woven baskets overflowing with golden bread on a sunny hillside">
      <rect width="800" height="450" fill="#BAE6FD" />
      <circle cx="660" cy="95" r="48" fill="#FDE047" />
      <path d="M 0 295 Q 260 250 540 295 T 800 280 L 800 450 L 0 450 Z" fill="#4ADE80" />
      {[180, 325, 475, 620].map((bx) => (
        <g key={bx} transform={`translate(${bx}, 320)`}>
          <ellipse cx="0" cy="-14" rx="44" ry="22" fill="#F59E0B" />
          <path d="M -52 -6 L 52 -6 L 38 48 L -38 48 Z" fill="#B45309" stroke="#78350F" strokeWidth="4" />
        </g>
      ))}
    </svg>
  );
}

export function StorySceneArt({ story, pageIndex, className = '' }: StorySceneArtProps) {
  if (pageIndex === 0) {
    return <StoryArtwork story={story} className={className} />;
  }

  return (
    <div className={`relative overflow-hidden bg-sky-100 ${className}`}>
      {story.id === 'creation' && <SceneCreationPage pageIndex={pageIndex} />}
      {story.id === 'noahs-ark' && <SceneNoahsArkPage pageIndex={pageIndex} />}
      {story.id === 'david-goliath' && <SceneDavidPage pageIndex={pageIndex} />}
      {story.id === 'daniel-lions' && <SceneDanielPage pageIndex={pageIndex} />}
      {story.id === 'jonah-big-fish' && <SceneJonahPage pageIndex={pageIndex} />}
      {story.id === 'good-samaritan' && <SceneSamaritanPage pageIndex={pageIndex} />}
      {story.id === 'jesus-calms-storm' && <SceneStormPage pageIndex={pageIndex} />}
      {story.id === 'jesus-loves-children' && <SceneChildrenPage pageIndex={pageIndex} />}
      {story.id === 'josephs-coat' && <SceneJosephPage pageIndex={pageIndex} />}
      {story.id === 'baby-jesus' && <SceneBabyJesusPage pageIndex={pageIndex} />}
      {story.id === 'lost-sheep' && <SceneLostSheepPage pageIndex={pageIndex} />}
      {story.id === 'loaves-and-fish' && <SceneLoavesPage pageIndex={pageIndex} />}
    </div>
  );
}
