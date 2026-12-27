import { useRef, useState } from 'react';
import { ASSETS, type Translations } from '../data/launcherData';
import { audioSynth } from '../utils/audioSynth';
import { AnchoredAvatar, DEFAULT_GLASSES_FIT, type GlassesFit } from './AnchoredAvatar';
import type { GlassesStyleId } from './AvatarGlasses';

export interface AvatarAccessories {
  shield: boolean;
  aura: boolean;
  glasses: boolean;
  glassesStyle?: GlassesStyleId;
  magicFilter: boolean;
  petCat: boolean;
}

interface HeroStageProps {
  t: Translations;
  points: number;
  flightActive: boolean;
  accessories: AvatarAccessories;
  glassesFit?: GlassesFit;
  onToggleAccessory: (key: keyof AvatarAccessories) => void;
  onTriggerFlight: () => void;
  onOpenAvatarStudio: () => void;
  onOpenPainter: () => void;
  onOpenGenius: () => void;
  onOpenExplore: () => void;
  onOpenPortal: (slug: string) => void;
  onAddPoints: (amount: number, reason: string) => void;
}

export function HeroStage({
  t,
  points,
  flightActive,
  accessories,
  glassesFit = DEFAULT_GLASSES_FIT,
  onToggleAccessory,
  onTriggerFlight,
  onOpenAvatarStudio,
  onOpenPainter,
  onOpenGenius,
  onOpenExplore,
  onOpenPortal,
  onAddPoints,
}: HeroStageProps) {
  const [zoom, setZoom] = useState(1);
  const [avatarPos, setAvatarPos] = useState<{ x: number; y: number }>(() => {
    try {
      const raw = localStorage.getItem('mk_avatar_pos');
      if (!raw) return { x: 0, y: 0 };
      const parsed = JSON.parse(raw) as { x?: number; y?: number };
      return {
        x: typeof parsed.x === 'number' && Number.isFinite(parsed.x) ? parsed.x : 0,
        y: typeof parsed.y === 'number' && Number.isFinite(parsed.y) ? parsed.y : 0,
      };
    } catch {
      return { x: 0, y: 0 };
    }
  });
  const [draggingAvatar, setDraggingAvatar] = useState(false);
  const [openDrawer, setOpenDrawer] = useState<'canali' | 'giochi' | null>(null);
  const [reaction, setReaction] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragOriginRef = useRef<{ pointerX: number; pointerY: number; startX: number; startY: number } | null>(null);

  const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

  const saveAvatarPos = (next: { x: number; y: number }) => {
    setAvatarPos(next);
    try {
      localStorage.setItem('mk_avatar_pos', JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  };

  const resetAvatarView = () => {
    setZoom(1);
    saveAvatarPos({ x: 0, y: 0 });
    audioSynth.playChime('pop');
  };

  // Perspective scale from vertical depth:
  // Up (negative y) = behind / farther away (smaller).
  // Down (positive y) = forward / closer (larger, cropped to half-body close-up).
  const depthScale =
    avatarPos.y < 0
      ? clamp(1 + avatarPos.y / 210, 0.46, 1)
      : clamp(1 + avatarPos.y / 165, 1, 2.05);
  const effectiveScale = Number((zoom * depthScale).toFixed(3));
  const isMoved = avatarPos.x !== 0 || avatarPos.y !== 0 || zoom !== 1;
  const leoInFrontOfCat = avatarPos.y > 16;

  const toggleDrawer = (which: 'canali' | 'giochi') => {
    setOpenDrawer((prev) => (prev === which ? null : which));
  };

  const triggerReaction = (icon: string, sound: 'sparkle' | 'pop' | 'drum' | 'success', pts = 0, label = '') => {
    audioSynth.playChime(sound);
    setReaction(icon);
    if (pts > 0) onAddPoints(pts, label);
    window.setTimeout(() => setReaction(null), 900);
  };

  return (
    <section className="flex flex-col -mt-1" aria-label="Palcoscenico Eroe di Leo">
      {/* Top Row: Greeting + Raised Top-Right Shoulder */}
      <div className="relative z-20 flex items-end justify-between gap-2">
        <h2 className="font-display font-bold text-[10px] leading-none text-ink-light drop-shadow-[0_1px_2px_rgba(9,13,22,0.75)] pl-[28px] pr-1 pb-1.5 whitespace-nowrap">
          {t.afternoon}
        </h2>
        <div className="hero-shoulder-frame relative -mt-[10px] -mb-[7px] pb-[4px] w-auto shrink-0 rounded-t-2xl bg-card-slate border-[2.5px] border-b-0 border-gold-frame px-2 pt-1.5 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={onTriggerFlight}
            className="glass-pill group inline-flex items-center gap-1 rounded-full bg-gold-bright text-ink-dark pl-1.5 pr-2 py-1 cursor-pointer transition-transform duration-state-change ease-state-change hover:brightness-105 active:translate-y-0.5 overflow-visible shrink-0"
          >
            <span className="relative flex items-center justify-center -my-1.5 -ml-0.5 h-6 w-7 overflow-visible shrink-0">
              <svg
                viewBox="0 0 64 44"
                className="animate-glider-fly relative z-10 h-6 w-7 overflow-visible drop-shadow-[0_3px_4px_rgba(9,13,22,0.55)] group-hover:scale-110 transition-transform"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="glider-red-l" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FDA4AF" />
                    <stop offset="28%" stopColor="#EF4444" />
                    <stop offset="100%" stopColor="#991B1B" />
                  </linearGradient>
                  <linearGradient id="glider-red-r" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F43F5E" />
                    <stop offset="45%" stopColor="#DC2626" />
                    <stop offset="100%" stopColor="#7F1D1D" />
                  </linearGradient>
                  <linearGradient id="glider-gold-l" x1="15%" y1="0%" x2="85%" y2="100%">
                    <stop offset="0%" stopColor="#FEF9C3" />
                    <stop offset="35%" stopColor="#FACC15" />
                    <stop offset="100%" stopColor="#D97706" />
                  </linearGradient>
                  <linearGradient id="glider-gold-r" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FDE047" />
                    <stop offset="50%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#B45309" />
                  </linearGradient>
                  <linearGradient id="glider-metal" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#E2E8F0" />
                    <stop offset="50%" stopColor="#FFFFFF" />
                    <stop offset="100%" stopColor="#94A3B8" />
                  </linearGradient>
                </defs>
                <polygon points="8,11 32,29 56,11 32,21" fill="rgba(9,13,22,0.55)" />
                <polygon points="4,8 32,26 32,16" fill="url(#glider-red-l)" stroke="#0F172A" strokeWidth="1.6" strokeLinejoin="round" />
                <polygon points="60,8 32,26 32,16" fill="url(#glider-red-r)" stroke="#0F172A" strokeWidth="1.6" strokeLinejoin="round" />
                <polygon points="15,8 32,26 32,16" fill="url(#glider-gold-l)" stroke="#0F172A" strokeWidth="1.4" strokeLinejoin="round" />
                <polygon points="49,8 32,26 32,16" fill="url(#glider-gold-r)" stroke="#0F172A" strokeWidth="1.4" strokeLinejoin="round" />
                <line x1="6" y1="8.5" x2="31" y2="24.5" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="58" y1="8.5" x2="33" y2="24.5" stroke="rgba(254,240,138,0.65)" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="32" y1="15" x2="32" y2="27" stroke="url(#glider-metal)" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="32" cy="26" r="2.2" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.2" />
                <polyline points="23,21 19,37 45,37 41,21" fill="none" stroke="#0F172A" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
                <polyline points="23,21 19,37 45,37 41,21" fill="none" stroke="url(#glider-metal)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="font-label font-extrabold text-[10px] leading-none whitespace-nowrap">
              {t.fly}
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggleDrawer('giochi')}
            className="glass-pill inline-flex items-center gap-1 rounded-full bg-emerald-live text-on-emerald-live px-2 py-1 cursor-pointer shrink-0 transition-transform duration-state-change ease-state-change hover:brightness-105 active:translate-y-0.5"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              sports_esports
            </span>
            <span className="font-label font-extrabold text-[10px] leading-none whitespace-nowrap">
              {t.games}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAvatarStudio}
            aria-label="Personalizza avatar"
            className="glass-pill flex h-7 w-7 items-center justify-center rounded-full bg-dark-primary-container text-dark-on-primary-container cursor-pointer shrink-0 transition-transform duration-state-change ease-state-change hover:brightness-105 active:translate-y-0.5"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              checkroom
            </span>
          </button>
        </div>
      </div>

      <div className="glass-card relative z-10 rounded-2xl rounded-tr-none bg-card-slate px-gutter-md pt-gutter-md pb-0 overflow-hidden flex flex-col gap-gutter-md">
        {/* High-Impact Hero Visual Stage */}
        <div
          ref={stageRef}
          className={`relative rounded-xl border-x-[2.5px] border-y-0 border-gold-frame overflow-hidden bg-tile-slate min-h-[276px] md:min-h-[320px] flex items-end justify-center shadow-[0_8px_16px_rgba(9,13,22,0.45)] transition-all duration-300 ${
            accessories.magicFilter ? 'saturate-150 contrast-110' : ''
          }`}
        >
          <img
            src={ASSETS.heroBg}
            alt="Sfondo metropolitana graffiti di Leo"
            referrerPolicy="no-referrer"
            className={`absolute inset-0 h-full w-full object-cover will-change-transform ${
              flightActive ? 'animate-bg-parallax-rl' : ''
            }`}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark-surface via-transparent to-transparent opacity-70" />
          {accessories.magicFilter && (
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-violet-creative/25 via-transparent to-sky-action/25" />
          )}

          {/* Simulated Wind & Clouds Overlay During Flight */}
          {flightActive && (
            <svg
              viewBox="0 0 360 260"
              className="animate-wind-clouds-rl pointer-events-none absolute inset-0 z-10 h-full w-full"
              aria-hidden="true"
            >
              <g fill="#F8FAFC" opacity="0.88">
                <path d="M230,52 C230,42 242,36 252,40 C258,30 274,30 280,40 C292,38 302,48 298,58 C306,62 304,74 292,74 L232,74 C222,74 220,58 230,52 Z" />
                <path d="M60,82 C60,74 70,68 78,72 C84,64 98,64 102,72 C112,70 120,78 116,86 C122,90 120,98 110,98 L62,98 C54,98 52,86 60,82 Z" opacity="0.78" />
                <path d="M280,148 C280,140 290,136 298,138 C304,130 316,130 322,138 C330,136 338,144 334,152 L282,152 C274,152 272,148 280,148 Z" opacity="0.72" />
              </g>
              <g stroke="#38BDF8" strokeLinecap="round" fill="none" opacity="0.85">
                <line x1="210" y1="68" x2="320" y2="68" strokeWidth="3" />
                <line x1="40" y1="118" x2="145" y2="118" strokeWidth="2.5" stroke="#FEF08A" />
                <line x1="170" y1="168" x2="305" y2="168" strokeWidth="3" />
                <line x1="80" y1="204" x2="195" y2="204" strokeWidth="2" stroke="#F8FAFC" />
              </g>
            </svg>
          )}

          {/* Top-Right Stage Controls */}
          <div className="absolute top-gutter-sm right-gutter-sm z-30 flex items-center gap-gutter-xs">
            {isMoved && (
              <button
                type="button"
                onClick={resetAvatarView}
                aria-label="Riporta Leo al centro"
                title="Riporta al centro"
                className="glass-pill flex h-7 w-7 items-center justify-center rounded-full bg-emerald-live text-on-emerald-live cursor-pointer hover:brightness-105"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  center_focus_strong
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.08).toFixed(2))))}
              aria-label="Ingrandisci"
              className="glass-pill flex h-7 w-7 items-center justify-center rounded-full bg-gold-bright text-ink-dark cursor-pointer hover:brightness-105"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.84, Number((z - 0.08).toFixed(2))))}
              aria-label="Riduci"
              className="glass-pill flex h-7 w-7 items-center justify-center rounded-full bg-gold-bright text-ink-dark cursor-pointer hover:brightness-105"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                remove
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleAccessory('glasses');
                audioSynth.playChime('sparkle');
              }}
              aria-label="Attiva o nascondi occhiali"
              className={`glass-pill flex h-7 w-7 items-center justify-center rounded-full cursor-pointer hover:brightness-105 ${
                accessories.glasses ? 'bg-gold-bright text-ink-dark ring-2 ring-ink-light' : 'bg-sky-action text-on-sky-action'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                eyeglasses
              </span>
            </button>
          </div>

          {/* Left Floating Effect Pills */}
          <div className="engrave-3d-dark !border-l-0 absolute left-0 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1 rounded-r-xl bg-tile-slate p-1">
            <button
              type="button"
              onClick={() => triggerReaction('music_note', 'pop')}
              aria-label="Effetto musica"
              className="glass-pill flex h-6 w-6 items-center justify-center rounded-full bg-dark-primary-container text-dark-on-primary-container cursor-pointer hover:scale-110 transition-transform"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                music_note
              </span>
            </button>
            <button
              type="button"
              onClick={() => triggerReaction('local_fire_department', 'drum')}
              aria-label="Effetto drago"
              className="glass-pill flex h-6 w-6 items-center justify-center rounded-full bg-crimson-cta text-on-crimson-cta cursor-pointer hover:scale-110 transition-transform"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                local_fire_department
              </span>
            </button>
            <button
              type="button"
              onClick={() => triggerReaction('auto_awesome', 'sparkle', 5, 'Stelle eroe +5 pt!')}
              aria-label="Effetto stelle"
              className="glass-pill flex h-6 w-6 items-center justify-center rounded-full bg-gold-bright text-ink-dark cursor-pointer hover:scale-110 transition-transform"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                auto_awesome
              </span>
            </button>
          </div>

          {/* Right Floating Effect Pills */}
          <div className="engrave-3d-dark !border-r-0 absolute right-0 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1 rounded-l-xl bg-tile-slate p-1">
            <button
              type="button"
              onClick={() => triggerReaction('sentiment_satisfied', 'success')}
              aria-label="Reazione felice"
              className="glass-pill flex h-6 w-6 items-center justify-center rounded-full bg-crimson-cta text-on-crimson-cta cursor-pointer hover:scale-110 transition-transform"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                sentiment_satisfied
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleAccessory('petCat');
                audioSynth.playChime('pop');
              }}
              aria-label="Compagno gattino"
              className={`glass-pill flex h-6 w-6 items-center justify-center rounded-full cursor-pointer hover:scale-110 transition-transform ${
                accessories.petCat ? 'bg-gold-bright text-ink-dark ring-2 ring-ink-light' : 'bg-gold-frame text-ink-dark'
              }`}
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                pets
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleAccessory('magicFilter');
                audioSynth.playChime('sparkle');
              }}
              aria-label="Effetto magia"
              className={`glass-pill flex h-6 w-6 items-center justify-center rounded-full cursor-pointer hover:scale-110 transition-transform ${
                accessories.magicFilter ? 'bg-violet-creative text-ink-light ring-2 ring-gold-bright' : 'bg-violet-creative text-on-violet-creative'
              }`}
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                auto_fix_high
              </span>
            </button>
          </div>

          {/* Reaction Popover */}
          {reaction && (
            <div className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-gold-bright text-ink-dark shadow-xl animate-moby-pop border-2 border-ink-dark">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                {reaction}
              </span>
            </div>
          )}

          {/* Central Character Focal Point: Draggable Leo with 3D Depth Perspective */}
          <div
            onPointerDown={(e) => {
              if (flightActive) return;
              (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
              dragOriginRef.current = {
                pointerX: e.clientX,
                pointerY: e.clientY,
                startX: avatarPos.x,
                startY: avatarPos.y,
              };
              setDraggingAvatar(true);
            }}
            onPointerMove={(e) => {
              if (!draggingAvatar || !dragOriginRef.current || flightActive) return;
              const stageWidth = stageRef.current?.clientWidth || 360;
              const maxX = Math.max(170, Math.round(stageWidth * 0.56));
              const nextX = clamp(
                dragOriginRef.current.startX + (e.clientX - dragOriginRef.current.pointerX),
                -maxX,
                maxX
              );
              const nextY = clamp(
                dragOriginRef.current.startY + (e.clientY - dragOriginRef.current.pointerY),
                -115,
                165
              );
              setAvatarPos({ x: Math.round(nextX), y: Math.round(nextY) });
            }}
            onPointerUp={() => {
              if (!draggingAvatar) return;
              setDraggingAvatar(false);
              dragOriginRef.current = null;
              saveAvatarPos(avatarPos);
            }}
            onPointerCancel={() => {
              setDraggingAvatar(false);
              dragOriginRef.current = null;
            }}
            onDoubleClick={resetAvatarView}
            title="Trascina Leo avanti, indietro o ai lati (doppio tocco per centrare)"
            className={`relative flex items-end justify-center gap-gutter-sm px-gutter-lg pt-gutter-md touch-none select-none will-change-transform ${
              leoInFrontOfCat ? 'z-20' : 'z-10'
            } ${
              flightActive
                ? 'animate-avatar-flight'
                : draggingAvatar
                  ? 'cursor-grabbing'
                  : 'cursor-grab transition-transform duration-150 ease-out'
            }`}
            style={{
              transform: flightActive
                ? undefined
                : `translate3d(${avatarPos.x}px, ${avatarPos.y}px, 0) scale(${effectiveScale})`,
              transformOrigin: 'center bottom',
            }}
          >
            {accessories.aura && (
              <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 h-48 w-48 rounded-full bg-gold-bright/25 blur-2xl" />
            )}

            <AnchoredAvatar
              heightClassName="h-52 md:h-60"
              showGlasses={accessories.glasses}
              glassesStyle={accessories.glassesStyle || 'neon-visor'}
              glassesFit={glassesFit}
              uid="hero-stage"
              alt="Avatar 3D di Leo"
              wrapperClassName={draggingAvatar ? '' : 'animate-float-gentle'}
              imgClassName={
                avatarPos.y < -25
                  ? 'drop-shadow-[0_4px_10px_rgba(9,13,22,0.45)] brightness-95'
                  : avatarPos.y > 30
                    ? 'drop-shadow-[0_14px_24px_rgba(9,13,22,0.85)]'
                    : 'drop-shadow-2xl'
              }
            />
          </div>

          {/* Cutout Companion Kitten standing at Leo's feet on the right side of the stage */}
          {accessories.petCat && (
            <div className="animate-moby-pop pointer-events-none absolute bottom-1 right-6 md:right-14 z-[15] flex items-end justify-center">
              <img
                src={ASSETS.catMascot}
                alt="Compagno gattino"
                referrerPolicy="no-referrer"
                className="cat-cutout h-[66px] md:h-[78px] w-auto object-contain bg-transparent border-0 drop-shadow-[0_6px_10px_rgba(0,0,0,0.68)]"
              />
            </div>
          )}
        </div>

        {/* 4 Hero Mode & Score Pills */}
        <div className="grid grid-cols-4 gap-gutter-xs">
          <button
            type="button"
            onClick={onOpenPainter}
            className="glass-pill rounded-full bg-crimson-cta text-on-crimson-cta py-gutter-xs px-gutter-xs flex items-center justify-center gap-gutter-xs cursor-pointer hover:brightness-110 active:translate-y-0.5 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              palette
            </span>
            <span className="font-label text-label-sm">{t.painter}</span>
          </button>
          <button
            type="button"
            onClick={onOpenGenius}
            className="glass-pill rounded-full bg-dark-primary-container text-dark-on-primary-container py-gutter-xs px-gutter-xs flex items-center justify-center gap-gutter-xs cursor-pointer hover:brightness-110 active:translate-y-0.5 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              psychology
            </span>
            <span className="font-label text-label-sm">{t.genius}</span>
          </button>
          <button
            type="button"
            onClick={onOpenExplore}
            className="glass-pill rounded-full bg-emerald-live text-on-emerald-live py-gutter-xs px-gutter-xs flex items-center justify-center gap-gutter-xs cursor-pointer hover:brightness-110 active:translate-y-0.5 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              explore
            </span>
            <span className="font-label text-label-sm">{t.explore}</span>
          </button>
          <div
            role="status"
            className="glass-pill rounded-full bg-gold-bright text-ink-dark py-gutter-xs px-gutter-xs flex items-center justify-center gap-gutter-xs whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              emoji_events
            </span>
            <span className="font-mono text-mono-sm tabular-nums">{points} pt</span>
          </div>
        </div>

        {/* Bottom-Anchored Collapsible Drawers */}
        <div className="-mx-gutter-md mt-0 border-t border-gold-frame/60 bg-tile-slate">
          {openDrawer === 'canali' && (
            <div className="border-b border-gold-frame/40 bg-card-slate/95 px-gutter-md py-gutter-sm">
              <div className="grid grid-cols-3 gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => onOpenPortal('rai-yoyo')}
                  className="engrave-3d-dark flex items-center gap-1 rounded-DEFAULT bg-tile-slate hover:bg-tile-slate-hover px-gutter-xs py-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-sm text-sky-action shrink-0" aria-hidden="true">
                    play_circle
                  </span>
                  <span className="font-label text-label-sm text-ink-light truncate">Rai Yoyo</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPortal('focus-junior')}
                  className="engrave-3d-dark flex items-center gap-1 rounded-DEFAULT bg-tile-slate hover:bg-tile-slate-hover px-gutter-xs py-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-sm text-emerald-live shrink-0" aria-hidden="true">
                    science
                  </span>
                  <span className="font-label text-label-sm text-ink-light truncate">Focus Kid</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPortal('scienza-kid')}
                  className="engrave-3d-dark flex items-center gap-1 rounded-DEFAULT bg-tile-slate hover:bg-tile-slate-hover px-gutter-xs py-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-sm text-gold-bright shrink-0" aria-hidden="true">
                    rocket_launch
                  </span>
                  <span className="font-label text-label-sm text-ink-light truncate">Spazio TV</span>
                </button>
              </div>
            </div>
          )}

          {openDrawer === 'giochi' && (
            <div className="border-b border-gold-frame/40 bg-card-slate/95 px-gutter-md py-gutter-sm">
              <div className="grid grid-cols-3 gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => onOpenPortal('park-skate')}
                  className="engrave-3d-dark flex items-center gap-1 rounded-DEFAULT bg-tile-slate hover:bg-tile-slate-hover px-gutter-xs py-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-sm text-gold-bright shrink-0" aria-hidden="true">
                    skateboarding
                  </span>
                  <span className="font-label text-label-sm text-ink-light truncate">Park Skate</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPortal('flipper')}
                  className="engrave-3d-dark flex items-center gap-1 rounded-DEFAULT bg-tile-slate hover:bg-tile-slate-hover px-gutter-xs py-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-sm text-sky-action shrink-0" aria-hidden="true">
                    stadia_controller
                  </span>
                  <span className="font-label text-label-sm text-ink-light truncate">Arcade</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenPainter}
                  className="engrave-3d-dark flex items-center gap-1 rounded-DEFAULT bg-tile-slate hover:bg-tile-slate-hover px-gutter-xs py-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-sm text-crimson-cta shrink-0" aria-hidden="true">
                    brush
                  </span>
                  <span className="font-label text-label-sm text-ink-light truncate">Pixel Art</span>
                </button>
              </div>
            </div>
          )}

          {/* Bottom-Anchored Drawer Handle Tabs */}
          <div className="grid grid-cols-2 divide-x divide-gold-frame/40">
            <button
              type="button"
              aria-expanded={openDrawer === 'canali'}
              onClick={() => toggleDrawer('canali')}
              className="bg-tile-slate hover:bg-tile-slate-hover py-gutter-sm px-gutter-sm flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors duration-state-change"
            >
              <span className="h-0.5 w-7 rounded-full bg-gold-frame/75" aria-hidden="true" />
              <span className="flex items-center justify-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md text-sky-action" aria-hidden="true">
                  smart_display
                </span>
                <span className="font-label text-label-sm text-ink-light whitespace-nowrap">
                  {t.approvedChannels}
                </span>
                <span
                  className="material-symbols-outlined text-title-sm text-dark-on-surface transition-transform duration-state-change"
                  style={{ transform: openDrawer === 'canali' ? 'rotate(180deg)' : 'rotate(0deg)' }}
                  aria-hidden="true"
                >
                  expand_less
                </span>
              </span>
            </button>
            <button
              type="button"
              aria-expanded={openDrawer === 'giochi'}
              onClick={() => toggleDrawer('giochi')}
              className="bg-tile-slate hover:bg-tile-slate-hover py-gutter-sm px-gutter-sm flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors duration-state-change"
            >
              <span className="h-0.5 w-7 rounded-full bg-gold-frame/75" aria-hidden="true" />
              <span className="flex items-center justify-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md text-gold-bright" aria-hidden="true">
                  sports_esports
                </span>
                <span className="font-label text-label-sm text-ink-light whitespace-nowrap">
                  {t.arcadeRoom}
                </span>
                <span
                  className="material-symbols-outlined text-title-sm text-dark-on-surface transition-transform duration-state-change"
                  style={{ transform: openDrawer === 'giochi' ? 'rotate(180deg)' : 'rotate(0deg)' }}
                  aria-hidden="true"
                >
                  expand_less
                </span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
