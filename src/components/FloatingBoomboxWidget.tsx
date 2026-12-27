import { useRef, useState } from 'react';
import type { Track } from '../data/launcherData';

interface FloatingBoomboxWidgetProps {
  open: boolean;
  onClose: () => void;
  track: Track;
  isPlaying: boolean;
  onTogglePlay: () => void;
  eq: { bass: number; mid: number; treble: number };
  onChangeEq: (next: { bass: number; mid: number; treble: number }) => void;
}

export function FloatingBoomboxWidget({
  open,
  onClose,
  track,
  isPlaying,
  onTogglePlay,
  eq,
  onChangeEq,
}: FloatingBoomboxWidgetProps) {
  const [pos, setPos] = useState({ left: 16, top: 88 });
  const [size, setSize] = useState({ width: 300, height: 245 });
  const modeRef = useRef<'drag' | 'resize' | null>(null);
  const startRef = useRef({ x: 0, y: 0, left: 0, top: 0, width: 0, height: 0 });

  if (!open) return null;

  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    modeRef.current = 'drag';
    startRef.current = {
      x: e.clientX,
      y: e.clientY,
      left: pos.left,
      top: pos.top,
      width: size.width,
      height: size.height,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onResizeStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    modeRef.current = 'resize';
    startRef.current = {
      x: e.clientX,
      y: e.clientY,
      left: pos.left,
      top: pos.top,
      width: size.width,
      height: size.height,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!modeRef.current) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    if (modeRef.current === 'drag') {
      setPos({
        left: Math.max(8, Math.min(window.innerWidth - size.width - 8, startRef.current.left + dx)),
        top: Math.max(8, Math.min(window.innerHeight - 100, startRef.current.top + dy)),
      });
    } else {
      setSize({
        width: Math.max(230, Math.min(440, startRef.current.width + dx)),
        height: Math.max(200, Math.min(360, startRef.current.height + dy)),
      });
    }
  };

  const onPointerUp = () => {
    modeRef.current = null;
  };

  return (
    <div
      role="dialog"
      aria-label="Boombox Mini-Mixer Flottante"
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      className="fixed z-50 rounded-2xl bg-tile-slate/75 backdrop-blur-md border-2 border-gold-frame/85 shadow-2xl flex flex-col overflow-hidden"
      style={{
        left: `${pos.left}px`,
        top: `${pos.top}px`,
        width: `${size.width}px`,
        height: `${size.height}px`,
      }}
    >
      {/* Draggable Handle Bar */}
      <div
        onPointerDown={onDragStart}
        className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-tile-slate/85 border-b border-gold-frame/50 cursor-move select-none touch-none"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="material-symbols-outlined text-title-sm text-gold-bright" aria-hidden="true">
            drag_indicator
          </span>
          <span className="font-display text-title-sm text-gold-bright truncate">Boombox 3D</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi widget Boombox"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-crimson-cta text-on-crimson-cta cursor-pointer hover:brightness-110"
        >
          <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
            close
          </span>
        </button>
      </div>

      {/* Live EQ Mixer Deck */}
      <div className="flex-1 p-3 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2 bg-card-slate/80 rounded-xl p-2.5 border border-gold-frame/50">
          <div className="min-w-0">
            <div className="font-display text-title-sm text-gold-bright truncate">{track.title}</div>
            <div className="font-label text-[11px] text-dark-tertiary">
              {isPlaying ? `In onda · ${track.bpm} BPM` : 'In pausa · Mixer 3D'}
            </div>
          </div>
          <button
            type="button"
            onClick={onTogglePlay}
            className="glass-pill-soft rounded-full bg-emerald-live text-on-emerald-live px-3 py-1 font-label text-label-sm cursor-pointer shrink-0 hover:brightness-105"
          >
            {isPlaying ? 'Pausa' : 'Play'}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 flex-1">
          {([
            { key: 'bass', label: 'BASSI', val: eq.bass },
            { key: 'mid', label: 'MEDI', val: eq.mid },
            { key: 'treble', label: 'ALTI', val: eq.treble },
          ] as const).map((band) => (
            <label
              key={band.key}
              className="bg-ink-dark/65 rounded-xl p-2 flex flex-col items-center justify-between gap-1.5 border border-gold-frame/35"
            >
              <span className="font-label text-[10px] text-gold-bright tracking-wide">
                {band.label}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={band.val}
                onChange={(e) =>
                  onChangeEq({ ...eq, [band.key]: Number(e.target.value) })
                }
                className="w-full accent-amber-400 cursor-pointer"
              />
              <span className="font-mono text-[10px] text-ink-light tabular-nums">
                {band.val}%
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Bottom-Right Resize Handle */}
      <div
        onPointerDown={onResizeStart}
        aria-label="Ridimensiona widget Boombox"
        className="absolute bottom-0 right-0 z-10 flex h-5 w-5 items-end justify-end p-0.5 cursor-nwse-resize text-gold-bright touch-none select-none"
      >
        <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
          south_east
        </span>
      </div>
    </div>
  );
}
