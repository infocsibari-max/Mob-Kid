import { useEffect, useState } from 'react';
import { type PortalEntry } from '../data/launcherData';
import { audioSynth } from '../utils/audioSynth';

interface SafeWebPortalProps {
  entry: PortalEntry | null;
  onClose: () => void;
  onAddPoints: (amount: number, reason: string) => void;
}

export function SafeWebPortal({ entry, onClose, onAddPoints }: SafeWebPortalProps) {
  const [iframeKey, setIframeKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showFallback, setShowFallback] = useState(false);
  const [miniScore, setMiniScore] = useState(0);
  const [targetPos, setTargetPos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    if (!entry) return;
    setIsLoading(true);
    setShowFallback(false);
    setIframeKey((k) => k + 1);
  }, [entry]);

  if (!entry) return null;

  const isGame = entry.category === 'game';

  const handleTapStar = () => {
    const nextScore = miniScore + 10;
    setMiniScore(nextScore);
    audioSynth.playChime('sparkle');
    setTargetPos({
      x: 15 + Math.floor(Math.random() * 70),
      y: 20 + Math.floor(Math.random() * 60),
    });
    if (nextScore % 30 === 0) {
      onAddPoints(15, `${entry.title}: +15 pt bonus!`);
    }
  };

  const handleReload = () => {
    setIsLoading(true);
    setShowFallback(false);
    setIframeKey((k) => k + 1);
    audioSynth.playChime('pop');
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-dark-background animate-portal-reveal">
      {/* Safe Browser Top Bar */}
      <div className="bg-card-slate border-b-2 border-gold-frame px-2.5 py-2 flex items-center justify-between gap-2 shadow-lg shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="glass-pill-soft flex items-center gap-1 rounded-full bg-gold-bright text-ink-dark px-2.5 py-1 font-label text-label-sm cursor-pointer shrink-0 hover:brightness-105"
        >
          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
            arrow_back
          </span>
          <span>Home</span>
        </button>

        <a
          href={entry.url}
          target="_blank"
          rel="noopener noreferrer"
          className="engrave-3d-dark flex-1 min-w-0 rounded-full bg-tile-slate hover:bg-tile-slate-hover px-3 py-1 flex items-center gap-1.5 no-underline"
          title={`Apri ${entry.url}`}
        >
          <span className="material-symbols-outlined text-label-sm text-emerald-live shrink-0" aria-hidden="true">
            verified_user
          </span>
          <span className="font-mono text-[11px] text-dark-on-surface truncate">
            {entry.url}
          </span>
        </a>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleReload}
            aria-label="Ricarica"
            className="engrave-3d-dark flex h-7 w-7 items-center justify-center rounded-full bg-tile-slate hover:bg-tile-slate-hover text-ink-light cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              refresh
            </span>
          </button>

          {isGame && (
            <button
              type="button"
              onClick={() => setShowFallback((v) => !v)}
              className={`engrave-3d-dark hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-label text-label-sm cursor-pointer ${
                showFallback ? 'bg-gold-bright text-ink-dark' : 'bg-tile-slate text-ink-light hover:bg-tile-slate-hover'
              }`}
            >
              <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                {showFallback ? 'public' : 'sports_esports'}
              </span>
              <span>{showFallback ? 'Apri Gioco' : 'Mini Sfida'}</span>
            </button>
          )}

          <a
            href={entry.url}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-pill-soft inline-flex items-center gap-1 rounded-full bg-emerald-live text-on-emerald-live px-2.5 py-1 font-label text-label-sm no-underline hover:brightness-105"
            aria-label={`Apri ${entry.title} in una nuova scheda`}
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              open_in_new
            </span>
            <span className="hidden sm:inline">Apri</span>
          </a>
        </div>
      </div>

      {/* Portal Content Body: Default Embedded Link View */}
      {isGame && !showFallback ? (
        <div className="relative flex-1 w-full bg-dark-surface overflow-hidden">
          {isLoading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-slate-canvas-top via-slate-canvas to-slate-canvas-bottom p-4 text-center">
              {entry.image ? (
                <div className="h-20 w-20 rounded-2xl gold-engraved-3d overflow-hidden bg-tile-slate animate-float-gentle">
                  <img
                    src={entry.image}
                    alt={entry.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <span
                  className="material-symbols-outlined text-display-lg animate-float-gentle"
                  style={{ color: entry.accentColor }}
                  aria-hidden="true"
                >
                  {entry.icon}
                </span>
              )}
              <div className="font-display text-headline-md text-gold-bright">
                Apertura {entry.title}...
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                <a
                  href={entry.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-pill inline-flex items-center gap-1.5 rounded-full bg-gold-bright text-ink-dark px-4 py-1.5 font-label text-label-sm no-underline hover:brightness-105"
                >
                  <span>Apri link diretto</span>
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    open_in_new
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => setShowFallback(true)}
                  className="engrave-3d-dark rounded-full bg-tile-slate text-ink-light px-4 py-1.5 font-label text-label-sm cursor-pointer"
                >
                  Mini Sfida
                </button>
              </div>
            </div>
          )}

          <iframe
            key={iframeKey}
            src={entry.url}
            title={entry.title}
            onLoad={() => setIsLoading(false)}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock"
            allow="autoplay; fullscreen; gamepad"
            className="h-full w-full border-0 bg-dark-surface"
          />

          {/* Compact bottom safety bar if external link blocks iframe */}
          {!isLoading && (
            <div className="pointer-events-none fixed bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
              <a
                href={entry.url}
                target="_blank"
                rel="noopener noreferrer"
                className="pointer-events-auto glass-pill-soft inline-flex items-center gap-1.5 rounded-full bg-card-slate/90 backdrop-blur-sm border border-gold-frame text-gold-bright px-3 py-1 font-label text-[11px] no-underline shadow-lg hover:bg-tile-slate"
              >
                <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                  open_in_new
                </span>
                <span>Apri {entry.title} esterno</span>
              </a>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto bg-gradient-to-b from-slate-canvas-top via-slate-canvas to-slate-canvas-bottom p-4 flex items-center justify-center">
          <div className="w-full max-w-2xl glass-card rounded-2xl bg-card-slate p-5 flex flex-col gap-4">
            <div className="flex items-center gap-4">
              {entry.image ? (
                <div className="h-20 w-20 shrink-0 rounded-xl gold-engraved-3d overflow-hidden bg-tile-slate">
                  <img
                    src={entry.image}
                    alt={entry.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div
                  className="h-16 w-16 shrink-0 rounded-xl gold-engraved-3d flex items-center justify-center bg-tile-slate"
                  style={{ color: entry.accentColor }}
                >
                  <span className="material-symbols-outlined text-display-lg" aria-hidden="true">
                    {entry.icon}
                  </span>
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="text-xs font-label font-bold text-emerald-live mb-0.5">
                  {entry.badgeText} · Browser Sicuro Mobile Kid
                </div>
                <h2 className="font-display text-headline-lg text-ink-light m-0 truncate">
                  {entry.title}
                </h2>
                <p className="font-body text-body-sm text-dark-on-surface m-0 mt-1">
                  {entry.description}
                </p>
              </div>
            </div>

            {isGame ? (
              <div className="relative h-56 w-full rounded-xl dock-recess-groove bg-tile-slate overflow-hidden select-none">
                <div className="absolute top-2.5 left-3 flex items-center gap-2 text-xs font-mono text-gold-bright">
                  <span>Mini Sfida Rapida</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{miniScore} pt</span>
                </div>
                <div className="absolute bottom-2.5 left-3 text-[11px] text-dark-on-surface/80 font-body">
                  Tocca le stelle dorate per guadagnare punti!
                </div>
                <button
                  type="button"
                  onClick={handleTapStar}
                  aria-label="Colpisci stella"
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-gold-bright text-ink-dark border-2 border-ink-dark shadow-lg cursor-pointer transition-all duration-150 hover:scale-110 active:scale-90"
                  style={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }}
                >
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    {entry.icon}
                  </span>
                </button>
              </div>
            ) : (
              <div className="rounded-xl dock-recess-groove bg-tile-slate p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 font-display text-title-md text-gold-bright">
                  <span className="material-symbols-outlined text-title-md text-emerald-live" aria-hidden="true">
                    shield
                  </span>
                  <span>Navigazione protetta attivata</span>
                </div>
                <p className="font-body text-body-sm text-dark-on-surface m-0 leading-relaxed">
                  Questo collegamento fa parte dell’elenco approvato dai genitori. I tracker pubblicitari e i link esterni non sicuri restano disattivati dentro Mobile Kid.
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={isGame ? () => setShowFallback(false) : onClose}
                className="engrave-3d-dark rounded-full bg-tile-slate hover:bg-tile-slate-hover text-ink-light px-4 py-2 font-label text-label-sm cursor-pointer"
              >
                {isGame ? 'Carica link nel Browser Sicuro' : 'Torna alla Home'}
              </button>
              <a
                href={entry.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-pill inline-flex items-center gap-1.5 rounded-full bg-gold-bright text-ink-dark px-5 py-2 font-label text-label-sm no-underline hover:brightness-105"
              >
                <span>Apri {entry.title}</span>
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  open_in_new
                </span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
