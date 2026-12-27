import { useRef, useState } from 'react';
import { audioSynth } from '../utils/audioSynth';
import { ComicStickerSvg } from './ComicStickers';

export const MONSTER_TRUCK_ASSET = '/assets/aistudio/image_6a30068c.png';

interface MonsterTruckMicTrackProps {
  micEnabled: boolean;
  onMicPopupOpen: () => void;
  onTriggerConfetti: (originX: number, originY: number) => void;
  onAddPoints: (amount: number, reason: string) => void;
  onCrashImpact?: () => void;
}

export function MonsterTruckMicTrack({
  micEnabled,
  onMicPopupOpen,
  onTriggerConfetti,
  onAddPoints,
  onCrashImpact,
}: MonsterTruckMicTrackProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const truckRef = useRef<HTMLDivElement>(null);
  const targetMicRef = useRef<HTMLButtonElement>(null);
  const crashCountRef = useRef(0);
  const [racing, setRacing] = useState(false);
  const [showSkids, setShowSkids] = useState(false);
  const [activeBurst, setActiveBurst] = useState<'boom' | 'crash' | null>(null);
  const [shake, setShake] = useState(false);

  const launchTruck = () => {
    if (racing) return;
    const track = trackRef.current;
    const truck = truckRef.current;
    const micBtn = targetMicRef.current;
    if (!track || !truck || !micBtn) {
      onMicPopupOpen();
      return;
    }

    setRacing(true);
    setShowSkids(true);
    audioSynth.playMonsterTruck('rev');

    const truckRect = truck.getBoundingClientRect();
    const micRect = micBtn.getBoundingClientRect();
    const travelX = Math.max(80, micRect.left - truckRect.left - truckRect.width * 0.56);
    const impactX = micRect.left + micRect.width * 0.5;
    const impactY = micRect.top + micRect.height * 0.5;

    // Brief wheelie rev, then launch screeching across the lane
    window.setTimeout(() => {
      audioSynth.playMonsterTruck('skid');
    }, 170);

    const start = performance.now();
    const duration = 760;

    const step = (now: number) => {
      const raw = Math.min((now - start) / duration, 1);

      let curX = 0;
      let curY = 0;
      let rot = 0;
      let scaleX = 1;
      let scaleY = 1;

      if (raw < 0.22) {
        // Rear up on back wheels revving!
        const p = raw / 0.22;
        curX = -4 * Math.sin(p * Math.PI);
        rot = -12 * Math.sin(p * Math.PI * 0.65);
        scaleX = 1 + p * 0.06;
        scaleY = 1 - p * 0.04;
      } else {
        // Rocket rightward across asphalt toward the mic icon
        const p = (raw - 0.22) / 0.78;
        const accel = p * p * (3 - 2 * p);
        curX = travelX * accel;
        curY = -Math.sin(p * Math.PI) * 8 + Math.sin(p * Math.PI * 6) * 2.2;
        rot = -8 * (1 - p) + Math.sin(p * Math.PI * 4) * 3.5;
        scaleX = 1 + Math.sin(p * Math.PI) * 0.1;
        scaleY = 1 - Math.sin(p * Math.PI) * 0.05;
      }

      if (truckRef.current) {
        truckRef.current.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
      }

      if (raw < 1) {
        requestAnimationFrame(step);
      } else {
        // CRASH IMPACT! Alternate BOOM! and CRASH! radially
        const nextSticker: 'boom' | 'crash' = crashCountRef.current % 2 === 0 ? 'boom' : 'crash';
        crashCountRef.current += 1;
        setActiveBurst(nextSticker);
        setShake(true);
        audioSynth.playMonsterTruck('crash');
        onTriggerConfetti(impactX, impactY);
        onCrashImpact?.();
        onAddPoints(
          10,
          nextSticker === 'boom'
            ? 'Monster Truck BOOM! Microfono pronto +10 pt'
            : 'Monster Truck CRASH! Microfono pronto +10 pt'
        );

        // Rebound bounce backward slightly after slamming the mic
        if (truckRef.current) {
          truckRef.current.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
          truckRef.current.style.transform = `translate3d(${(travelX - 18).toFixed(1)}px, -2px, 0) rotate(-7deg) scale(0.95, 1.07)`;
        }

        window.setTimeout(() => {
          setShake(false);
          onMicPopupOpen();
        }, 380);

        window.setTimeout(() => {
          if (truckRef.current) {
            truckRef.current.style.transition = 'transform 420ms ease-out';
            truckRef.current.style.transform = 'translate3d(0, 0, 0) rotate(0deg) scale(1, 1)';
          }
          setActiveBurst(null);
          setShowSkids(false);
        }, 760);

        window.setTimeout(() => {
          if (truckRef.current) {
            truckRef.current.style.transition = '';
          }
          setRacing(false);
        }, 1180);
      }
    };

    requestAnimationFrame(step);
  };

  return (
    <div
      ref={trackRef}
      className={`relative rounded-xl border-2 border-gold-frame/80 overflow-visible h-[60px] flex items-center justify-between px-2 shadow-[0_3px_10px_rgba(9,13,22,0.45)] ${
        shake ? 'animate-truck-shake' : ''
      }`}
      style={{
        background: 'linear-gradient(180deg, #F8FAFC 0%, #FFF7ED 54%, #FED7AA 72%, #334155 74%, #1E293B 100%)',
      }}
      aria-label="Pista Monster Truck Attiva Microfono"
    >
      {/* Subtle asphalt dashed center stripe */}
      <div
        className="pointer-events-none absolute left-2 right-2 bottom-[6px] h-[2px] opacity-65"
        style={{
          backgroundImage: 'repeating-linear-gradient(90deg, #FCD34D 0 10px, transparent 10px 18px)',
        }}
        aria-hidden="true"
      />

      {/* Rubber tire skid marks streaking behind the truck when launching */}
      {showSkids && (
        <div
          className="animate-skid-reveal pointer-events-none absolute left-10 right-12 bottom-[5px] h-[11px] z-[5]"
          aria-hidden="true"
        >
          <div className="absolute top-0 left-0 right-0 h-[4px] rounded-full bg-gradient-to-r from-ink-dark/95 via-ink-dark/75 to-amber-500/40" />
          <div className="absolute bottom-0 left-2 right-1 h-[3.5px] rounded-full bg-gradient-to-r from-ink-dark/90 via-ink-dark/65 to-orange-500/35" />
          <div className="absolute top-[3px] left-6 right-10 h-[2px] bg-gradient-to-r from-orange-400/80 to-transparent blur-[1px]" />
        </div>
      )}

      {/* Left Cluster: Monster Truck (using attached user illustration blended seamlessly) + "Attiva microfono" trigger */}
      <div className="relative z-20 flex items-center gap-1.5 min-w-0">
        <div
          ref={truckRef}
          onClick={launchTruck}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              launchTruck();
            }
          }}
          aria-label="Lancia il Monster Truck verso il microfono"
          className={`relative shrink-0 h-[56px] w-[66px] cursor-pointer flex items-end justify-center gpu-layer ${
            !racing ? 'animate-truck-idle' : ''
          }`}
        >
          {/* Billowing Exhaust Smoke Puffs rising behind the truck */}
          <span
            className={`pointer-events-none absolute left-[-4px] top-[14px] h-4 w-4 rounded-full bg-slate-300/85 blur-[1px] ${
              racing ? 'animate-exhaust-smoke' : 'opacity-40 animate-exhaust-smoke'
            }`}
            style={{ animationDuration: racing ? '0.45s' : '1.4s' }}
            aria-hidden="true"
          />
          <span
            className={`pointer-events-none absolute left-[-10px] top-[20px] h-3.5 w-3.5 rounded-full bg-slate-400/80 blur-[1px] ${
              racing ? 'animate-exhaust-smoke' : 'opacity-30 animate-exhaust-smoke'
            }`}
            style={{ animationDelay: '0.2s', animationDuration: racing ? '0.42s' : '1.5s' }}
            aria-hidden="true"
          />
          {racing && (
            <span
              className="pointer-events-none absolute left-[-16px] top-[10px] h-5 w-5 rounded-full bg-amber-200/80 blur-[1.5px] animate-exhaust-smoke"
              style={{ animationDelay: '0.1s', animationDuration: '0.4s' }}
              aria-hidden="true"
            />
          )}

          {/* User-attached Monster Truck artwork — mix-blend-multiply removes white backdrop cleanly */}
          <img
            src={MONSTER_TRUCK_ASSET}
            alt="Monster Truck"
            draggable={false}
            className="h-[58px] w-[68px] max-w-none object-contain mix-blend-multiply -mb-1 drop-shadow-[0_2px_2px_rgba(15,23,42,0.35)] select-none"
          />
        </div>

        <button
          type="button"
          onClick={launchTruck}
          disabled={racing}
          className="glass-pill-soft shrink-0 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 border border-ink-dark px-2.5 py-1 font-display text-[11px] leading-none text-ink-dark flex items-center gap-1 cursor-pointer hover:brightness-105 active:scale-95 transition-transform disabled:opacity-75 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
            mic
          </span>
          <span>Attiva microfono</span>
        </button>
      </div>

      {/* Radial alternating BOOM! / CRASH! Comic Sticker Impact */}
      {activeBurst && (
        <div
          className="pointer-events-none absolute right-[26px] top-1/2 z-40"
          aria-hidden="true"
        >
          {/* Expanding radial starburst rays */}
          <svg
            viewBox="0 0 120 120"
            className="animate-radial-rays absolute left-1/2 top-1/2 h-[108px] w-[108px]"
          >
            <g stroke={activeBurst === 'boom' ? '#FACC15' : '#EF4444'} strokeWidth="4" strokeLinecap="round">
              <line x1="60" y1="4" x2="60" y2="26" />
              <line x1="60" y1="94" x2="60" y2="116" />
              <line x1="4" y1="60" x2="26" y2="60" />
              <line x1="94" y1="60" x2="116" y2="60" />
              <line x1="20" y1="20" x2="36" y2="36" />
              <line x1="84" y1="84" x2="100" y2="100" />
              <line x1="100" y1="20" x2="84" y2="36" />
              <line x1="36" y1="84" x2="20" y2="100" />
            </g>
            <circle
              cx="60"
              cy="60"
              r="34"
              fill="none"
              stroke="#FEFCE8"
              strokeWidth="3"
              opacity="0.85"
            />
          </svg>
          {/* Isolated Comic Sticker (alternates BOOM! ↔ CRASH!) */}
          <div className="animate-comic-burst absolute left-1/2 top-1/2">
            <ComicStickerSvg
              id={activeBurst}
              uid="truck-impact"
              className="h-[68px] w-[96px] drop-shadow-[0_5px_9px_rgba(9,13,22,0.82)]"
            />
          </div>
        </div>
      )}

      {/* Right Target: Microphone Collision Goal Icon */}
      <button
        ref={targetMicRef}
        type="button"
        onClick={onMicPopupOpen}
        aria-label={micEnabled ? 'Microfono attivo - Apri controlli' : 'Microfono spento - Apri controlli'}
        className={`relative z-30 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-ink-dark cursor-pointer transition-all shadow-md ${
          activeBurst
            ? 'scale-125 bg-crimson-cta text-on-crimson-cta ring-4 ring-gold-bright/90'
            : micEnabled
              ? 'bg-emerald-live text-on-emerald-live hover:brightness-105'
              : 'bg-slate-600 text-ink-light hover:bg-slate-500'
        }`}
      >
        <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
          {micEnabled ? 'mic' : 'mic_off'}
        </span>
      </button>
    </div>
  );
}

interface MicControlPopupProps {
  open: boolean;
  micEnabled: boolean;
  onSetMic: (enabled: boolean) => void;
  onClose: () => void;
}

export function MicControlPopup({
  open,
  micEnabled,
  onSetMic,
  onClose,
}: MicControlPopupProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-background/75 backdrop-blur-sm p-4">
      <div className="glass-card w-full max-w-xs rounded-2xl bg-card-slate overflow-hidden flex flex-col">
        <div className="flex items-center justify-between gap-2 px-4 py-3 bg-tile-slate border-b border-gold-frame/50">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-headline-sm text-gold-bright" aria-hidden="true">
              settings_voice
            </span>
            <h3 className="font-display text-headline-sm text-gold-bright m-0">
              Microfono Moby
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi pop-up microfono"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-crimson-cta text-on-crimson-cta cursor-pointer hover:brightness-110"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-5 flex flex-col items-center gap-4">
          <div
            className={`relative flex h-20 w-20 items-center justify-center rounded-full border-4 border-ink-dark shadow-xl transition-all ${
              micEnabled
                ? 'bg-emerald-live text-on-emerald-live'
                : 'bg-slate-600 text-ink-light/85'
            }`}
          >
            {micEnabled && (
              <span className="pointer-events-none absolute inset-0 rounded-full border-2 border-emerald-300 animate-ping opacity-60" />
            )}
            <span className="material-symbols-outlined text-[40px]" aria-hidden="true">
              {micEnabled ? 'mic' : 'mic_off'}
            </span>
          </div>

          <div className="text-center">
            <div className="font-display text-headline-sm text-ink-light">
              {micEnabled ? 'Microfono ON' : 'Microfono OFF'}
            </div>
            <p className="font-body text-body-sm text-dark-on-surface m-0 mt-0.5">
              {micEnabled
                ? 'Pronto ad ascoltare la voce di Leo!'
                : 'Microfono disattivato in sicurezza.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 w-full">
            <button
              type="button"
              onClick={() => {
                onSetMic(true);
                audioSynth.playChime('sparkle');
              }}
              aria-pressed={micEnabled}
              className={`rounded-full py-2.5 font-display text-label-md border-2 border-ink-dark cursor-pointer transition-all ${
                micEnabled
                  ? 'bg-emerald-live text-on-emerald-live shadow-lg scale-[1.03]'
                  : 'bg-tile-slate text-dark-on-surface hover:bg-tile-slate-hover'
              }`}
            >
              ON
            </button>
            <button
              type="button"
              onClick={() => {
                onSetMic(false);
                audioSynth.playChime('pop');
              }}
              aria-pressed={!micEnabled}
              className={`rounded-full py-2.5 font-display text-label-md border-2 border-ink-dark cursor-pointer transition-all ${
                !micEnabled
                  ? 'bg-crimson-cta text-on-crimson-cta shadow-lg scale-[1.03]'
                  : 'bg-tile-slate text-dark-on-surface hover:bg-tile-slate-hover'
              }`}
            >
              OFF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
