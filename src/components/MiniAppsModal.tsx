import { useEffect, useRef, useState } from 'react';
import type { MiniAppId } from '../data/launcherData';
import { audioSynth } from '../utils/audioSynth';
import {
  COMIC_STICKER_LIST,
  ComicStickerSvg,
  type ComicStickerId,
} from './ComicStickers';

interface MiniAppsModalProps {
  activeApp: MiniAppId | null;
  onClose: () => void;
  onOpenBoombox: () => void;
  onAddPoints: (amount: number, reason: string) => void;
}

const BRUSH_COLORS = ['#E11D48', '#FCD34D', '#10B981', '#38BDF8', '#8B5CF6', '#F8FAFC', '#0F172A'];
const PIANO_KEYS = [
  { note: 'DO', freq: 261.63, color: 'bg-crimson-cta text-on-crimson-cta' },
  { note: 'RE', freq: 293.66, color: 'bg-gold-frame text-ink-dark' },
  { note: 'MI', freq: 329.63, color: 'bg-gold-bright text-ink-dark' },
  { note: 'FA', freq: 349.23, color: 'bg-emerald-live text-on-emerald-live' },
  { note: 'SOL', freq: 392.0, color: 'bg-sky-action text-on-sky-action' },
  { note: 'LA', freq: 440.0, color: 'bg-dark-primary-container text-dark-on-primary-container' },
  { note: 'SI', freq: 493.88, color: 'bg-violet-creative text-ink-light' },
  { note: 'DO+', freq: 523.25, color: 'bg-ink-light text-ink-dark' },
];

const GIF_STICKERS = [
  { id: 'rocket', icon: 'rocket_launch', label: 'Razzo Turbo', color: 'text-gold-bright', anim: 'animate-bounce' },
  { id: 'star', icon: 'auto_awesome', label: 'Stella Eroe', color: 'text-sky-action', anim: 'animate-pulse' },
  { id: 'music', icon: 'music_note', label: 'Disco Beat', color: 'text-emerald-live', anim: 'animate-float-gentle' },
  { id: 'fire', icon: 'local_fire_department', label: 'Drago Fuoco', color: 'text-crimson-cta', anim: 'animate-bounce' },
  { id: 'game', icon: 'sports_esports', label: 'Pro Gamer', color: 'text-violet-creative', anim: 'animate-pulse' },
  { id: 'pets', icon: 'pets', label: 'Super Micio', color: 'text-gold-frame', anim: 'animate-float-gentle' },
];

const APP_TITLES: Record<MiniAppId, { title: string; icon: string }> = {
  disegno: { title: 'Studio Disegno di Leo', icon: 'palette' },
  quaderno: { title: 'Quaderno Appunti', icon: 'menu_book' },
  gif: { title: 'Galleria GIF & Sticker', icon: 'gif_box' },
  diario: { title: 'Diario Segreto', icon: 'edit_note' },
  musica: { title: 'Pad Ritmico & Musica', icon: 'music_note' },
  tastiera: { title: 'Tastiera Pianoforte', icon: 'dialpad' },
};

export function MiniAppsModal({ activeApp, onClose, onOpenBoombox, onAddPoints }: MiniAppsModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const [brushColor, setBrushColor] = useState(BRUSH_COLORS[1]);
  const [brushSize, setBrushSize] = useState(6);
  const [notes, setNotes] = useState<string>(() => localStorage.getItem('mk_quaderno') || 'Compiti di oggi:\n- Tabellina del 7\n- Disegnare il razzo di Moby');
  const [diaryText, setDiaryText] = useState('');
  const [diaryEntries, setDiaryEntries] = useState<Array<{ id: string; date: string; text: string }>>(() => {
    try {
      const saved = localStorage.getItem('mk_diary');
      return saved ? JSON.parse(saved) : [{ id: '1', date: 'Oggi', text: 'Ho sbloccato il timbro Egitto nel passaporto!' }];
    } catch {
      return [];
    }
  });
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [selectedGif, setSelectedGif] = useState<string>(GIF_STICKERS[0].id);
  const [selectedComic, setSelectedComic] = useState<ComicStickerId>('boom');

  useEffect(() => {
    if (activeApp === 'disegno' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#182C3B';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [activeApp]);

  if (!activeApp) return null;

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const endDraw = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.fillStyle = '#182C3B';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  };

  const saveCanvas = () => {
    if (!canvasRef.current) return;
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/png');
    a.download = 'disegno-leo.png';
    a.click();
    audioSynth.playChime('success');
    onAddPoints(10, 'Disegno salvato! +10 pt');
  };

  const saveNotebook = () => {
    localStorage.setItem('mk_quaderno', notes);
    audioSynth.playChime('success');
    onAddPoints(5, 'Appunti salvati! +5 pt');
  };

  const addDiaryEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!diaryText.trim()) return;
    const next = [
      { id: String(Date.now()), date: new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }), text: diaryText.trim() },
      ...diaryEntries,
    ];
    setDiaryEntries(next);
    localStorage.setItem('mk_diary', JSON.stringify(next));
    setDiaryText('');
    audioSynth.playChime('success');
    onAddPoints(5, 'Pagina diario salvata! +5 pt');
  };

  const meta = APP_TITLES[activeApp];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-background/75 backdrop-blur-sm p-3">
      <div className="glass-card w-full max-w-md rounded-2xl bg-card-slate overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between gap-2 px-4 py-3 bg-tile-slate border-b border-gold-frame/50">
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined text-headline-sm text-gold-bright" aria-hidden="true">
              {meta.icon}
            </span>
            <h3 className="font-display text-headline-sm text-gold-bright truncate m-0">
              {meta.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi app"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-crimson-cta text-on-crimson-cta cursor-pointer hover:brightness-110"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex flex-col gap-3">
          {activeApp === 'disegno' && (
            <>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5">
                  {BRUSH_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setBrushColor(c)}
                      aria-label={`Colore ${c}`}
                      className={`h-6 w-6 rounded-full cursor-pointer border-2 ${
                        brushColor === c ? 'border-gold-bright scale-115' : 'border-ink-dark'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <input
                  type="range"
                  min={2}
                  max={18}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  aria-label="Spessore pennello"
                  className="w-20 accent-amber-400"
                />
              </div>
              <canvas
                ref={canvasRef}
                width={380}
                height={240}
                onPointerDown={startDraw}
                onPointerMove={moveDraw}
                onPointerUp={endDraw}
                onPointerLeave={endDraw}
                className="w-full rounded-xl border-2 border-gold-frame touch-none cursor-crosshair bg-[#182C3B]"
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="engrave-3d-dark rounded-full bg-tile-slate text-ink-light px-4 py-1.5 font-label text-label-sm cursor-pointer"
                >
                  Pulisci
                </button>
                <button
                  type="button"
                  onClick={saveCanvas}
                  className="glass-pill rounded-full bg-emerald-live text-on-emerald-live px-4 py-1.5 font-label text-label-sm cursor-pointer"
                >
                  Salva PNG
                </button>
              </div>
            </>
          )}

          {activeApp === 'quaderno' && (
            <>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={7}
                className="w-full rounded-xl dock-recess-groove bg-tile-slate p-3 font-body text-body-md text-ink-light focus:outline-none focus:border-gold-bright resize-none"
                placeholder="Scrivi qui i tuoi appunti..."
              />
              <button
                type="button"
                onClick={saveNotebook}
                className="self-end glass-pill rounded-full bg-gold-bright text-ink-dark px-5 py-1.5 font-label text-label-sm cursor-pointer"
              >
                Salva Quaderno
              </button>
            </>
          )}

          {activeApp === 'gif' && (
            <div className="flex flex-col gap-3">
              {/* Live selected comic sticker radial preview */}
              <div className="relative rounded-xl border border-gold-frame/50 bg-gradient-to-b from-slate-canvas-top to-ink-dark h-28 flex items-center justify-center overflow-hidden">
                <div
                  key={selectedComic}
                  className="animate-moby-pop flex items-center justify-center"
                >
                  <ComicStickerSvg
                    id={selectedComic}
                    uid="gallery-hero"
                    className="h-24 w-36 drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
                  />
                </div>
                <span className="absolute top-2 left-2 rounded-full bg-ink-dark/85 border border-gold-frame/50 px-2 py-0.5 font-label text-[9px] text-gold-bright">
                  Sticker Default
                </span>
              </div>

              {/* All 12 isolated comic stickers as default stickers */}
              <div className="flex flex-col gap-1.5">
                <span className="font-display text-title-sm text-gold-bright">
                  Fumetti Default ({COMIC_STICKER_LIST.length})
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {COMIC_STICKER_LIST.map((st) => {
                    const isSelected = selectedComic === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setSelectedComic(st.id);
                          audioSynth.playChime(st.id === 'boom' || st.id === 'crash' ? 'drum' : 'sparkle');
                        }}
                        aria-pressed={isSelected}
                        className={`engrave-3d-dark rounded-xl bg-tile-slate p-1.5 flex flex-col items-center gap-1 cursor-pointer transition-all ${
                          isSelected
                            ? `ring-2 ${st.accentClass} bg-tile-slate-hover scale-[1.03]`
                            : 'hover:bg-tile-slate-hover'
                        }`}
                      >
                        <ComicStickerSvg
                          id={st.id}
                          uid={`grid-${st.id}`}
                          className="w-full h-12 drop-shadow-[0_2px_4px_rgba(0,0,0,0.55)]"
                        />
                        <span className="font-label text-[9px] leading-none text-ink-light">
                          {st.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Animated Icon Badges */}
              <div className="flex flex-col gap-1.5 border-t border-gold-frame/30 pt-2.5">
                <span className="font-display text-title-sm text-dark-on-surface">
                  Icone Animate
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {GIF_STICKERS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setSelectedGif(g.id);
                        audioSynth.playChime('sparkle');
                      }}
                      className={`engrave-3d-dark rounded-xl bg-tile-slate p-2.5 flex flex-col items-center gap-1.5 cursor-pointer transition-transform ${
                        selectedGif === g.id ? 'ring-2 ring-gold-bright scale-105' : 'hover:bg-tile-slate-hover'
                      }`}
                    >
                      <span className={`material-symbols-outlined text-headline-lg ${g.color} ${g.anim}`} aria-hidden="true">
                        {g.icon}
                      </span>
                      <span className="font-label text-[9px] text-ink-light">{g.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeApp === 'diario' && (
            <>
              <form onSubmit={addDiaryEntry} className="flex items-center gap-2">
                <input
                  type="text"
                  value={diaryText}
                  onChange={(e) => setDiaryText(e.target.value)}
                  placeholder="Scrivi un pensiero di oggi..."
                  className="flex-1 rounded-full bg-tile-slate border border-gold-frame/60 px-3 py-2 text-xs font-body text-ink-light focus:outline-none focus:border-gold-bright"
                />
                <button
                  type="submit"
                  className="glass-pill rounded-full bg-emerald-live text-on-emerald-live px-4 py-2 font-label text-label-sm cursor-pointer shrink-0"
                >
                  Aggiungi
                </button>
              </form>
              <div className="flex flex-col gap-2 max-h-56 overflow-y-auto">
                {diaryEntries.map((entry) => (
                  <div key={entry.id} className="rounded-xl bg-tile-slate border border-gold-frame/40 p-2.5 flex flex-col gap-0.5">
                    <span className="font-mono text-[10px] text-gold-bright">{entry.date}</span>
                    <span className="font-body text-body-sm text-ink-light">{entry.text}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeApp === 'musica' && (
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Kick Boom', icon: 'graphic_eq', sound: 'drum' as const, cls: 'bg-crimson-cta text-on-crimson-cta' },
                  { label: 'Sparkle Synth', icon: 'auto_awesome', sound: 'sparkle' as const, cls: 'bg-gold-bright text-ink-dark' },
                  { label: 'Pop Beat', icon: 'bubble_chart', sound: 'pop' as const, cls: 'bg-sky-action text-on-sky-action' },
                  { label: 'Fanfara', icon: 'celebration', sound: 'success' as const, cls: 'bg-emerald-live text-on-emerald-live' },
                ].map((pad) => (
                  <button
                    key={pad.label}
                    type="button"
                    onClick={() => audioSynth.playChime(pad.sound)}
                    className={`glass-pill rounded-xl p-4 flex flex-col items-center gap-1.5 cursor-pointer active:scale-95 transition-transform ${pad.cls}`}
                  >
                    <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                      {pad.icon}
                    </span>
                    <span className="font-label text-label-sm">{pad.label}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBoombox();
                }}
                className="glass-pill rounded-full bg-gold-frame text-ink-dark py-2 font-label text-label-sm cursor-pointer"
              >
                Apri Boombox Mini-Mixer 3D
              </button>
            </div>
          )}

          {activeApp === 'tastiera' && (
            <div className="flex flex-col gap-2">
              <p className="font-body text-body-sm text-dark-on-surface m-0">
                Tocca i tasti colorati per suonare la tua melodia!
              </p>
              <div className="grid grid-cols-4 gap-2">
                {PIANO_KEYS.map((k) => (
                  <button
                    key={k.note}
                    type="button"
                    onClick={() => {
                      setActiveKey(k.note);
                      audioSynth.playNote(k.freq);
                      window.setTimeout(() => setActiveKey(null), 180);
                    }}
                    className={`glass-pill rounded-xl h-20 flex items-end justify-center pb-2 font-display text-title-md cursor-pointer transition-transform ${
                      k.color
                    } ${activeKey === k.note ? 'scale-95 brightness-125' : 'hover:brightness-105'}`}
                  >
                    {k.note}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
