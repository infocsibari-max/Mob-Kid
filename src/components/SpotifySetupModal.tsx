import { useState } from 'react';

const DEV_CALLBACK =
  'https://ais-dev-3bih6qe57ckznao77b7prj-713179355437.europe-west3.run.app/auth/callback';
const SHARED_CALLBACK =
  'https://ais-pre-3bih6qe57ckznao77b7prj-713179355437.europe-west3.run.app/auth/callback';

interface SpotifySetupModalProps {
  open: boolean;
  onClose: () => void;
  errorMessage?: string | null;
}

export function SpotifySetupModal({ open, onClose, errorMessage }: SpotifySetupModalProps) {
  const [copied, setCopied] = useState<'dev' | 'shared' | null>(null);

  if (!open) return null;

  const copy = async (url: string, which: 'dev' | 'shared') => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(which);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-background/75 backdrop-blur-sm p-3">
      <div className="glass-card w-full max-w-md rounded-2xl bg-card-slate overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between gap-2 px-4 py-3 bg-tile-slate border-b border-gold-frame/50">
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined text-headline-sm text-emerald-live" aria-hidden="true">
              graphic_eq
            </span>
            <h3 className="font-display text-headline-sm text-gold-bright truncate m-0">
              Connessione Spotify Reale
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-crimson-cta text-on-crimson-cta cursor-pointer hover:brightness-110"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex flex-col gap-3 text-body-sm font-body text-dark-on-surface">
          {errorMessage && (
            <div className="rounded-xl bg-crimson-cta/20 border border-crimson-cta px-3 py-2 text-xs text-ink-light">
              {errorMessage}
            </div>
          )}

          <p className="m-0 leading-relaxed">
            Per attivare il login reale con Spotify, aggiungi i due Redirect URI qui sotto nella dashboard sviluppatore Spotify e imposta le credenziali in <strong>Settings &gt; Secrets</strong>.
          </p>

          <div className="flex flex-col gap-2">
            <div className="rounded-xl bg-tile-slate border border-gold-frame/40 p-2.5 flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-label text-[10px] text-gold-bright">Callback URL Sviluppo</span>
                <button
                  type="button"
                  onClick={() => copy(DEV_CALLBACK, 'dev')}
                  className="rounded-full bg-sky-action text-on-sky-action px-2 py-0.5 font-label text-[10px] cursor-pointer"
                >
                  {copied === 'dev' ? 'Copiato' : 'Copia'}
                </button>
              </div>
              <code className="font-mono text-[10px] text-ink-light break-all">
                {DEV_CALLBACK}
              </code>
            </div>

            <div className="rounded-xl bg-tile-slate border border-gold-frame/40 p-2.5 flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-label text-[10px] text-gold-bright">Callback URL Condiviso</span>
                <button
                  type="button"
                  onClick={() => copy(SHARED_CALLBACK, 'shared')}
                  className="rounded-full bg-sky-action text-on-sky-action px-2 py-0.5 font-label text-[10px] cursor-pointer"
                >
                  {copied === 'shared' ? 'Copiato' : 'Copia'}
                </button>
              </div>
              <code className="font-mono text-[10px] text-ink-light break-all">
                {SHARED_CALLBACK}
              </code>
            </div>
          </div>

          <div className="rounded-xl bg-tile-slate border border-emerald-live/40 p-3 flex flex-col gap-1 text-xs">
            <div className="font-label text-emerald-live">Variabili da aggiungere in Settings &gt; Secrets</div>
            <div className="font-mono text-ink-light">SPOTIFY_CLIENT_ID</div>
            <div className="font-mono text-ink-light">SPOTIFY_CLIENT_SECRET</div>
          </div>

          <a
            href="https://developer.spotify.com/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="glass-pill rounded-full bg-emerald-live text-on-emerald-live py-2 px-4 font-label text-label-sm no-underline text-center hover:brightness-105"
          >
            Apri Spotify Developer Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
