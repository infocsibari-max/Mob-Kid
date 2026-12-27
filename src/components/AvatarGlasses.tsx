export type GlassesStyleId =
  | 'neon-visor'
  | 'cyber-magenta'
  | 'ice-chrome'
  | 'solar-fire'
  | 'matrix-emerald'
  | 'gold-aviator'
  | 'clear-vista'
  | 'clear-visor';

export interface GlassesDefinition {
  id: GlassesStyleId;
  name: string;
  tag: string;
  accentClass: string;
}

export const GLASSES_COLLECTION: GlassesDefinition[] = [
  {
    id: 'neon-visor',
    name: 'Neon Rainbow',
    tag: 'Visor',
    accentClass: 'ring-[#7CFF2B]',
  },
  {
    id: 'cyber-magenta',
    name: 'Cyber Pink',
    tag: 'Glow',
    accentClass: 'ring-[#FF2E93]',
  },
  {
    id: 'ice-chrome',
    name: 'Arctic Chrome',
    tag: 'Mirror',
    accentClass: 'ring-[#38BDF8]',
  },
  {
    id: 'solar-fire',
    name: 'Solar Blaze',
    tag: 'Racing',
    accentClass: 'ring-[#FB923C]',
  },
  {
    id: 'matrix-emerald',
    name: 'Volt Stealth',
    tag: 'Pro',
    accentClass: 'ring-[#10B981]',
  },
  {
    id: 'gold-aviator',
    name: 'Turbo Gold',
    tag: 'Classic',
    accentClass: 'ring-[#FACC15]',
  },
  {
    id: 'clear-vista',
    name: 'Crystal Clear',
    tag: 'Vista',
    accentClass: 'ring-[#E2E8F0]',
  },
  {
    id: 'clear-visor',
    name: 'Aero Clear',
    tag: 'Clear',
    accentClass: 'ring-[#67E8F9]',
  },
];

const GLARE_DELAY_MAP: Record<GlassesStyleId, string> = {
  'neon-visor': '0s',
  'cyber-magenta': '0.45s',
  'ice-chrome': '0.9s',
  'solar-fire': '1.35s',
  'matrix-emerald': '1.8s',
  'gold-aviator': '2.25s',
  'clear-vista': '2.7s',
  'clear-visor': '3.15s',
};

interface AvatarGlassesSvgProps {
  styleId: GlassesStyleId;
  uid: string;
  className?: string;
}

/**
 * Photorealistic 3D vector sunglasses renderer:
 * - Extruded thick brow & bevel side-walls (3D frame volume)
 * - Recessed dark lens gasket + inner ambient occlusion shadow
 * - Convex curved polycarbonate gradient + horizon reflection band
 * - Animated diagonal sunlight glare sweep & corner star sparkle glint
 * - Silicone nose pads & metallic temple hinges
 */
export function AvatarGlassesSvg({ styleId, uid, className }: AvatarGlassesSvgProps) {
  const safeId = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const glareDelay = GLARE_DELAY_MAP[styleId];

  if (styleId === 'gold-aviator') {
    const lensId = `ga-lens-${safeId}`;
    const domeId = `ga-dome-${safeId}`;
    const rimId = `ga-rim-${safeId}`;
    const rimDarkId = `ga-rimd-${safeId}`;
    const glareId = `ga-glare-${safeId}`;
    const clipLId = `ga-clipl-${safeId}`;
    const clipRId = `ga-clipr-${safeId}`;
    const leftLensPath =
      'M16,14.5 Q16,10 26.5,10 L48.5,10 Q54.5,10 53.5,17 L51.8,26.5 Q49.8,34.5 38,35.5 L26,34.5 Q16.8,33.2 16,23.5 Z';
    const rightLensPath =
      'M104,14.5 Q104,10 93.5,10 L71.5,10 Q65.5,10 66.5,17 L68.2,26.5 Q70.2,34.5 82,35.5 L94,34.5 Q103.2,33.2 104,23.5 Z';

    return (
      <svg
        viewBox="0 0 120 44"
        preserveAspectRatio="xMidYMid meet"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={lensId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#020617" />
            <stop offset="30%" stopColor="#0F172A" />
            <stop offset="56%" stopColor="#0369A1" />
            <stop offset="78%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>
          <radialGradient id={domeId} cx="35%" cy="22%" r="72%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.45" />
            <stop offset="45%" stopColor="#0284C7" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0.52" />
          </radialGradient>
          <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEFCE8" />
            <stop offset="22%" stopColor="#FACC15" />
            <stop offset="55%" stopColor="#D97706" />
            <stop offset="82%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id={rimDarkId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#92400E" />
            <stop offset="100%" stopColor="#451A03" />
          </linearGradient>
          <linearGradient id={glareId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="35%" stopColor="#FEF9C3" stopOpacity="0.32" />
            <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="70%" stopColor="#BAE6FD" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <clipPath id={clipLId}>
            <path d={leftLensPath} />
          </clipPath>
          <clipPath id={clipRId}>
            <path d={rightLensPath} />
          </clipPath>
        </defs>

        {/* Soft ambient shadow cast onto face */}
        <ellipse cx="35" cy="36.5" rx="18" ry="3.2" fill="#020617" opacity="0.38" />
        <ellipse cx="85" cy="36.5" rx="18" ry="3.2" fill="#020617" opacity="0.38" />

        {/* Silicone translucent nose pads behind bridge */}
        <ellipse cx="53.5" cy="23.5" rx="2" ry="3.4" transform="rotate(-12 53.5 23.5)" fill="#E2E8F0" opacity="0.52" stroke="#94A3B8" strokeWidth="0.6" />
        <ellipse cx="66.5" cy="23.5" rx="2" ry="3.4" transform="rotate(12 66.5 23.5)" fill="#E2E8F0" opacity="0.52" stroke="#94A3B8" strokeWidth="0.6" />

        {/* Sculpted metallic temple arms with 3D underside */}
        <path d="M3,15.5 L16.5,17 L16.5,19.4 L3.5,17.4 Z" fill={`url(#${rimDarkId})`} stroke="#0F172A" strokeWidth="0.7" />
        <path d="M3,14.5 L16.5,16.2 L16.5,17.8 L3.2,15.9 Z" fill={`url(#${rimId})`} stroke="#0F172A" strokeWidth="0.6" />
        <path d="M117,15.5 L103.5,17 L103.5,19.4 L116.5,17.4 Z" fill={`url(#${rimDarkId})`} stroke="#0F172A" strokeWidth="0.7" />
        <path d="M117,14.5 L103.5,16.2 L103.5,17.8 L116.8,15.9 Z" fill={`url(#${rimId})`} stroke="#0F172A" strokeWidth="0.6" />

        {/* Double Turbo Aviator 3D Bridge */}
        <path d="M49,12.5 Q60,9 71,12.5" fill="none" stroke={`url(#${rimDarkId})`} strokeWidth="3.6" strokeLinecap="round" />
        <path d="M49,11.6 Q60,8.2 71,11.6" fill="none" stroke={`url(#${rimId})`} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M51.5,19.4 Q60,16.2 68.5,19.4" fill="none" stroke={`url(#${rimDarkId})`} strokeWidth="3.2" strokeLinecap="round" />
        <path d="M51.5,18.6 Q60,15.4 68.5,18.6" fill="none" stroke={`url(#${rimId})`} strokeWidth="1.9" strokeLinecap="round" />

        {/* Extruded 3D bottom rim depth */}
        <path d={leftLensPath} transform="translate(0, 1.5)" fill={`url(#${rimDarkId})`} stroke="#0F172A" strokeWidth="2.2" />
        <path d={rightLensPath} transform="translate(0, 1.5)" fill={`url(#${rimDarkId})`} stroke="#0F172A" strokeWidth="2.2" />

        {/* Left & Right Curved Mirror Lenses */}
        <path d={leftLensPath} fill={`url(#${lensId})`} stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
        <path d={rightLensPath} fill={`url(#${lensId})`} stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />

        {/* Convex 3D dome shading + sweeping light glare + static horizon sheen */}
        <g clipPath={`url(#${clipLId})`}>
          <path d={leftLensPath} fill={`url(#${domeId})`} />
          <path d="M16,22 Q34,26 53,21 L53,23 Q34,28 16,24 Z" fill="rgba(186,230,253,0.22)" />
          <polygon points="21,10 29,10 20,36 16,36" fill="rgba(255,255,255,0.22)" />
          <rect
            x="0"
            y="6"
            width="24"
            height="36"
            fill={`url(#${glareId})`}
            className="animate-lens-glare"
            style={{ animationDelay: glareDelay }}
          />
        </g>
        <g clipPath={`url(#${clipRId})`}>
          <path d={rightLensPath} fill={`url(#${domeId})`} />
          <path d="M67,21 Q86,26 104,22 L104,24 Q86,28 67,23 Z" fill="rgba(186,230,253,0.22)" />
          <polygon points="72,10 80,10 71,36 67,36" fill="rgba(255,255,255,0.22)" />
          <rect
            x="0"
            y="6"
            width="24"
            height="36"
            fill={`url(#${glareId})`}
            className="animate-lens-glare"
            style={{ animationDelay: glareDelay }}
          />
        </g>

        {/* Gold front bevel wire rim */}
        <path d={leftLensPath} fill="none" stroke={`url(#${rimId})`} strokeWidth="1.5" />
        <path d={rightLensPath} fill="none" stroke={`url(#${rimId})`} strokeWidth="1.5" />
        {/* Crisp top specular edge catchlights */}
        <path d="M22,10.8 Q35,9.8 47,10.8" fill="none" stroke="#FEFCE8" strokeWidth="1" strokeLinecap="round" opacity="0.92" />
        <path d="M73,10.8 Q85,9.8 98,10.8" fill="none" stroke="#FEFCE8" strokeWidth="1" strokeLinecap="round" opacity="0.92" />
        {/* Screw hinges */}
        <circle cx="15.5" cy="16.4" r="1.2" fill="#FDE68A" stroke="#0F172A" strokeWidth="0.5" />
        <circle cx="104.5" cy="16.4" r="1.2" fill="#FDE68A" stroke="#0F172A" strokeWidth="0.5" />

        {/* Corner Sparkle Glint */}
        <g
          transform="translate(26, 14)"
          className="animate-lens-sparkle"
          style={{ animationDelay: glareDelay }}
        >
          <path d="M0,-6 L1.3,-1.3 L6,0 L1.3,1.3 L0,6 L-1.3,1.3 L-6,0 L-1.3,-1.3 Z" fill="#FFFFFF" />
        </g>
      </svg>
    );
  }

  // Crystal Clear 3D optical eyeglasses (real see-through anti-reflective lenses)
  if (styleId === 'clear-vista') {
    const frameId = `cv-frame-${safeId}`;
    const frameDepthId = `cv-depth-${safeId}`;
    const glassId = `cv-glass-${safeId}`;
    const glareId = `cv-glare-${safeId}`;
    const clipLId = `cv-clipl-${safeId}`;
    const clipRId = `cv-clipr-${safeId}`;
    const leftLens =
      'M16.5,14.5 Q16.5,10 27.5,10 L46.5,10 Q53.5,10 53,18 L51.5,27.5 Q49.5,35 37,35.5 L26.5,35 Q17.2,34.2 16.5,24.5 Z';
    const rightLens =
      'M103.5,14.5 Q103.5,10 92.5,10 L73.5,10 Q66.5,10 67,18 L68.5,27.5 Q70.5,35 83,35.5 L93.5,35 Q102.8,34.2 103.5,24.5 Z';

    return (
      <svg
        viewBox="0 0 120 44"
        preserveAspectRatio="xMidYMid meet"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={frameId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#64748B" />
            <stop offset="35%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
          <linearGradient id={frameDepthId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          {/* Ultra-transparent lens tint with faint blue-green anti-reflective coating */}
          <linearGradient id={glassId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.22" />
            <stop offset="50%" stopColor="#A7F3D0" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#C4B5FD" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id={glareId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="40%" stopColor="#BAE6FD" stopOpacity="0.32" />
            <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.88" />
            <stop offset="68%" stopColor="#DDD6FE" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <clipPath id={clipLId}>
            <path d={leftLens} />
          </clipPath>
          <clipPath id={clipRId}>
            <path d={rightLens} />
          </clipPath>
        </defs>

        {/* Subtle nose pads */}
        <ellipse cx="53.8" cy="23.5" rx="1.8" ry="3" transform="rotate(-12 53.8 23.5)" fill="#F8FAFC" opacity="0.45" stroke="#94A3B8" strokeWidth="0.5" />
        <ellipse cx="66.2" cy="23.5" rx="1.8" ry="3" transform="rotate(12 66.2 23.5)" fill="#F8FAFC" opacity="0.45" stroke="#94A3B8" strokeWidth="0.5" />

        {/* 3D acetate temples */}
        <path d="M2,15.5 L16.2,17 L16.2,20 L2.5,18 Z" fill={`url(#${frameDepthId})`} stroke="#020617" strokeWidth="0.8" />
        <path d="M2,13.6 L16.2,15 L16.2,17.2 L2.2,15.8 Z" fill={`url(#${frameId})`} stroke="#020617" strokeWidth="0.8" />
        <path d="M118,15.5 L103.8,17 L103.8,20 L117.5,18 Z" fill={`url(#${frameDepthId})`} stroke="#020617" strokeWidth="0.8" />
        <path d="M118,13.6 L103.8,15 L103.8,17.2 L117.8,15.8 Z" fill={`url(#${frameId})`} stroke="#020617" strokeWidth="0.8" />

        {/* Keyhole sculpted bridge */}
        <path d="M51,16.5 Q60,12 69,16.5" fill="none" stroke={`url(#${frameDepthId})`} strokeWidth="5.4" strokeLinecap="round" />
        <path d="M51,15.6 Q60,11.2 69,15.6" fill="none" stroke={`url(#${frameId})`} strokeWidth="3.6" strokeLinecap="round" />
        <path d="M53,14 Q60,10.8 67,14" fill="none" stroke="#94A3B8" strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />

        {/* Extruded 3D dark bottom frame shadow */}
        <path d={leftLens} transform="translate(0, 1.7)" fill="none" stroke={`url(#${frameDepthId})`} strokeWidth="4.4" strokeLinejoin="round" />
        <path d={rightLens} transform="translate(0, 1.7)" fill="none" stroke={`url(#${frameDepthId})`} strokeWidth="4.4" strokeLinejoin="round" />

        {/* Transparent crystal lenses with subtle anti-reflective coating */}
        <path d={leftLens} fill={`url(#${glassId})`} />
        <path d={rightLens} fill={`url(#${glassId})`} />

        {/* Animated optical glare sweep + delicate fixed corner sheen */}
        <g clipPath={`url(#${clipLId})`}>
          <polygon points="20,10 26,10 19,35 16,35" fill="rgba(255,255,255,0.22)" />
          <path d="M22,32 Q34,34.5 46,32" fill="none" stroke="rgba(167,243,208,0.35)" strokeWidth="1.2" strokeLinecap="round" />
          <rect
            x="0"
            y="6"
            width="20"
            height="36"
            fill={`url(#${glareId})`}
            className="animate-lens-glare"
            style={{ animationDelay: glareDelay }}
          />
        </g>
        <g clipPath={`url(#${clipRId})`}>
          <polygon points="71,10 77,10 70,35 67,35" fill="rgba(255,255,255,0.22)" />
          <path d="M74,32 Q86,34.5 98,32" fill="none" stroke="rgba(196,181,253,0.35)" strokeWidth="1.2" strokeLinecap="round" />
          <rect
            x="0"
            y="6"
            width="20"
            height="36"
            fill={`url(#${glareId})`}
            className="animate-lens-glare"
            style={{ animationDelay: glareDelay }}
          />
        </g>

        {/* Sculpted 3D optical rims */}
        <path d={leftLens} fill="none" stroke={`url(#${frameId})`} strokeWidth="3.8" strokeLinejoin="round" />
        <path d={rightLens} fill="none" stroke={`url(#${frameId})`} strokeWidth="3.8" strokeLinejoin="round" />
        <path d={leftLens} fill="none" stroke="#94A3B8" strokeWidth="0.7" opacity="0.55" />
        <path d={rightLens} fill="none" stroke="#94A3B8" strokeWidth="0.7" opacity="0.55" />

        {/* Gold designer hinge rivets */}
        <circle cx="15.2" cy="15.4" r="1.2" fill="#FDE047" stroke="#020617" strokeWidth="0.5" />
        <circle cx="104.8" cy="15.4" r="1.2" fill="#FDE047" stroke="#020617" strokeWidth="0.5" />

        {/* Subtle sparkle glint */}
        <g
          transform="translate(27, 14)"
          className="animate-lens-sparkle"
          style={{ animationDelay: glareDelay }}
        >
          <path d="M0,-5.8 L1.2,-1.2 L5.8,0 L1.2,1.2 L0,5.8 L-1.2,1.2 L-5.8,0 L-1.2,-1.2 Z" fill="#FFFFFF" />
        </g>
      </svg>
    );
  }

  // Palettes for the 6 extruded 3D wrap-around shield visors (including Aero Clear transparent shield)
  const palettes: Record<
    Exclude<GlassesStyleId, 'gold-aviator' | 'clear-vista'>,
    {
      frameTop: string;
      frameMid: string;
      frameBot: string;
      frameDepth: string;
      frameHighlight: string;
      bottomRim: string;
      bottomRimDark: string;
      lensStops: Array<{ offset: string; color: string }>;
      lensOpacity?: number;
      horizonTint: string;
      sparkleColor: string;
    }
  > = {
    'neon-visor': {
      frameTop: '#C6FF4D',
      frameMid: '#7CFF2B',
      frameBot: '#2FB800',
      frameDepth: '#196B00',
      frameHighlight: '#F1FFBD',
      bottomRim: '#F8FAFC',
      bottomRimDark: '#64748B',
      lensStops: [
        { offset: '0%', color: '#FF3B30' },
        { offset: '16%', color: '#FF2D87' },
        { offset: '35%', color: '#9D1BFF' },
        { offset: '55%', color: '#1D4ED8' },
        { offset: '70%', color: '#06B6D4' },
        { offset: '84%', color: '#22C55E' },
        { offset: '93%', color: '#FACC15' },
        { offset: '100%', color: '#F97316' },
      ],
      horizonTint: 'rgba(255,255,255,0.28)',
      sparkleColor: '#FFFFFF',
    },
    'cyber-magenta': {
      frameTop: '#FF8FD1',
      frameMid: '#FF2E93',
      frameBot: '#B80C60',
      frameDepth: '#660535',
      frameHighlight: '#FFE4F4',
      bottomRim: '#FDE68A',
      bottomRimDark: '#92400E',
      lensStops: [
        { offset: '0%', color: '#2E1065' },
        { offset: '24%', color: '#7E22CE' },
        { offset: '48%', color: '#EC4899' },
        { offset: '74%', color: '#F97316' },
        { offset: '100%', color: '#FDE047' },
      ],
      horizonTint: 'rgba(255,232,248,0.26)',
      sparkleColor: '#FFF5FB',
    },
    'ice-chrome': {
      frameTop: '#FFFFFF',
      frameMid: '#CBD5E1',
      frameBot: '#64748B',
      frameDepth: '#334155',
      frameHighlight: '#FFFFFF',
      bottomRim: '#7DD3FC',
      bottomRimDark: '#0369A1',
      lensStops: [
        { offset: '0%', color: '#0F172A' },
        { offset: '22%', color: '#0284C7' },
        { offset: '48%', color: '#67E8F9' },
        { offset: '68%', color: '#E0F2FE' },
        { offset: '86%', color: '#2563EB' },
        { offset: '100%', color: '#1E3A8A' },
      ],
      horizonTint: 'rgba(224,242,254,0.34)',
      sparkleColor: '#FFFFFF',
    },
    'solar-fire': {
      frameTop: '#FDBA74',
      frameMid: '#F97316',
      frameBot: '#B91C1C',
      frameDepth: '#641010',
      frameHighlight: '#FFEDD5',
      bottomRim: '#FDE047',
      bottomRimDark: '#A16207',
      lensStops: [
        { offset: '0%', color: '#7F1D1D' },
        { offset: '26%', color: '#EF4444' },
        { offset: '50%', color: '#F97316' },
        { offset: '76%', color: '#FACC15' },
        { offset: '100%', color: '#FEF08A' },
      ],
      horizonTint: 'rgba(255,247,237,0.30)',
      sparkleColor: '#FFFBEB',
    },
    'matrix-emerald': {
      frameTop: '#64748B',
      frameMid: '#1E293B',
      frameBot: '#090D16',
      frameDepth: '#020617',
      frameHighlight: '#94A3B8',
      bottomRim: '#6EE7B7',
      bottomRimDark: '#047857',
      lensStops: [
        { offset: '0%', color: '#022C22' },
        { offset: '28%', color: '#047857' },
        { offset: '52%', color: '#10B981' },
        { offset: '76%', color: '#A3E635' },
        { offset: '100%', color: '#06B6D4' },
      ],
      horizonTint: 'rgba(209,250,229,0.28)',
      sparkleColor: '#ECFDF5',
    },
    'clear-visor': {
      frameTop: '#FFFFFF',
      frameMid: '#E2E8F0',
      frameBot: '#94A3B8',
      frameDepth: '#475569',
      frameHighlight: '#FFFFFF',
      bottomRim: '#67E8F9',
      bottomRimDark: '#0284C7',
      lensStops: [
        { offset: '0%', color: '#E0F2FE' },
        { offset: '35%', color: '#FFFFFF' },
        { offset: '68%', color: '#A5F3FC' },
        { offset: '100%', color: '#DDD6FE' },
      ],
      lensOpacity: 0.24,
      horizonTint: 'rgba(255,255,255,0.20)',
      sparkleColor: '#FFFFFF',
    },
  };

  const p = palettes[styleId];
  const lensGradId = `sh-lens-${safeId}`;
  const domeGradId = `sh-dome-${safeId}`;
  const frameGradId = `sh-frame-${safeId}`;
  const frameDepthId = `sh-depth-${safeId}`;
  const rimGradId = `sh-rim-${safeId}`;
  const glareGradId = `sh-glare-${safeId}`;
  const clipId = `sh-clip-${safeId}`;

  const outerFramePath =
    'M12,12.2 C31,2.8 89,2.8 108,12.2 L106.2,26 C104.6,34.5 95.5,38.4 82.8,38.4 L71.8,37.2 C66.6,36.4 64.4,26.8 60,26.8 C55.6,26.8 53.4,36.4 48.2,37.2 L37.2,38.4 C24.5,38.4 15.4,34.5 13.8,26 Z';
  const lensPath =
    'M16,13.5 C34,6.4 86,6.4 104,13.5 L102,25.2 C100.5,33.2 93,36.5 82,36.5 L73,35.5 C68,35 65.5,24.4 60,24.4 C54.5,24.4 52,35 47,35.5 L38,36.5 C27,36.5 19.5,33.2 18,25.2 Z';

  return (
    <svg
      viewBox="0 0 120 44"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={lensGradId} x1="0%" y1="12%" x2="100%" y2="88%">
          {p.lensStops.map((s) => (
            <stop key={s.offset} offset={s.offset} stopColor={s.color} />
          ))}
        </linearGradient>
        {/* Convex spherical polycarbonate shading */}
        <radialGradient id={domeGradId} cx="42%" cy="22%" r="74%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.04" />
          <stop offset="86%" stopColor="#020617" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.58" />
        </radialGradient>
        <linearGradient id={frameGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={p.frameTop} />
          <stop offset="46%" stopColor={p.frameMid} />
          <stop offset="100%" stopColor={p.frameBot} />
        </linearGradient>
        <linearGradient id={frameDepthId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={p.frameBot} />
          <stop offset="100%" stopColor={p.frameDepth} />
        </linearGradient>
        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={p.bottomRimDark} />
          <stop offset="22%" stopColor={p.bottomRim} />
          <stop offset="50%" stopColor="#FFFFFF" />
          <stop offset="78%" stopColor={p.bottomRim} />
          <stop offset="100%" stopColor={p.bottomRimDark} />
        </linearGradient>
        <linearGradient id={glareGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="72%" stopColor="#E0F2FE" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <clipPath id={clipId}>
          <path d={lensPath} />
        </clipPath>
      </defs>

      {/* Soft cast shadow underneath glasses on Leo's cheekbones */}
      <path
        d="M16,32 C24,41 44,41.5 52,33 M68,33 C76,41.5 96,41 104,32"
        fill="none"
        stroke="#020617"
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.28"
      />

      {/* Translucent silicone nose pads tucked inside bridge cutout */}
      <ellipse cx="53" cy="27.5" rx="2.1" ry="3.2" transform="rotate(-14 53 27.5)" fill="#F1F5F9" opacity="0.48" stroke="#64748B" strokeWidth="0.5" />
      <ellipse cx="67" cy="27.5" rx="2.1" ry="3.2" transform="rotate(14 67 27.5)" fill="#F1F5F9" opacity="0.48" stroke="#64748B" strokeWidth="0.5" />

      {/* 3D Extruded Angular Temple Arms (depth wall + bright top ridge) */}
      <path
        d="M16,13.5 L1.4,16 C0.5,16.4 0.5,18.2 1.6,19.4 L5.2,20.8 L16.8,19.2 Z"
        fill={`url(#${frameDepthId})`}
        stroke="#0B1120"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M16.5,11.2 L1.6,14.2 C0.6,14.5 0.6,16.2 1.8,16.8 L16.5,15.6 Z"
        fill={`url(#${frameGradId})`}
        stroke="#0B1120"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M104,13.5 L118.6,16 C119.5,16.4 119.5,18.2 118.4,19.4 L114.8,20.8 L103.2,19.2 Z"
        fill={`url(#${frameDepthId})`}
        stroke="#0B1120"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M103.5,11.2 L118.4,14.2 C119.4,14.5 119.4,16.2 118.2,16.8 L103.5,15.6 Z"
        fill={`url(#${frameGradId})`}
        stroke="#0B1120"
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Thick 3D Extruded Outer Frame Side-Wall / Underside */}
      <path
        d={outerFramePath}
        transform="translate(0, 1.8)"
        fill={`url(#${frameDepthId})`}
        stroke="#020617"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Front Sculpted Frame Face */}
      <path
        d={outerFramePath}
        fill={`url(#${frameGradId})`}
        stroke="#0B1120"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />

      {/* Recessed Inner Gasket Shadow surrounding the visor lens */}
      <path d={lensPath} fill="#020617" opacity={p.lensOpacity ? '0.08' : '0.72'} />

      {/* Main Curved Visor Lens (opaque mirror or crystal clear transparent shield) */}
      <path
        d={lensPath}
        fill={`url(#${lensGradId})`}
        fillOpacity={p.lensOpacity ?? 1}
        stroke="#0B1120"
        strokeWidth="1.3"
      />

      {/* 3D Glass Reflections, Horizon Band, Animated Sunlight Sweep */}
      <g clipPath={`url(#${clipId})`}>
        {/* Spherical convex shading (ultra light on transparent lens) */}
        <path d={lensPath} fill={`url(#${domeGradId})`} opacity={p.lensOpacity ? '0.28' : '1'} />

        {/* Subtle curved horizon reflection band across the shield */}
        <path
          d="M14,22.5 C36,19.5 84,19.5 106,22.5 L106,25.5 C84,22.8 36,22.8 14,25.5 Z"
          fill={p.horizonTint}
        />

        {/* Crisp fixed secondary glass reflections */}
        <polygon points="22,6 32,6 20,38 13,38" fill="rgba(255,255,255,0.22)" />
        <polygon points="36,6 41,6 29,38 25,38" fill="rgba(255,255,255,0.14)" />
        <polygon points="78,6 86,6 74,38 68,38" fill="rgba(255,255,255,0.16)" />

        {/* Inner deep visor overhang shadow under the thick brow */}
        <path
          d="M15,13.6 C34,6.2 86,6.2 105,13.6"
          fill="none"
          stroke="rgba(2,6,23,0.68)"
          strokeWidth="3.2"
        />

        {/* Animated Sweeping Sunlight Glare Beam */}
        <rect
          x="0"
          y="4"
          width="26"
          height="38"
          fill={`url(#${glareGradId})`}
          className="animate-lens-glare"
          style={{ animationDelay: glareDelay }}
        />
        <rect
          x="32"
          y="4"
          width="9"
          height="38"
          fill="rgba(255,255,255,0.45)"
          className="animate-lens-glare"
          style={{ animationDelay: glareDelay }}
        />

        {/* Lower inner bounce glow on lens bevel */}
        <path
          d="M21,32.5 Q34,35 45,31.5"
          fill="none"
          stroke="rgba(255,255,255,0.52)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M75,31.5 Q86,35 99,32.5"
          fill="none"
          stroke="rgba(255,255,255,0.52)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      {/* Beveled Metallic / Chrome Lower Rim Trim */}
      <path
        d="M18,25.2 C19.5,33.2 27,36.5 38,36.5 L47,35.5 C52,35 54.5,24.4 60,24.4 C65.5,24.4 68,35 73,35.5 L82,36.5 C93,36.5 100.5,33.2 102,25.2"
        fill="none"
        stroke="#020617"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      />
      <path
        d="M18,25.2 C19.5,33.2 27,36.5 38,36.5 L47,35.5 C52,35 54.5,24.4 60,24.4 C65.5,24.4 68,35 73,35.5 L82,36.5 C93,36.5 100.5,33.2 102,25.2"
        fill="none"
        stroke={`url(#${rimGradId})`}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Sculpted Glossy Upper Brow Bevel Highlights */}
      <path
        d="M17,10.8 C36,3.8 84,3.8 103,10.8"
        fill="none"
        stroke={p.frameHighlight}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.92"
      />
      <path
        d="M28,7.4 C45,4.6 75,4.6 92,7.4"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.88"
      />

      {/* Metallic Side Temple Hinges + Pin Rivets */}
      <rect x="12.6" y="13.2" width="3.4" height="5.2" rx="1" fill="#0B1120" opacity="0.7" />
      <circle cx="14.3" cy="15.8" r="0.9" fill="#E2E8F0" />
      <rect x="104" y="13.2" width="3.4" height="5.2" rx="1" fill="#0B1120" opacity="0.7" />
      <circle cx="105.7" cy="15.8" r="0.9" fill="#E2E8F0" />

      {/* Four-Point Sunlight Sparkle Star Glint synced with glare sweep */}
      <g
        transform="translate(34, 14)"
        className="animate-lens-sparkle"
        style={{ animationDelay: glareDelay }}
      >
        <path
          d="M0,-7.5 L1.5,-1.5 L7.5,0 L1.5,1.5 L0,7.5 L-1.5,1.5 L-7.5,0 L-1.5,-1.5 Z"
          fill={p.sparkleColor}
          opacity="0.96"
        />
        <circle cx="0" cy="0" r="1.6" fill="#FFFFFF" />
      </g>
    </svg>
  );
}
