import { useEffect, useRef } from 'react';
import { ASSETS } from '../data/launcherData';

interface GameLaunchOverlayProps {
  active: boolean;
}

export function GameLaunchOverlay({ active }: GameLaunchOverlayProps) {
  const burstRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active || !burstRef.current) return;
    const layer = burstRef.current;
    const timer = window.setTimeout(() => {
      layer.innerHTML = '';
      const colors = ['#FCD34D', '#F59E0B', '#38BDF8', '#E11D48', '#10B981', '#F8FAFC'];
      for (let i = 0; i < 28; i++) {
        const p = document.createElement('span');
        const angle = (Math.PI * 2 * i) / 28 + (Math.random() * 0.2 - 0.1);
        const dist = 70 + Math.random() * 120;
        const lx = Math.round(Math.cos(angle) * dist);
        const ly = Math.round(Math.sin(angle) * dist);
        const lrot = `${Math.round(Math.random() * 480 - 240)}deg`;
        const size = `${7 + Math.floor(Math.random() * 8)}px`;
        p.className = `launch-particle ${i % 3 === 0 ? 'rounded-sm' : 'rounded-full'}`;
        p.style.width = size;
        p.style.height = size;
        p.style.backgroundColor = colors[i % colors.length];
        p.style.boxShadow = `0 0 8px ${colors[i % colors.length]}`;
        p.style.setProperty('--lx', `${lx}px`);
        p.style.setProperty('--ly', `${ly}px`);
        p.style.setProperty('--lrot', lrot);
        layer.appendChild(p);
      }
    }, 390);
    return () => {
      window.clearTimeout(timer);
      layer.innerHTML = '';
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 z-[60] pointer-events-none flex items-center justify-center bg-slate-canvas-bottom/40 backdrop-blur-[2px]"
      aria-hidden="true"
    >
      <div className="relative flex items-center justify-center">
        <div
          className="animate-launch-shockwave absolute h-24 w-24 rounded-full border-gold-bright"
          style={{ animationDelay: '0.38s' }}
        />
        <div ref={burstRef} className="absolute inset-0 overflow-visible" />
        <div className="animate-avatar-expand-explode relative h-24 w-24 rounded-full gold-engraved-3d bg-tile-slate overflow-hidden shadow-[0_0_24px_rgba(251,191,36,0.75)]">
          <img
            src={ASSETS.leoAvatar}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-top scale-110"
          />
        </div>
      </div>
    </div>
  );
}
