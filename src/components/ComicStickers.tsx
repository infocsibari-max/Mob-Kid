export type ComicStickerId =
  | 'bang'
  | 'yeah'
  | 'omg'
  | 'hi'
  | 'pow'
  | 'boom'
  | 'booo'
  | 'wow'
  | 'zzz'
  | 'crash'
  | 'oh'
  | 'lol';

export interface ComicStickerMeta {
  id: ComicStickerId;
  label: string;
  accentClass: string;
}

export const COMIC_STICKER_LIST: ComicStickerMeta[] = [
  { id: 'bang', label: 'BANG!', accentClass: 'ring-amber-400' },
  { id: 'yeah', label: 'YEAH!!!', accentClass: 'ring-lime-400' },
  { id: 'omg', label: 'OMG!', accentClass: 'ring-purple-400' },
  { id: 'hi', label: 'HI!', accentClass: 'ring-sky-400' },
  { id: 'pow', label: 'POW', accentClass: 'ring-cyan-400' },
  { id: 'boom', label: 'BOOM!', accentClass: 'ring-orange-400' },
  { id: 'booo', label: 'BOOO...', accentClass: 'ring-lime-500' },
  { id: 'wow', label: 'WOW', accentClass: 'ring-orange-500' },
  { id: 'zzz', label: 'ZZZ...', accentClass: 'ring-teal-400' },
  { id: 'crash', label: 'CRASH!', accentClass: 'ring-rose-500' },
  { id: 'oh', label: 'OH!!!', accentClass: 'ring-red-500' },
  { id: 'lol', label: 'LOL!', accentClass: 'ring-blue-400' },
];

interface ComicStickerSvgProps {
  id: ComicStickerId;
  className?: string;
  uid?: string;
}

/**
 * Isolated pop-art comic stickers faithful to the user's 4x3 comic sheet.
 * Transparent background, halftone accents, bold ink outlines, ready for
 * radial crash animations and default sticker gallery rendering.
 */
export function ComicStickerSvg({ id, className, uid = 's' }: ComicStickerSvgProps) {
  const safeUid = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const dotsId = `dots-${id}-${safeUid}`;

  switch (id) {
    case 'bang':
      return (
        <svg viewBox="0 0 140 100" className={className} aria-label="BANG!">
          <defs>
            <pattern id={dotsId} width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="#0F172A" opacity="0.28" />
            </pattern>
          </defs>
          {/* Radial comic speed lines */}
          <g stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round">
            <line x1="8" y1="22" x2="26" y2="30" />
            <line x1="128" y1="18" x2="112" y2="28" />
            <line x1="11" y1="78" x2="30" y2="70" />
            <line x1="128" y1="78" x2="110" y2="70" />
          </g>
          {/* Yellow starburst */}
          <polygon
            points="70,8 82,24 106,12 100,34 126,42 104,54 118,74 92,70 84,92 68,74 44,92 48,70 18,76 34,54 12,42 36,34 26,14 54,24"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polygon
            points="70,8 82,24 106,12 100,34 126,42 104,54 118,74 92,70 84,92 68,74 44,92 48,70 18,76 34,54 12,42 36,34 26,14 54,24"
            fill={`url(#${dotsId})`}
          />
          <g transform="translate(70, 56) rotate(-7)">
            <text
              x="0"
              y="7"
              textAnchor="middle"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="8"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontFamily="Fredoka, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="30"
            >
              BANG!
            </text>
          </g>
        </svg>
      );

    case 'yeah':
      return (
        <svg viewBox="0 0 140 100" className={className} aria-label="YEAH!!!">
          <defs>
            <pattern id={dotsId} width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="2.2" cy="2.2" r="1.2" fill="#052E16" opacity="0.3" />
            </pattern>
          </defs>
          <polygon
            points="70,6 84,26 116,12 102,38 132,48 100,60 112,84 82,70 70,94 56,70 28,84 38,58 8,46 38,38 24,14 56,28"
            fill="#22C55E"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polygon
            points="70,6 84,26 116,12 102,38 132,48 100,60 112,84 82,70 70,94 56,70 28,84 38,58 8,46 38,38 24,14 56,28"
            fill={`url(#${dotsId})`}
          />
          <g transform="translate(70, 56) rotate(-10)">
            <text
              x="0"
              y="7"
              textAnchor="middle"
              fill="#FDE047"
              stroke="#0F172A"
              strokeWidth="7.5"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontFamily="Fredoka, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="24"
            >
              YEAH!!!
            </text>
          </g>
        </svg>
      );

    case 'omg':
      return (
        <svg viewBox="0 0 140 100" className={className} aria-label="OMG!">
          <defs>
            <pattern id={dotsId} width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="#2E1065" opacity="0.35" />
            </pattern>
          </defs>
          {/* Yellow corner accent triangles */}
          <polygon points="18,16 32,20 22,30" fill="#FDE047" stroke="#0F172A" strokeWidth="2.2" />
          <polygon points="122,18 108,22 118,32" fill="#FDE047" stroke="#0F172A" strokeWidth="2.2" />
          <polygon points="120,82 106,74 118,68" fill="#FDE047" stroke="#0F172A" strokeWidth="2.2" />
          <polygon
            points="70,10 86,20 108,14 108,34 128,46 112,62 114,82 90,78 72,92 54,78 30,84 32,62 14,48 34,34 32,14 54,20"
            fill="#9333EA"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polygon
            points="70,10 86,20 108,14 108,34 128,46 112,62 114,82 90,78 72,92 54,78 30,84 32,62 14,48 34,34 32,14 54,20"
            fill={`url(#${dotsId})`}
          />
          <g transform="translate(70, 56) rotate(-4)">
            <text
              x="0"
              y="8"
              textAnchor="middle"
              fill="#FEF08A"
              stroke="#0F172A"
              strokeWidth="8.5"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontFamily="Fredoka, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="32"
            >
              OMG!
            </text>
          </g>
        </svg>
      );

    case 'hi':
      return (
        <svg viewBox="0 0 140 100" className={className} aria-label="HI!">
          {/* Orange corner flare spikes */}
          <polygon points="16,24 32,32 24,44" fill="#F97316" stroke="#0F172A" strokeWidth="2" />
          <polygon points="124,20 108,32 118,44" fill="#F97316" stroke="#0F172A" strokeWidth="2" />
          <polygon points="120,78 106,68 112,84" fill="#F97316" stroke="#0F172A" strokeWidth="2" />
          <path
            d="M32,64 C16,64 14,44 28,38 C28,22 48,14 64,22 C76,10 100,14 104,32 C122,34 126,56 110,64 C112,78 92,86 78,78 C66,88 42,84 36,72 Z"
            fill="#F1F5F9"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M32,64 C30,52 40,46 50,50 C58,40 76,40 84,48 C96,42 112,48 110,64 C108,78 92,84 78,76 C66,84 42,80 32,64 Z"
            fill="#CBD5E1"
            opacity="0.65"
          />
          <g transform="translate(70, 58) rotate(-8)">
            <text
              x="0"
              y="10"
              textAnchor="middle"
              fill="#0369A1"
              stroke="#FFFFFF"
              strokeWidth="7"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontFamily="Fredoka, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="40"
            >
              HI!
            </text>
            <text
              x="0"
              y="10"
              textAnchor="middle"
              fill="#0284C7"
              stroke="#0F172A"
              strokeWidth="2.4"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontFamily="Fredoka, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="40"
            >
              HI!
            </text>
          </g>
        </svg>
      );

    case 'pow':
      return (
        <svg viewBox="0 0 140 100" className={className} aria-label="POW">
          <defs>
            <pattern id={dotsId} width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="#0C4A6E" opacity="0.32" />
            </pattern>
          </defs>
          <polygon
            points="70,8 84,26 112,12 104,36 132,48 102,60 112,84 82,72 70,94 56,72 28,86 38,60 8,48 36,36 26,14 56,28"
            fill="#0EA5E9"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polygon
            points="70,8 84,26 112,12 104,36 132,48 102,60 112,84 82,72 70,94 56,72 28,86 38,60 8,48 36,36 26,14 56,28"
            fill={`url(#${dotsId})`}
          />
          {/* Lime star accents */}
          <polygon points="56,14 59,20 65,20 60,24 62,30 56,26 50,30 52,24 47,20 53,20" fill="#A3E635" stroke="#0F172A" strokeWidth="1.5" />
          <polygon points="114,44 117,49 122,49 118,52 119,57 114,54 109,57 110,52 106,49 111,49" fill="#A3E635" stroke="#0F172A" strokeWidth="1.5" />
          <g transform="translate(70, 56) rotate(-10)">
            <text
              x="0"
              y="9"
              textAnchor="middle"
              fill="#A3E635"
              stroke="#0F172A"
              strokeWidth="8.5"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontFamily="Fredoka, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="35"
            >
              POW
            </text>
          </g>
        </svg>
      );

    case 'boom':
      return (
        <svg viewBox="0 0 140 100" className={className} aria-label="BOOM!">
          <defs>
            <pattern id={dotsId} width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="#9A3412" opacity="0.28" />
            </pattern>
            <radialGradient id={`bm-g-${safeUid}`} cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="55%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#F97316" />
            </radialGradient>
          </defs>
          {/* Floating comic stars */}
          <polygon points="24,20 26,25 31,25 27,28 28,33 24,30 20,33 21,28 17,25 22,25" fill="#FDE047" stroke="#0F172A" strokeWidth="1.3" />
          <polygon points="104,18 106,22 110,22 107,25 108,29 104,26 100,29 101,25 98,22 102,22" fill="#FDE047" stroke="#0F172A" strokeWidth="1.3" />
          <polygon points="116,74 118,78 122,78 119,81 120,85 116,82 112,85 113,81 110,78 114,78" fill="#FDE047" stroke="#0F172A" strokeWidth="1.3" />
          <polygon
            points="70,8 82,24 106,12 100,34 128,42 102,54 116,74 88,70 80,92 64,74 42,92 44,70 16,76 34,54 10,42 36,34 26,14 54,24"
            fill={`url(#bm-g-${safeUid})`}
            stroke="#0F172A"
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          <polygon
            points="70,8 82,24 106,12 100,34 128,42 102,54 116,74 88,70 80,92 64,74 42,92 44,70 16,76 34,54 10,42 36,34 26,14 54,24"
            fill={`url(#${dotsId})`}
          />
          <g transform="translate(70, 56) rotate(-7)">
            <text
              x="0"
              y="7"
              textAnchor="middle"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="8.5"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontFamily="Fredoka, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="29"
            >
              BOOM!
            </text>
          </g>
        </svg>
      );

    case 'booo':
      return (
        <svg viewBox="0 0 140 100" className={className} aria-label="BOOO...">
          {/* Gooey lime-olive splash + droplets */}
          <circle cx="24" cy="24" r="5" fill="#84CC16" stroke="#0F172A" strokeWidth="2.4" />
          <circle cx="116" cy="26" r="5.5" fill="#84CC16" stroke="#0F172A" strokeWidth="2.4" />
          <circle cx="30" cy="82" r="4.5" fill="#84CC16" stroke="#0F172A" strokeWidth="2.4" />
          <path
            d="M44,24 C44,10 64,8 68,22 C74,10 92,16 88,30 C108,24 118,42 104,52 C122,60 112,80 94,74 C92,90 70,92 64,76 C50,90 28,82 34,64 C16,60 18,36 38,36 Z"
            fill="#84CC16"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <g transform="translate(70, 56) rotate(-6)">
            <text
              x="0"
              y="6"
              textAnchor="middle"
              fill="#A855F7"
              stroke="#0F172A"
              strokeWidth="7.5"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontFamily="Fredoka, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="24"
            >
              BOOO...
            </text>
          </g>
        </svg>
      );

    case 'wow':
      return (
        <svg viewBox="0 0 140 100" className={className} aria-label="WOW">
          <defs>
            <pattern id={dotsId} width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="#7C2D12" opacity="0.32" />
            </pattern>
          </defs>
          <polygon
            points="70,6 80,26 108,8 96,34 130,36 100,52 124,78 88,68 78,94 64,70 34,90 42,64 12,56 38,42 16,18 52,28"
            fill="#EA580C"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polygon
            points="70,6 80,26 108,8 96,34 130,36 100,52 124,78 88,68 78,94 64,70 34,90 42,64 12,56 38,42 16,18 52,28"
            fill={`url(#${dotsId})`}
          />
          <g transform="translate(70, 56) rotate(-5)">
            <text
              x="0"
              y="8"
              textAnchor="middle"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="8.5"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontFamily="Fredoka, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="33"
            >
              WOW
            </text>
          </g>
        </svg>
      );

    case 'zzz':
      return (
        <svg viewBox="0 0 140 100" className={className} aria-label="ZZZ...">
          <circle cx="22" cy="76" r="5" fill="#14B8A6" stroke="#0F172A" strokeWidth="2.4" />
          <circle cx="114" cy="24" r="4" fill="#2DD4BF" stroke="#0F172A" strokeWidth="2.2" />
          <path
            d="M32,68 C16,66 16,44 34,40 C36,24 58,18 72,26 C88,16 112,26 110,44 C126,50 122,74 102,74 C92,86 64,86 54,76 C42,82 32,76 32,68 Z"
            fill="#14B8A6"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M42,36 C48,28 60,26 68,30"
            fill="none"
            stroke="#99F6E4"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.7"
          />
          <g transform="translate(70, 56) rotate(-8)">
            <text
              x="0"
              y="7"
              textAnchor="middle"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="7.5"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontFamily="Fredoka, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="26"
            >
              ZZZ...
            </text>
          </g>
        </svg>
      );

    case 'crash':
      return (
        <svg viewBox="0 0 140 100" className={className} aria-label="CRASH!">
          {/* Dramatic crimson sharp starburst */}
          <polygon
            points="70,2 80,28 112,6 92,36 136,28 98,50 132,74 90,62 96,96 70,68 48,96 52,64 10,80 42,52 4,30 46,36 30,6 60,28"
            fill="#EF4444"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Inner sharp white flash */}
          <polygon
            points="70,18 78,36 102,22 88,42 114,44 88,54 104,74 78,60 70,82 62,60 36,74 52,54 26,44 52,42 38,22 62,36"
            fill="#FEF08A"
            stroke="#0F172A"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Cloud core cushion */}
          <ellipse cx="70" cy="52" rx="34" ry="14" fill="#FFFFFF" opacity="0.9" />
          <g transform="translate(70, 56) rotate(-6)">
            <text
              x="0"
              y="7"
              textAnchor="middle"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="8"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontFamily="Fredoka, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="26"
            >
              CRASH!
            </text>
          </g>
        </svg>
      );

    case 'oh':
      return (
        <svg viewBox="0 0 140 100" className={className} aria-label="OH!!!">
          <defs>
            <pattern id={dotsId} width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="#0F172A" opacity="0.32" />
            </pattern>
          </defs>
          {/* Red bumpy puff backing */}
          <path
            d="M34,68 C16,64 16,40 34,34 C38,16 64,12 78,24 C98,16 120,30 114,50 C128,62 112,84 92,76 C78,88 50,86 34,68 Z"
            fill="#DC2626"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Yellow jagged spark behind text */}
          <polygon
            points="70,12 80,34 106,22 92,46 116,56 88,62 96,82 70,68 48,84 52,60 28,50 54,42 48,18"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <polygon
            points="70,12 80,34 106,22 92,46 116,56 88,62 96,82 70,68 48,84 52,60 28,50 54,42 48,18"
            fill={`url(#${dotsId})`}
          />
          <g transform="translate(70, 56) rotate(-8)">
            <text
              x="0"
              y="7"
              textAnchor="middle"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="8"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontFamily="Fredoka, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="28"
            >
              OH!!!
            </text>
          </g>
        </svg>
      );

    case 'lol':
      return (
        <svg viewBox="0 0 140 100" className={className} aria-label="LOL!">
          <defs>
            <pattern id={dotsId} width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="#1E3A8A" opacity="0.35" />
            </pattern>
          </defs>
          {/* Radial speed lines */}
          <g stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round">
            <line x1="12" y1="22" x2="28" y2="30" />
            <line x1="126" y1="20" x2="110" y2="30" />
            <line x1="10" y1="78" x2="28" y2="68" />
            <line x1="128" y1="76" x2="112" y2="66" />
          </g>
          <polygon
            points="70,10 86,24 114,18 106,42 126,56 102,66 96,90 72,76 48,90 42,66 18,56 36,42 28,18 56,24"
            fill="#0284C7"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polygon
            points="70,10 86,24 114,18 106,42 126,56 102,66 96,90 72,76 48,90 42,66 18,56 36,42 28,18 56,24"
            fill={`url(#${dotsId})`}
          />
          <g transform="translate(70, 56) rotate(-7)">
            <text
              x="0"
              y="9"
              textAnchor="middle"
              fill="#FDE047"
              stroke="#0F172A"
              strokeWidth="8.5"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontFamily="Fredoka, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="34"
            >
              LOL!
            </text>
          </g>
        </svg>
      );
  }
}
