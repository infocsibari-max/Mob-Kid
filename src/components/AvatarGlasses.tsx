export type GlassesStyleId =
  | 'neon-visor'
  | 'cyber-magenta'
  | 'ice-chrome'
  | 'solar-fire'
  | 'matrix-emerald'
  | 'gold-aviator';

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
];

interface AvatarGlassesSvgProps {
  styleId: GlassesStyleId;
  uid: string;
  className?: string;
}

/**
 * Shared wrap-around sports shield visor inspired by neon holographic reference shades,
 * plus the double-bridge Turbo Gold aviator variant.
 */
export function AvatarGlassesSvg({ styleId, uid, className }: AvatarGlassesSvgProps) {
  const safeId = uid.replace(/[^a-zA-Z0-9_-]/g, '');

  if (styleId === 'gold-aviator') {
    const lensId = `ga-lens-${safeId}`;
    const rimId = `ga-rim-${safeId}`;
    return (
      <svg viewBox="0 0 120 44" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={lensId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="38%" stopColor="#0C4A6E" />
            <stop offset="72%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#312E81" />
          </linearGradient>
          <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <path d="M5,15 L18,17" stroke={`url(#${rimId})`} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M115,15 L102,17" stroke={`url(#${rimId})`} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M50,12 Q60,9 70,12" fill="none" stroke={`url(#${rimId})`} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M52,19 Q60,16 68,19" fill="none" stroke={`url(#${rimId})`} strokeWidth="2.4" strokeLinecap="round" />
        <path
          d="M16,14 Q16,10 26,10 L49,10 Q55,10 54,17 L52,26 Q50,34 38,35 L26,34 Q17,33 16,23 Z"
          fill={`url(#${lensId})`}
          stroke="#0F172A"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M17.5,14.5 Q17.5,11.5 26,11.5 L48.5,11.5 Q53,11.5 52.5,17 L50.5,25.5 Q48.8,32.5 38,33.5 L26.5,32.5 Q18.5,31.5 17.5,23 Z"
          fill="none"
          stroke={`url(#${rimId})`}
          strokeWidth="1.5"
        />
        <path
          d="M104,14 Q104,10 94,10 L71,10 Q65,10 66,17 L68,26 Q70,34 82,35 L94,34 Q103,33 104,23 Z"
          fill={`url(#${lensId})`}
          stroke="#0F172A"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M102.5,14.5 Q102.5,11.5 94,11.5 L71.5,11.5 Q67,11.5 67.5,17 L69.5,25.5 Q71.2,32.5 82,33.5 L93.5,32.5 Q101.5,31.5 102.5,23 Z"
          fill="none"
          stroke={`url(#${rimId})`}
          strokeWidth="1.5"
        />
        <polygon points="22,13 29,13 21,30 18,25" fill="rgba(255,255,255,0.42)" />
        <polygon points="33,13 37,13 27,31 24,31" fill="rgba(186,230,253,0.34)" />
        <polygon points="73,13 80,13 72,30 69,25" fill="rgba(255,255,255,0.42)" />
        <polygon points="84,13 88,13 78,31 75,31" fill="rgba(186,230,253,0.34)" />
        <path d="M22,31 L42,32" stroke="#38BDF8" strokeWidth="1.3" strokeLinecap="round" opacity="0.72" />
        <path d="M78,32 L98,31" stroke="#38BDF8" strokeWidth="1.3" strokeLinecap="round" opacity="0.72" />
      </svg>
    );
  }

  // Palettes for the 5 wrap-around shield visors
  const palettes: Record<
    Exclude<GlassesStyleId, 'gold-aviator'>,
    {
      frameTop: string;
      frameBot: string;
      frameHighlight: string;
      bottomRim: string;
      lensStops: Array<{ offset: string; color: string }>;
      sheenColor: string;
    }
  > = {
    'neon-visor': {
      frameTop: '#A3FF12',
      frameBot: '#39D300',
      frameHighlight: '#E7FF9C',
      bottomRim: '#E2E8F0',
      lensStops: [
        { offset: '0%', color: '#FF3B30' },
        { offset: '18%', color: '#FF2D87' },
        { offset: '36%', color: '#A81BFF' },
        { offset: '55%', color: '#1D4ED8' },
        { offset: '70%', color: '#06B6D4' },
        { offset: '84%', color: '#22C55E' },
        { offset: '94%', color: '#FACC15' },
        { offset: '100%', color: '#F97316' },
      ],
      sheenColor: 'rgba(255,255,255,0.44)',
    },
    'cyber-magenta': {
      frameTop: '#FF5CB8',
      frameBot: '#D91A78',
      frameHighlight: '#FFD1EB',
      bottomRim: '#FDE68A',
      lensStops: [
        { offset: '0%', color: '#2E1065' },
        { offset: '24%', color: '#7E22CE' },
        { offset: '48%', color: '#EC4899' },
        { offset: '74%', color: '#F97316' },
        { offset: '100%', color: '#FDE047' },
      ],
      sheenColor: 'rgba(255,240,250,0.46)',
    },
    'ice-chrome': {
      frameTop: '#F8FAFC',
      frameBot: '#94A3B8',
      frameHighlight: '#FFFFFF',
      bottomRim: '#38BDF8',
      lensStops: [
        { offset: '0%', color: '#0F172A' },
        { offset: '22%', color: '#0284C7' },
        { offset: '48%', color: '#67E8F9' },
        { offset: '68%', color: '#E0F2FE' },
        { offset: '88%', color: '#2563EB' },
        { offset: '100%', color: '#1E3A8A' },
      ],
      sheenColor: 'rgba(255,255,255,0.58)',
    },
    'solar-fire': {
      frameTop: '#FB923C',
      frameBot: '#DC2626',
      frameHighlight: '#FED7AA',
      bottomRim: '#FDE047',
      lensStops: [
        { offset: '0%', color: '#7F1D1D' },
        { offset: '26%', color: '#EF4444' },
        { offset: '50%', color: '#F97316' },
        { offset: '76%', color: '#FACC15' },
        { offset: '100%', color: '#FEF08A' },
      ],
      sheenColor: 'rgba(255,251,235,0.48)',
    },
    'matrix-emerald': {
      frameTop: '#334155',
      frameBot: '#090D16',
      frameHighlight: '#64748B',
      bottomRim: '#34D399',
      lensStops: [
        { offset: '0%', color: '#022C22' },
        { offset: '30%', color: '#047857' },
        { offset: '54%', color: '#10B981' },
        { offset: '76%', color: '#A3E635' },
        { offset: '100%', color: '#06B6D4' },
      ],
      sheenColor: 'rgba(236,253,245,0.42)',
    },
  };

  const p = palettes[styleId];
  const lensGradId = `sh-lens-${safeId}`;
  const frameGradId = `sh-frame-${safeId}`;
  const rimGradId = `sh-rim-${safeId}`;
  const clipId = `sh-clip-${safeId}`;

  // Iconic wrap-around shield geometry matching the neon visor reference
  const lensPath =
    'M16,13.5 C34,6.5 86,6.5 104,13.5 L102,25 C100.5,33 93,36.5 82,36.5 L73,35.5 C68,35 65.5,24.5 60,24.5 C54.5,24.5 52,35 47,35.5 L38,36.5 C27,36.5 19.5,33 18,25 Z';

  return (
    <svg viewBox="0 0 120 44" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={lensGradId} x1="0%" y1="15%" x2="100%" y2="85%">
          {p.lensStops.map((s) => (
            <stop key={s.offset} offset={s.offset} stopColor={s.color} />
          ))}
        </linearGradient>
        <linearGradient id={frameGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={p.frameTop} />
          <stop offset="100%" stopColor={p.frameBot} />
        </linearGradient>
        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={p.bottomRim} stopOpacity="0.95" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="100%" stopColor={p.bottomRim} stopOpacity="0.95" />
        </linearGradient>
        <clipPath id={clipId}>
          <path d={lensPath} />
        </clipPath>
      </defs>

      {/* Chunky Angular Sports Temple Arms tapering back */}
      <path
        d="M17,11.5 L2,14.5 C0.8,14.8 0.5,16.5 1.2,17.8 L4.5,19.2 L17.5,18.2 Z"
        fill={`url(#${frameGradId})`}
        stroke="#0B1120"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M103,11.5 L118,14.5 C119.2,14.8 119.5,16.5 118.8,17.8 L115.5,19.2 L102.5,18.2 Z"
        fill={`url(#${frameGradId})`}
        stroke="#0B1120"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Sculpted Wrap-Around Shield Frame Outer Silhouette */}
      <path
        d="M13,12.5 C32,3.5 88,3.5 107,12.5 L105.5,25.5 C104,34 95,38 82.5,38 L72,37 C66.8,36.2 64.5,26.8 60,26.8 C55.5,26.8 53.2,36.2 48,37 L37.5,38 C25,38 16,34 14.5,25.5 Z"
        fill={`url(#${frameGradId})`}
        stroke="#0B1120"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Nose-bridge Inner Bevel Accent */}
      <path
        d="M52,27 Q60,20.5 68,27"
        fill="none"
        stroke={p.frameHighlight}
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Iridescent Mirror Shield Lens */}
      <path d={lensPath} fill={`url(#${lensGradId})`} stroke="#0B1120" strokeWidth="1.4" />

      {/* Glossy Angled Mirror Reflections clipped to lens */}
      <g clipPath={`url(#${clipId})`}>
        <polygon points="24,6 37,6 24,38 13,38" fill={p.sheenColor} />
        <polygon points="41,6 47,6 34,38 28,38" fill="rgba(255,255,255,0.22)" />
        <polygon points="73,6 85,6 70,38 62,38" fill="rgba(255,255,255,0.26)" />
        {/* Crisp top inner visor shadow for depth */}
        <path
          d="M15,13.5 C34,6.5 86,6.5 105,13.5"
          fill="none"
          stroke="rgba(15,23,42,0.45)"
          strokeWidth="2.5"
        />
        {/* Bottom internal reflection flare */}
        <path
          d="M22,32 Q35,34 45,31"
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M75,31 Q85,34 98,32"
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      {/* Chrome / Metallic Lower Rim Trim */}
      <path
        d="M18,25 C19.5,33 27,36.5 38,36.5 L47,35.5 C52,35 54.5,24.5 60,24.5 C65.5,24.5 68,35 73,35.5 L82,36.5 C93,36.5 100.5,33 102,25"
        fill="none"
        stroke={`url(#${rimGradId})`}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Thick Glossy Top Brow Specular Highlight */}
      <path
        d="M19,10.5 C38,4.2 82,4.2 101,10.5"
        fill="none"
        stroke={p.frameHighlight}
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.92"
      />
      {/* Left & Right Temple Hinges */}
      <rect x="13.5" y="13" width="3" height="5" rx="1" fill="#0B1120" opacity="0.55" />
      <rect x="103.5" y="13" width="3" height="5" rx="1" fill="#0B1120" opacity="0.55" />
    </svg>
  );
}
