import { useState } from 'react';
import { ASSETS, type Track, type Translations } from '../data/launcherData';

export interface SpotifyLiveState {
  connected: boolean;
  connecting: boolean;
  userName?: string | null;
  title?: string | null;
  artist?: string | null;
  albumArt?: string | null;
  progressMs?: number;
  durationMs?: number;
  isPlaying?: boolean;
}

interface UpperBoomboxDeckProps {
  t: Translations;
  track: Track;
  isPlaying: boolean;
  progress: number;
  spotifyState: SpotifyLiveState;
  onConnectSpotify: () => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onOpenBoombox: () => void;
  onTriggerFlight: () => void;
  onOpenAvatarStudio: () => void;
}

export function UpperBoomboxDeck({
  t,
  track,
  isPlaying,
  progress,
  spotifyState,
  onConnectSpotify,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onOpenBoombox,
  onTriggerFlight,
  onOpenAvatarStudio,
}: UpperBoomboxDeckProps) {
  const [deckOpen, setDeckOpen] = useState(false);

  const effectivePlaying = spotifyState.connected ? Boolean(spotifyState.isPlaying) : isPlaying;
  const displayTitle = spotifyState.connected
    ? spotifyState.title || 'Spotify'
    : track.title;
  const displaySub = spotifyState.connected
    ? spotifyState.artist || spotifyState.userName || 'Connesso'
    : isPlaying
      ? `${track.bpm} BPM`
      : t.ready;
  const displayProgress = spotifyState.connected && spotifyState.durationMs
    ? Math.min(100, Math.round(((spotifyState.progressMs || 0) / spotifyState.durationMs) * 100))
    : progress;

  return (
    <section className="flex flex-col" aria-label="Jukebox 3D, Spotify Kids e Deck">
      <div className="gold-engraved-3d relative z-10 rounded-2xl rounded-bl-none bg-card-slate/75 p-1.5 flex items-center justify-between gap-2">
        {/* Left: Enlarged 3D Graffiti Boombox in Transparent Borderless Container */}
        <div
          className={`relative flex items-center justify-center shrink-0 w-[86px] bg-transparent border-0 ${
            effectivePlaying ? '' : 'boombox-paused'
          }`}
        >
          <button
            type="button"
            onClick={onOpenBoombox}
            aria-label="Apri Boombox Mini-Mixer"
            className="animate-jukebox-sway relative z-10 flex h-[84px] w-[84px] items-center justify-center bg-transparent border-0 p-0 cursor-pointer transition-transform duration-state-change hover:scale-105 active:scale-95"
          >
            <img
              src={ASSETS.boombox}
              alt="Boombox 3D graffiti"
              referrerPolicy="no-referrer"
              className="h-[84px] w-[84px] object-contain border-0"
            />
          </button>

          {/* Dynamic Vector Soundwaves on Speaker Cones + Floating Musical Notes */}
          <svg
            viewBox="0 0 110 100"
            className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <g className="animate-boombox-wave">
              <path d="M10,36 C2,45 2,57 10,66" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
              <path d="M4,29 C-5,42 -5,60 4,73" fill="none" stroke="#FCD34D" strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
              <path d="M100,36 C108,45 108,57 100,66" fill="none" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
              <path d="M106,29 C115,42 115,60 106,73" fill="none" stroke="#10B981" strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
            </g>
            <g className="boombox-cone">
              <circle cx="43" cy="61" r="11" fill="none" stroke="#38BDF8" strokeWidth="1.6" strokeDasharray="4 3" opacity="0.85" />
              <circle cx="43" cy="61" r="15" fill="none" stroke="#FCD34D" strokeWidth="1.2" opacity="0.65" />
            </g>
            <g className="boombox-cone">
              <circle cx="80" cy="61" r="9" fill="none" stroke="#E11D48" strokeWidth="1.6" strokeDasharray="4 3" opacity="0.85" />
              <circle cx="80" cy="61" r="13" fill="none" stroke="#10B981" strokeWidth="1.2" opacity="0.65" />
            </g>
            <g className="animate-note-loop-left" transform="translate(8, 10)" style={{ animationDelay: '0s' }}>
              <path d="M4,12 L4,2 L12,0 L12,10" fill="none" stroke="#FCD34D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="2.5" cy="12" r="2.2" fill="#FCD34D" />
              <circle cx="10.5" cy="10" r="2.2" fill="#FCD34D" />
            </g>
            <g className="animate-note-loop-right" transform="translate(86, 12)" style={{ animationDelay: '0.55s' }}>
              <path d="M3,11 L3,1 L9,3" fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="2" cy="11" r="2.2" fill="#38BDF8" />
            </g>
            <g className="animate-note-loop-up" transform="translate(49, 4)" style={{ animationDelay: '1.05s' }}>
              <path d="M3,10 L3,1 L8,2.5" fill="none" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="2" cy="10" r="2" fill="#E11D48" />
            </g>
            <g className="animate-note-loop-left" transform="translate(14, 72)" style={{ animationDelay: '1.45s' }}>
              <path d="M3,9 L3,1 L8,2.5" fill="none" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="2" cy="9" r="1.8" fill="#10B981" />
            </g>
            <g className="animate-note-loop-right" transform="translate(82, 68)" style={{ animationDelay: '0.9s' }}>
              <path d="M4,11 L4,2 L10,0 L10,9" fill="none" stroke="#FCD34D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="2.5" cy="11" r="1.8" fill="#FCD34D" />
              <circle cx="8.5" cy="9" r="1.8" fill="#FCD34D" />
            </g>
          </svg>
        </div>

        {/* Center: Borderless Spotify Player Card with Real OAuth Connection */}
        <div className="flex-1 min-w-0 self-center rounded-xl bg-tile-slate/90 border-0 p-2 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              {spotifyState.connected && spotifyState.albumArt ? (
                <img
                  src={spotifyState.albumArt}
                  alt={displayTitle}
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 shrink-0 rounded-full object-cover border border-emerald-live"
                />
              ) : (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-live text-on-emerald-live shadow-sm">
                  <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                    graphic_eq
                  </span>
                </span>
              )}
              <span className="font-display text-[11px] leading-none text-ink-light truncate">
                {spotifyState.connected ? spotifyState.userName || 'Spotify' : 'Spotify'}
              </span>
            </div>
            <button
              type="button"
              onClick={onConnectSpotify}
              disabled={spotifyState.connecting}
              aria-label={spotifyState.connected ? 'Disconnetti Spotify' : t.connect}
              className={`rounded-full px-2 py-1 font-label text-[9px] leading-none cursor-pointer shrink-0 whitespace-nowrap flex items-center gap-0.5 hover:brightness-105 disabled:opacity-60 ${
                spotifyState.connected
                  ? 'bg-sky-action text-on-sky-action'
                  : 'bg-emerald-live text-on-emerald-live'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                {spotifyState.connected ? 'check_circle' : 'link'}
              </span>
              <span>
                {spotifyState.connecting
                  ? '...'
                  : spotifyState.connected
                    ? 'Connesso'
                    : t.connect}
              </span>
            </button>
          </div>

          <div className="rounded-DEFAULT bg-card-slate/85 px-2 py-1 flex items-center justify-between gap-1.5">
            <div className="min-w-0">
              <div className="font-title text-[10px] leading-tight text-ink-light truncate">
                {displayTitle}
              </div>
              <span className="font-label text-[8px] leading-none text-dark-tertiary block truncate">
                {displaySub}
              </span>
            </div>
            {/* Mini Equalizer */}
            <div className="flex items-end gap-0.5 h-3.5 shrink-0" aria-hidden="true">
              <span className={`w-1 h-2 rounded-full bg-crimson-cta ${effectivePlaying ? 'animate-eq-bar' : ''}`} style={{ animationDelay: '0s' }} />
              <span className={`w-1 h-3.5 rounded-full bg-gold-bright ${effectivePlaying ? 'animate-eq-bar' : ''}`} style={{ animationDelay: '0.15s' }} />
              <span className={`w-1 h-1.5 rounded-full bg-emerald-live ${effectivePlaying ? 'animate-eq-bar' : ''}`} style={{ animationDelay: '0.3s' }} />
              <span className={`w-1 h-2.5 rounded-full bg-sky-action ${effectivePlaying ? 'animate-eq-bar' : ''}`} style={{ animationDelay: '0.1s' }} />
            </div>
          </div>

          {/* Progress Slider Bar */}
          <div className="rounded-full bg-ink-dark px-1.5 py-1 flex items-center justify-between gap-1">
            <span className="h-2 w-2 rounded-full bg-gold-bright border border-ink-light shrink-0" />
            <div className="flex-1 h-1.5 rounded-full bg-card-slate overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-gold-bright to-sky-action transition-all duration-150"
                style={{ width: `${Math.min(100, Math.max(4, displayProgress))}%` }}
              />
            </div>
            <span className="h-2 w-2 rounded-full bg-sky-action border border-ink-light shrink-0" />
          </div>
        </div>

        {/* Vertical Transport Buttons (Kid-Friendly Large Icons) */}
        <div className="flex flex-col items-center justify-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onPrevTrack}
            aria-label="Traccia precedente"
            className="engrave-3d-dark flex h-7 w-7 items-center justify-center rounded-full bg-tile-slate text-ink-light cursor-pointer hover:bg-tile-slate-hover active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              skip_previous
            </span>
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label="Riproduci o metti in pausa"
            className="glass-pill-soft flex h-10 w-10 items-center justify-center rounded-full bg-emerald-live text-on-emerald-live cursor-pointer hover:brightness-105 active:scale-95 shadow-md"
          >
            <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
              {effectivePlaying ? 'pause' : 'play_arrow'}
            </span>
          </button>
          <button
            type="button"
            onClick={onNextTrack}
            aria-label="Traccia successiva"
            className="engrave-3d-dark flex h-7 w-7 items-center justify-center rounded-full bg-tile-slate text-ink-light cursor-pointer hover:bg-tile-slate-hover active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              skip_next
            </span>
          </button>
        </div>

        {/* Right Quick Icon Stack (Info & Timer moved to Back-end Parent Panel) */}
        <div className="flex flex-col items-center justify-center gap-1.5 self-center shrink-0">
          <button
            type="button"
            onClick={onOpenAvatarStudio}
            aria-label="Profilo e avatar di Leo"
            className="glass-pill-soft relative rounded-xl bg-ink-light text-ink-dark h-11 w-12 flex flex-col items-center justify-center gap-0.5 cursor-pointer hover:brightness-95 active:scale-95"
          >
            <span className="material-symbols-outlined text-[22px] text-dark-primary-container" aria-hidden="true">
              face
            </span>
            <span className="font-label font-extrabold text-[8px] leading-none text-ink-dark">Leo</span>
            <span
              role="status"
              aria-label="Attivo"
              className="absolute top-1 right-1 h-2 w-2 rounded-full bg-emerald-live border border-ink-dark"
            />
          </button>

          <button
            type="button"
            onClick={onOpenBoombox}
            aria-label="Apri Mixer Boombox"
            className="glass-pill-soft rounded-xl bg-gold-frame text-ink-dark h-11 w-12 flex flex-col items-center justify-center gap-0.5 cursor-pointer hover:brightness-105 active:scale-95"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              speaker
            </span>
            <span className="font-label font-extrabold text-[8px] leading-none">Mixer</span>
          </button>
        </div>
      </div>

      {/* Seamless Bottom-Left Collapsible "Apri Deck" Drawer Tab */}
      <div className="upper-deck-tab-frame relative z-20 self-start -mt-[6px] pt-[3px] min-w-[112px] rounded-b-2xl bg-tile-slate border-[2.5px] border-t-0 border-gold-frame overflow-hidden">
        <button
          type="button"
          aria-expanded={deckOpen}
          onClick={() => setDeckOpen((prev) => !prev)}
          className="w-full px-2 py-1 flex items-center justify-between gap-1 bg-tile-slate/90 hover:bg-tile-slate-hover cursor-pointer transition-colors duration-state-change"
        >
          <span className="flex items-center gap-1">
            <span className="glass-pill flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-bright text-ink-dark">
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                layers
              </span>
            </span>
            <span className="font-display text-[10px] text-gold-bright whitespace-nowrap">
              {t.openDeck}
            </span>
          </span>
          <span
            className="material-symbols-outlined text-title-sm text-gold-bright transition-transform duration-state-change"
            style={{ transform: deckOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
            aria-hidden="true"
          >
            expand_more
          </span>
        </button>

        {deckOpen && (
          <div className="border-t border-gold-frame/50 bg-tile-slate px-1.5 py-1.5 flex flex-col gap-1">
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={onTriggerFlight}
                className="engrave-3d-dark rounded-DEFAULT bg-card-slate hover:bg-tile-slate-hover py-1.5 px-1.5 flex flex-col items-center gap-0.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-gold-bright" aria-hidden="true">
                  paragliding
                </span>
                <span className="font-label font-extrabold text-[8px] leading-tight text-ink-light whitespace-nowrap">
                  Volo
                </span>
              </button>
              <button
                type="button"
                onClick={onOpenAvatarStudio}
                className="engrave-3d-dark rounded-DEFAULT bg-card-slate hover:bg-tile-slate-hover py-1.5 px-1.5 flex flex-col items-center gap-0.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-sky-action" aria-hidden="true">
                  checkroom
                </span>
                <span className="font-label font-extrabold text-[8px] leading-tight text-ink-light whitespace-nowrap">
                  Skin
                </span>
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                className="engrave-3d-dark rounded-DEFAULT bg-card-slate hover:bg-tile-slate-hover py-1.5 px-1.5 flex flex-col items-center gap-0.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-emerald-live" aria-hidden="true">
                  equalizer
                </span>
                <span className="font-label font-extrabold text-[8px] leading-tight text-ink-light whitespace-nowrap">
                  Bassi
                </span>
              </button>
              <button
                type="button"
                onClick={onOpenBoombox}
                className="engrave-3d-dark rounded-DEFAULT bg-card-slate hover:bg-tile-slate-hover py-1.5 px-1.5 flex flex-col items-center gap-0.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-crimson-cta" aria-hidden="true">
                  open_in_new
                </span>
                <span className="font-label font-extrabold text-[8px] leading-tight text-ink-light whitespace-nowrap">
                  Mixer
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
