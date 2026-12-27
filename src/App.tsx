import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomDock, type DockTabId } from './components/BottomDock';
import { ConfettiCanvas, type ConfettiCanvasHandle } from './components/ConfettiCanvas';
import { FeaturedGamesSection } from './components/FeaturedGamesSection';
import { FloatingBoomboxWidget } from './components/FloatingBoomboxWidget';
import { GameLaunchOverlay } from './components/GameLaunchOverlay';
import { HeaderBar } from './components/HeaderBar';
import { DEFAULT_GLASSES_FIT, type GlassesFit } from './components/AnchoredAvatar';
import type { GlassesStyleId } from './components/AvatarGlasses';
import { HeroStage, type AvatarAccessories } from './components/HeroStage';
import { MiniAppsModal } from './components/MiniAppsModal';
import { MobyAssistantSection } from './components/MobyAssistantSection';
import { SafeWebPortal } from './components/SafeWebPortal';
import { SpotifySetupModal } from './components/SpotifySetupModal';
import { UpperBoomboxDeck, type SpotifyLiveState } from './components/UpperBoomboxDeck';
import {
  AvatarStudioModal,
  CallParentsModal,
  GeniusQuizModal,
  InfoModal,
  ParentLockModal,
  PassportStopModal,
  SideMenuDrawer,
} from './components/UtilityModals';
import {
  PASSPORT_STOPS,
  PORTAL_ENTRIES,
  TRACKS,
  TRANSLATIONS,
  WORLD_APPS,
  type LangCode,
  type MiniAppId,
  type PassportStop,
  type PortalEntry,
} from './data/launcherData';
import { audioSynth } from './utils/audioSynth';

export default function App() {
  const [lang, setLang] = useState<LangCode>('IT');
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(64);
  const [eq, setEq] = useState({ bass: 72, mid: 58, treble: 80 });

  const [points, setPoints] = useState<number>(() => {
    const saved = Number(localStorage.getItem('mk_points'));
    return Number.isFinite(saved) && saved > 0 ? saved : 150;
  });
  const [pinnedApps, setPinnedApps] = useState<MiniAppId[]>(() => {
    try {
      const saved = localStorage.getItem('mk_pinned');
      return saved ? (JSON.parse(saved) as MiniAppId[]) : ['disegno', 'quaderno', 'musica'];
    } catch {
      return ['disegno', 'quaderno', 'musica'];
    }
  });
  const [pinMode, setPinMode] = useState(false);
  const [stampedIds, setStampedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('mk_stamps');
      return saved ? (JSON.parse(saved) as string[]) : ['egitto'];
    } catch {
      return ['egitto'];
    }
  });
  const [passportOpen, setPassportOpen] = useState(false);
  const [minutesUsed, setMinutesUsed] = useState<number>(() => {
    const saved = Number(localStorage.getItem('mk_minutes'));
    return Number.isFinite(saved) && saved >= 0 && saved < 600 ? saved : 42;
  });
  const [dailyLimit, setDailyLimit] = useState<number>(() => {
    const saved = Number(localStorage.getItem('mk_limit'));
    return Number.isFinite(saved) && saved >= 30 ? saved : 90;
  });
  const [accessories, setAccessories] = useState<AvatarAccessories>(() => {
    const defaults: AvatarAccessories = {
      shield: false,
      aura: false,
      glasses: false,
      glassesStyle: 'neon-visor',
      magicFilter: false,
      petCat: false,
    };
    try {
      const saved = localStorage.getItem('mk_accessories');
      if (!saved) return defaults;
      const parsed = JSON.parse(saved) as Partial<AvatarAccessories>;
      return {
        ...defaults,
        ...parsed,
        glassesStyle: parsed.glassesStyle || 'neon-visor',
      };
    } catch {
      return defaults;
    }
  });
  const [glassesFit, setGlassesFit] = useState<GlassesFit>(() => {
    try {
      const saved = localStorage.getItem('mk_glasses_fit');
      if (!saved) return DEFAULT_GLASSES_FIT;
      const parsed = JSON.parse(saved) as Partial<GlassesFit>;
      return {
        x: typeof parsed.x === 'number' && Number.isFinite(parsed.x) ? parsed.x : DEFAULT_GLASSES_FIT.x,
        y: typeof parsed.y === 'number' && Number.isFinite(parsed.y) ? parsed.y : DEFAULT_GLASSES_FIT.y,
        scale:
          typeof parsed.scale === 'number' && Number.isFinite(parsed.scale)
            ? parsed.scale
            : DEFAULT_GLASSES_FIT.scale,
        rotate:
          typeof parsed.rotate === 'number' && Number.isFinite(parsed.rotate)
            ? parsed.rotate
            : DEFAULT_GLASSES_FIT.rotate,
        biometrics: parsed.biometrics,
      };
    } catch {
      return DEFAULT_GLASSES_FIT;
    }
  });

  // Modals, drawers, overlays
  const [boomboxOpen, setBoomboxOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [parentLockOpen, setParentLockOpen] = useState(false);
  const [avatarStudioOpen, setAvatarStudioOpen] = useState(false);
  const [geniusOpen, setGeniusOpen] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [activeApp, setActiveApp] = useState<MiniAppId | null>(null);
  const [activeStop, setActiveStop] = useState<PassportStop | null>(null);
  const [activeDockTab, setActiveDockTab] = useState<DockTabId>('giochi');
  const [flightActive, setFlightActive] = useState(false);
  const [launchAnim, setLaunchAnim] = useState(false);
  const [portalEntry, setPortalEntry] = useState<PortalEntry | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [spotifyState, setSpotifyState] = useState<SpotifyLiveState>({
    connected: false,
    connecting: false,
  });
  const [spotifySetupOpen, setSpotifySetupOpen] = useState(false);
  const [spotifyError, setSpotifyError] = useState<string | null>(null);

  const confettiRef = useRef<ConfettiCanvasHandle>(null);
  const toastTimerRef = useRef<number | null>(null);
  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[lang];
  const currentTrack = TRACKS[trackIndex];

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  };

  const addPoints = (amount: number, reason: string) => {
    setPoints((prev) => {
      const next = prev + amount;
      localStorage.setItem('mk_points', String(next));
      return next;
    });
    if (reason) showToast(reason);
  };

  // Persist user preferences
  useEffect(() => {
    localStorage.setItem('mk_pinned', JSON.stringify(pinnedApps));
  }, [pinnedApps]);

  useEffect(() => {
    localStorage.setItem('mk_stamps', JSON.stringify(stampedIds));
  }, [stampedIds]);

  useEffect(() => {
    localStorage.setItem('mk_accessories', JSON.stringify(accessories));
  }, [accessories]);

  useEffect(() => {
    localStorage.setItem('mk_glasses_fit', JSON.stringify(glassesFit));
  }, [glassesFit]);

  useEffect(() => {
    localStorage.setItem('mk_limit', String(dailyLimit));
  }, [dailyLimit]);

  useEffect(() => {
    localStorage.setItem('mk_minutes', String(minutesUsed));
  }, [minutesUsed]);

  // Increment screen time gently once per minute
  useEffect(() => {
    const id = window.setInterval(() => {
      setMinutesUsed((m) => m + 1);
    }, 60000);
    return () => window.clearInterval(id);
  }, []);

  // Track progress animation while playing
  useEffect(() => {
    if (!isPlaying) {
      audioSynth.stopTrack();
      return;
    }
    audioSynth.startTrack(currentTrack);
    audioSynth.setEq(eq.bass, eq.mid, eq.treble);
    const timer = window.setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : Number((p + 1.4).toFixed(1))));
    }, 300);
    return () => {
      window.clearInterval(timer);
      audioSynth.stopTrack();
    };
  }, [isPlaying, currentTrack]);

  // Keep EQ live
  useEffect(() => {
    if (isPlaying) {
      audioSynth.setEq(eq.bass, eq.mid, eq.treble);
    }
  }, [eq, isPlaying]);

  const clearPopupPoll = useCallback(() => {
    if (pollTimerRef.current) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const fetchNowPlaying = useCallback(async () => {
    try {
      const res = await fetch('/api/spotify/now-playing', { credentials: 'include' });
      if (res.status === 401) {
        setSpotifyState({ connected: false, connecting: false });
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as {
        connected?: boolean;
        isPlaying?: boolean;
        title?: string | null;
        artist?: string | null;
        albumArt?: string | null;
        progressMs?: number;
        durationMs?: number;
      };
      if (!data.connected) {
        setSpotifyState({ connected: false, connecting: false });
        return;
      }
      setSpotifyState((prev) => ({
        ...prev,
        connected: true,
        connecting: false,
        title: data.title ?? prev.title,
        artist: data.artist ?? prev.artist,
        albumArt: data.albumArt ?? null,
        progressMs: data.progressMs ?? 0,
        durationMs: data.durationMs ?? 0,
        isPlaying: Boolean(data.isPlaying),
      }));
    } catch {
      // Ignore transient network errors while polling
    }
  }, []);

  const fetchSpotifyStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status', { credentials: 'include' });
      if (!res.ok) return;
      const data = (await res.json()) as {
        configured?: boolean;
        connected?: boolean;
        user?: { displayName?: string } | null;
      };
      if (data.connected) {
        setIsPlaying(false);
        audioSynth.stopTrack();
        setSpotifyState((prev) => ({
          ...prev,
          connected: true,
          connecting: false,
          userName: data.user?.displayName || prev.userName || 'Spotify',
        }));
        void fetchNowPlaying();
      } else {
        setSpotifyState({ connected: false, connecting: false });
      }
    } catch {
      // Keep local mode if backend unreachable
    }
  }, [fetchNowPlaying]);

  useEffect(() => {
    void fetchSpotifyStatus();
  }, [fetchSpotifyStatus]);

  useEffect(() => {
    if (!spotifyState.connected) return;
    const id = window.setInterval(() => {
      void fetchNowPlaying();
    }, 5000);
    return () => window.clearInterval(id);
  }, [spotifyState.connected, fetchNowPlaying]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!popupRef.current || event.source !== popupRef.current) return;
      const data = event.data as { type?: string; error?: string } | null;
      if (!data || typeof data.type !== 'string') return;
      if (data.type === 'OAUTH_AUTH_SUCCESS') {
        clearPopupPoll();
        popupRef.current = null;
        audioSynth.playChime('success');
        showToast('Spotify connesso!');
        void fetchSpotifyStatus();
      } else if (data.type === 'OAUTH_AUTH_ERROR') {
        clearPopupPoll();
        popupRef.current = null;
        setSpotifyState((prev) => ({ ...prev, connecting: false }));
        showToast(data.error || 'Connessione Spotify non riuscita');
      }
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      clearPopupPoll();
    };
  }, [clearPopupPoll, fetchSpotifyStatus]);

  const handleConnectSpotify = async () => {
    if (spotifyState.connected) {
      try {
        await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      } catch {
        // Proceed clearing local state
      }
      setSpotifyState({ connected: false, connecting: false });
      showToast('Spotify disconnesso');
      return;
    }

    setSpotifyError(null);
    setSpotifyState((prev) => ({ ...prev, connecting: true }));
    try {
      const res = await fetch('/api/auth/url', { credentials: 'include' });
      const data = (await res.json()) as {
        configured?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !data.configured || !data.url) {
        setSpotifyState((prev) => ({ ...prev, connecting: false }));
        setSpotifyError(
          data.error || 'Configura SPOTIFY_CLIENT_ID e SPOTIFY_CLIENT_SECRET in Settings > Secrets.'
        );
        setSpotifySetupOpen(true);
        return;
      }

      const popup = window.open(data.url, 'spotify_oauth_popup', 'width=600,height=700');
      if (!popup) {
        setSpotifyState((prev) => ({ ...prev, connecting: false }));
        showToast('Popup bloccato dal browser. Consenti i popup e riprova.');
        return;
      }
      popupRef.current = popup;
      clearPopupPoll();
      pollTimerRef.current = window.setInterval(() => {
        if (!popupRef.current || popupRef.current.closed) {
          clearPopupPoll();
          popupRef.current = null;
          setSpotifyState((prev) => ({ ...prev, connecting: false }));
          void fetchSpotifyStatus();
        }
      }, 500);
    } catch {
      setSpotifyState((prev) => ({ ...prev, connecting: false }));
      setSpotifyError('Impossibile contattare il server di autenticazione Spotify.');
      setSpotifySetupOpen(true);
    }
  };

  const handleDeckTogglePlay = async () => {
    if (!spotifyState.connected) {
      setIsPlaying((p) => !p);
      return;
    }
    const nextPlay = !spotifyState.isPlaying;
    try {
      const res = await fetch('/api/spotify/play-pause', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ play: nextPlay }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast(data.error || 'Comando non disponibile.');
        return;
      }
      setSpotifyState((prev) => ({ ...prev, isPlaying: nextPlay }));
      window.setTimeout(() => void fetchNowPlaying(), 350);
    } catch {
      showToast('Errore controllo Spotify.');
    }
  };

  const handleDeckPrevTrack = async () => {
    if (!spotifyState.connected) {
      setTrackIndex((i) => (i - 1 + TRACKS.length) % TRACKS.length);
      setProgress(0);
      return;
    }
    try {
      const res = await fetch('/api/spotify/previous', {
        method: 'POST',
        credentials: 'include',
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast(data.error || 'Apri prima Spotify su un dispositivo attivo.');
        return;
      }
      window.setTimeout(() => void fetchNowPlaying(), 400);
    } catch {
      showToast('Errore brano precedente.');
    }
  };

  const handleDeckNextTrack = async () => {
    if (!spotifyState.connected) {
      setTrackIndex((i) => (i + 1) % TRACKS.length);
      setProgress(0);
      return;
    }
    try {
      const res = await fetch('/api/spotify/next', {
        method: 'POST',
        credentials: 'include',
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast(data.error || 'Apri prima Spotify su un dispositivo attivo.');
        return;
      }
      window.setTimeout(() => void fetchNowPlaying(), 400);
    } catch {
      showToast('Errore skip brano.');
    }
  };

  const handleToggleAccessory = (key: keyof AvatarAccessories) => {
    if (key === 'glassesStyle') return;
    setAccessories((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectGlasses = (styleId: GlassesStyleId | null) => {
    if (!styleId) {
      setAccessories((prev) => ({ ...prev, glasses: false }));
      return;
    }
    setAccessories((prev) => ({ ...prev, glasses: true, glassesStyle: styleId }));
  };

  const handleTriggerFlight = () => {
    if (flightActive) return;
    setFlightActive(true);
    audioSynth.playChime('sparkle');
    window.setTimeout(() => {
      setFlightActive(false);
      addPoints(10, 'Volo eroico completato! +10 pt');
    }, 1180);
  };

  const handleLaunchGame = (slug: string) => {
    const entry = PORTAL_ENTRIES[slug];
    if (!entry || launchAnim) return;
    audioSynth.playChime('sparkle');
    setLaunchAnim(true);
    window.setTimeout(() => {
      setLaunchAnim(false);
      setPortalEntry(entry);
    }, 700);
  };

  const handleOpenPortal = (slug: string) => {
    const entry = PORTAL_ENTRIES[slug];
    if (!entry) return;
    if (entry.category === 'game') {
      handleLaunchGame(slug);
    } else {
      audioSynth.playChime('pop');
      setPortalEntry(entry);
    }
  };

  const handleWorldAppClick = (id: MiniAppId) => {
    if (pinMode) {
      setPinnedApps((prev) => {
        if (prev.includes(id)) return prev.filter((item) => item !== id);
        return [...prev, id];
      });
      audioSynth.playChime('pop');
      return;
    }
    setActiveApp(id);
  };

  const handleStampPassport = (id: string) => {
    if (stampedIds.includes(id)) return;
    setStampedIds((prev) => [...prev, id]);
    addPoints(25, 'Nuovo timbro conquistato! +25 pt');
  };

  const handleExportPassport = () => {
    const stampedNames = PASSPORT_STOPS.filter((s) => stampedIds.includes(s.id)).map((s) => s.name);
    const summary = `Passaporto Globetrotter di Leo\nTimbri conquistati: ${stampedIds.length}/${PASSPORT_STOPS.length}\nTappe: ${stampedNames.join(', ')}\nPunti totali: ${points} pt\n`;
    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'passaporto-leo.txt';
    a.click();
    URL.revokeObjectURL(url);
    audioSynth.playChime('success');
    showToast('Passaporto esportato!');
  };

  return (
    <div className="min-h-screen w-full bg-slate-canvas flex justify-center">
      <main className="w-full max-w-[390px] md:max-w-4xl min-h-screen bg-gradient-to-b from-slate-canvas-top via-slate-canvas to-slate-canvas-bottom pb-footer-clearance md:pb-gutter-xl px-gutter-sm pt-gutter-xs flex flex-col gap-gutter-sm shadow-2xl">
        <HeaderBar
          lang={lang}
          t={t}
          onChangeLang={(code) => {
            setLang(code);
            audioSynth.playChime('pop');
          }}
          onOpenMenu={() => setMenuOpen(true)}
          onOpenParentLock={() => setParentLockOpen(true)}
        />

        <UpperBoomboxDeck
          t={t}
          track={currentTrack}
          isPlaying={isPlaying}
          progress={progress}
          spotifyState={spotifyState}
          onConnectSpotify={() => void handleConnectSpotify()}
          onTogglePlay={() => void handleDeckTogglePlay()}
          onPrevTrack={() => void handleDeckPrevTrack()}
          onNextTrack={() => void handleDeckNextTrack()}
          onOpenBoombox={() => setBoomboxOpen(true)}
          onTriggerFlight={handleTriggerFlight}
          onOpenAvatarStudio={() => setAvatarStudioOpen(true)}
        />

        <HeroStage
          t={t}
          points={points}
          flightActive={flightActive}
          accessories={accessories}
          glassesFit={glassesFit}
          onToggleAccessory={handleToggleAccessory}
          onTriggerFlight={handleTriggerFlight}
          onOpenAvatarStudio={() => setAvatarStudioOpen(true)}
          onOpenPainter={() => setActiveApp('disegno')}
          onOpenGenius={() => setGeniusOpen(true)}
          onOpenExplore={() => {
            setPassportOpen(true);
            document.getElementById('passport-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }}
          onOpenPortal={handleOpenPortal}
          onAddPoints={addPoints}
        />

        <MobyAssistantSection
          t={t}
          onTriggerConfetti={(x, y) => confettiRef.current?.burst(x, y)}
          onAddPoints={addPoints}
        />

        <FeaturedGamesSection t={t} onLaunchGame={handleLaunchGame} />

        {/* Il Tuo Mondo */}
        <section
          className="glass-card rounded-xl bg-card-slate p-gutter-md flex flex-col gap-gutter-sm"
          aria-label={t.yourWorld}
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-display text-title-md text-ink-light m-0">{t.yourWorld}</h2>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={() => {
                  setPinMode((p) => !p);
                  audioSynth.playChime('pop');
                }}
                className={`glass-pill inline-flex items-center gap-gutter-xs rounded-full px-gutter-sm py-gutter-xs font-label text-label-sm cursor-pointer transition-colors ${
                  pinMode ? 'bg-gold-bright text-ink-dark' : 'bg-ink-light text-ink-dark'
                }`}
              >
                <span className="material-symbols-outlined text-label-sm text-dark-primary-container" aria-hidden="true">
                  {pinMode ? 'check' : 'add_circle'}
                </span>
                <span>{pinMode ? 'Fine' : t.pin}</span>
              </button>
              <span className="glass-pill inline-flex items-center gap-gutter-xs rounded-full bg-crimson-cta px-gutter-sm py-gutter-xs font-label text-label-sm text-on-crimson-cta">
                <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                  push_pin
                </span>
                <span className="tabular-nums">
                  {pinnedApps.length} {t.pinnedCount}
                </span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-gutter-sm">
            {WORLD_APPS.map((app) => {
              const pinned = pinnedApps.includes(app.id);
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => handleWorldAppClick(app.id)}
                  className={`engrave-3d-dark relative flex items-center gap-gutter-xs rounded-DEFAULT py-1 px-1.5 cursor-pointer transition-colors ${
                    pinMode && pinned
                      ? 'bg-tile-slate-hover ring-2 ring-gold-bright'
                      : 'bg-tile-slate hover:bg-tile-slate-hover'
                  }`}
                >
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-sm ${app.badgeClass}`}>
                    <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                      {app.icon}
                    </span>
                  </span>
                  <span className="font-label text-label-sm text-ink-light truncate">
                    {app.label}
                  </span>
                  {pinMode && (
                    <span
                      className={`ml-auto material-symbols-outlined text-[12px] shrink-0 ${
                        pinned ? 'text-gold-bright' : 'text-dark-on-surface/40'
                      }`}
                      aria-hidden="true"
                    >
                      push_pin
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Siti Approvati */}
        <section
          className="glass-card rounded-xl bg-card-slate p-gutter-md flex flex-col gap-gutter-sm"
          aria-label={t.approvedSites}
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-display text-title-md text-ink-light m-0">{t.approvedSites}</h2>
            <span className="glass-pill inline-flex items-center gap-gutter-xs rounded-full bg-ink-light px-gutter-sm py-gutter-xs font-label text-label-sm text-on-emerald-live">
              <span className="h-2 w-2 rounded-full bg-emerald-live" aria-hidden="true" />
              <span>{t.verified}</span>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-gutter-sm">
            {(['wikipedia', 'natgeo', 'scratch'] as const).map((slug) => {
              const entry = PORTAL_ENTRIES[slug];
              const badgeColor =
                slug === 'wikipedia'
                  ? 'bg-sky-action text-on-sky-action'
                  : slug === 'natgeo'
                    ? 'bg-gold-bright text-ink-dark'
                    : 'bg-crimson-cta text-on-crimson-cta';
              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() => handleOpenPortal(slug)}
                  className="engrave-3d-dark flex items-center gap-gutter-xs rounded-DEFAULT bg-tile-slate hover:bg-tile-slate-hover py-1 px-1.5 cursor-pointer"
                >
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-sm ${badgeColor}`}>
                    <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                      {entry.icon}
                    </span>
                  </span>
                  <span className="font-label text-label-sm text-ink-light truncate">
                    {slug === 'natgeo' ? 'NatGeo' : entry.title}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Passaporto Globetrotter */}
        <section
          id="passport-section"
          className="glass-card rounded-xl bg-card-slate p-gutter-md flex flex-col gap-gutter-sm"
          aria-label={t.passport}
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <button
              type="button"
              onClick={() => setPassportOpen((o) => !o)}
              className="flex items-center gap-gutter-xs min-w-0 flex-1 text-left cursor-pointer"
            >
              <h2 className="font-display text-title-md text-ink-light truncate m-0">
                {t.passport}
              </h2>
              <span
                className="material-symbols-outlined text-headline-sm text-dark-on-surface transition-transform duration-state-change"
                style={{ transform: passportOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>
            <div className="flex items-center gap-gutter-xs shrink-0">
              <span
                role="status"
                className="glass-pill inline-flex items-center gap-gutter-xs rounded-full bg-gold-bright text-ink-dark px-gutter-sm py-gutter-xs font-mono text-mono-sm tabular-nums"
              >
                <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                  approval
                </span>
                <span>
                  {stampedIds.length} / {PASSPORT_STOPS.length}
                </span>
              </span>
              <button
                type="button"
                onClick={handleExportPassport}
                className="glass-pill inline-flex items-center gap-gutter-xs rounded-full bg-emerald-live text-on-emerald-live px-gutter-sm py-gutter-xs font-label text-label-sm cursor-pointer hover:brightness-105"
              >
                <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                  send
                </span>
                <span>{t.exportBtn}</span>
              </button>
            </div>
          </div>

          {passportOpen && (
            <div className="grid grid-cols-5 gap-gutter-xs pt-gutter-xs">
              {PASSPORT_STOPS.map((stop) => {
                const stamped = stampedIds.includes(stop.id);
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => setActiveStop(stop)}
                    className={`engrave-3d-dark rounded-DEFAULT bg-tile-slate hover:bg-tile-slate-hover p-gutter-xs flex flex-col items-center gap-gutter-xs cursor-pointer transition-opacity ${
                      stamped ? 'opacity-100 ring-1 ring-gold-bright/70' : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-headline-sm ${
                        stamped ? 'text-gold-bright' : 'text-dark-on-surface'
                      }`}
                      aria-hidden="true"
                    >
                      {stop.icon}
                    </span>
                    <span
                      className={`font-label text-[10px] leading-tight truncate w-full text-center ${
                        stamped ? 'text-ink-light' : 'text-dark-on-surface'
                      }`}
                    >
                      {stop.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Desktop/Tablet Inline Call Mom & Dad Action */}
        <section
          className="hidden md:flex items-center justify-between gap-gutter-md glass-card rounded-xl bg-card-slate p-gutter-md"
          aria-label="Menu rapido desktop"
        >
          <div className="flex items-center gap-gutter-md">
            <span className="font-display text-title-md text-ink-light">{t.quickActions}</span>
            <span className="font-body text-body-sm text-dark-on-surface">
              {t.desktopFooterNote}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCallOpen(true)}
            className="glass-pill inline-flex items-center justify-center gap-gutter-sm rounded-full bg-crimson-cta text-on-crimson-cta px-gutter-xl py-gutter-sm cursor-pointer hover:brightness-110 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              call
            </span>
            <span className="font-title text-title-sm">{t.callParents}</span>
          </button>
        </section>
      </main>

      {/* Mobile-Only Persistent Fixed Footer Dock */}
      <BottomDock
        t={t}
        activeTab={activeDockTab}
        onSelectTab={setActiveDockTab}
        onOpenApp={(id) => setActiveApp(id)}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenCall={() => setCallOpen(true)}
      />

      {/* Floating Draggable & Resizable Boombox Mini-Mixer Widget */}
      <FloatingBoomboxWidget
        open={boomboxOpen}
        onClose={() => setBoomboxOpen(false)}
        track={currentTrack}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        eq={eq}
        onChangeEq={setEq}
      />

      {/* Modals & Drawers */}
      <MiniAppsModal
        activeApp={activeApp}
        onClose={() => setActiveApp(null)}
        onOpenBoombox={() => setBoomboxOpen(true)}
        onAddPoints={addPoints}
      />
      <AvatarStudioModal
        open={avatarStudioOpen}
        accessories={accessories}
        glassesFit={glassesFit}
        onChangeGlassesFit={setGlassesFit}
        onToggle={handleToggleAccessory}
        onSelectGlasses={handleSelectGlasses}
        onClose={() => setAvatarStudioOpen(false)}
      />
      <GeniusQuizModal
        open={geniusOpen}
        onClose={() => setGeniusOpen(false)}
        onAddPoints={addPoints}
      />
      <ParentLockModal
        open={parentLockOpen}
        minutesUsed={minutesUsed}
        dailyLimit={dailyLimit}
        onChangeLimit={setDailyLimit}
        onResetTimer={() => setMinutesUsed(0)}
        onOpenInfo={() => setInfoOpen(true)}
        onClose={() => setParentLockOpen(false)}
      />
      <CallParentsModal open={callOpen} onClose={() => setCallOpen(false)} />
      <PassportStopModal
        stop={activeStop}
        alreadyStamped={activeStop ? stampedIds.includes(activeStop.id) : false}
        onStamp={handleStampPassport}
        onClose={() => setActiveStop(null)}
      />
      <InfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />
      <SpotifySetupModal
        open={spotifySetupOpen}
        errorMessage={spotifyError}
        onClose={() => setSpotifySetupOpen(false)}
      />
      <SideMenuDrawer
        open={menuOpen}
        t={t}
        onClose={() => setMenuOpen(false)}
        onOpenApp={(id) => setActiveApp(id)}
        onOpenParentLock={() => setParentLockOpen(true)}
        onOpenAvatarStudio={() => setAvatarStudioOpen(true)}
        onOpenInfo={() => setInfoOpen(true)}
        onOpenCall={() => setCallOpen(true)}
      />

      {/* Dedicated Safe Web Portal Screen */}
      <SafeWebPortal
        entry={portalEntry}
        onClose={() => setPortalEntry(null)}
        onAddPoints={addPoints}
      />

      {/* Fullscreen Overlays */}
      <GameLaunchOverlay active={launchAnim} />
      <ConfettiCanvas ref={confettiRef} />

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[80] glass-pill rounded-full bg-gold-bright text-ink-dark px-4 py-1.5 font-label text-label-sm shadow-xl whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
